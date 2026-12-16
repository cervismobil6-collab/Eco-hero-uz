import {
  EcoWeatherAdvice,
  MonitoringAiAnalysisResult,
  MonitoringAqiLevelId,
  MonitoringCompareResponse,
  MonitoringSnapshotResponse,
} from '../types/eco';
import { apiUrl, parseApiJson } from '../utils/api';

const CACHE_TTL_MS = 12 * 60 * 1000; // 12 minutes
const OFFLINE_CACHE_KEY = 'ecohero_monitoring_last_snapshot_v1';
const OFFLINE_COMPARE_CACHE_KEY = 'ecohero_monitoring_last_compare_v1';

interface CachedEntry<T> {
  expiresAt: number;
  data: T;
}

const snapshotMemoryCache = new Map<string, CachedEntry<MonitoringSnapshotResponse>>();
const inflightSnapshotRequests = new Map<string, Promise<MonitoringSnapshotResponse>>();
const compareMemoryCache = new Map<string, CachedEntry<MonitoringCompareResponse>>();
const inflightCompareRequests = new Map<string, Promise<MonitoringCompareResponse>>();

export interface AqiScaleMeta {
  level: MonitoringAqiLevelId;
  labelUz: string;
  shortLabelUz: string;
  descriptionUz: string;
  hexColor: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  badgeClass: string;
}

export const AQI_SCALE_LEGEND: AqiScaleMeta[] = [
  {
    level: 'good',
    labelUz: 'Yaxshi',
    shortLabelUz: 'Yaxshi',
    descriptionUz: "Havo toza, barcha faoliyat turlari uchun qulay.",
    hexColor: '#34D399',
    bgClass: 'bg-[#2D6A42]/28',
    borderClass: 'border-[#6EE7B7]/35',
    textClass: 'text-[#6EE7B7]',
    badgeClass: 'bg-[#2D6A42]/45 text-[#6EE7B7] border-[#6EE7B7]/40',
  },
  {
    level: 'moderate',
    labelUz: "O'rtacha",
    shortLabelUz: "O'rtacha",
    descriptionUz: "Umuman maqbul, juda sezgir insonlar ehtiyot bo'lishi mumkin.",
    hexColor: '#FFD166',
    bgClass: 'bg-[#6D442B]/32',
    borderClass: 'border-[#FFD166]/40',
    textClass: 'text-[#FFD166]',
    badgeClass: 'bg-[#6D442B]/45 text-[#FFD166] border-[#FFD166]/45',
  },
  {
    level: 'sensitive',
    labelUz: "Sezgir guruhlar uchun noqulay",
    shortLabelUz: 'Sezgir guruhlar',
    descriptionUz: "Bolalar, keksalar va nafas yo'li kasalliklari borlar uzoq yuklamadan tiyilsin.",
    hexColor: '#F59E0B',
    bgClass: 'bg-[#8B5A3C]/35',
    borderClass: 'border-[#FFD166]/45',
    textClass: 'text-[#FFD166]',
    badgeClass: 'bg-[#8B5A3C]/45 text-[#FFD166] border-[#FFD166]/45',
  },
  {
    level: 'unhealthy',
    labelUz: 'Yomon',
    shortLabelUz: 'Yomon',
    descriptionUz: "Barcha guruhlarda noqulaylik bo'lishi mumkin; ochiq havodagi mashqlarni kamaytiring.",
    hexColor: '#F87171',
    bgClass: 'bg-[#B84233]/25',
    borderClass: 'border-[#E06A59]/45',
    textClass: 'text-[#FCA5A5]',
    badgeClass: 'bg-[#B84233]/40 text-[#FCA5A5] border-[#E06A59]/50',
  },
  {
    level: 'very_unhealthy',
    labelUz: 'Juda yomon',
    shortLabelUz: 'Juda yomon',
    descriptionUz: "Sog'liq uchun jiddiy xavf ehtimoli yuqori; tashqarida uzoq qolmang.",
    hexColor: '#C084FC',
    bgClass: 'bg-purple-500/22',
    borderClass: 'border-purple-400/40',
    textClass: 'text-purple-200',
    badgeClass: 'bg-purple-500/30 text-purple-200 border-purple-400/45',
  },
  {
    level: 'hazardous',
    labelUz: 'Xavfli',
    shortLabelUz: 'Xavfli',
    descriptionUz: "Favqulodda darajada yuqori ifloslanish; yopiq xonada qolish tavsiya etiladi.",
    hexColor: '#EF4444',
    bgClass: 'bg-rose-900/40',
    borderClass: 'border-rose-400/50',
    textClass: 'text-rose-200',
    badgeClass: 'bg-rose-800/55 text-rose-100 border-rose-400/50',
  },
];

const UNKNOWN_AQI_META: AqiScaleMeta = {
  level: 'unknown',
  labelUz: "Ma'lumot mavjud emas",
  shortLabelUz: "Noma'lum",
  descriptionUz: "Ushbu ko'rsatkich bo'yicha tasdiqlangan ma'lumot kelmadi.",
  hexColor: '#9CA3AF',
  bgClass: 'bg-white/10',
  borderClass: 'border-white/20',
  textClass: 'text-[#CBD5CE]',
  badgeClass: 'bg-white/12 text-[#CBD5CE] border-white/20',
};

/**
 * European Air Quality Index (EAQI) scale:
 * 0-20 Good, 20-40 Fair/Moderate, 40-60 Moderate/Sensitive, 60-80 Poor, 80-100 Very Poor, 100+ Extremely Poor
 */
export function classifyEuropeanAqi(value: number | null | undefined): AqiScaleMeta {
  if (typeof value !== 'number' || !Number.isFinite(value)) return UNKNOWN_AQI_META;
  if (value <= 20) return AQI_SCALE_LEGEND[0];
  if (value <= 40) return AQI_SCALE_LEGEND[1];
  if (value <= 60) return AQI_SCALE_LEGEND[2];
  if (value <= 80) return AQI_SCALE_LEGEND[3];
  if (value <= 100) return AQI_SCALE_LEGEND[4];
  return AQI_SCALE_LEGEND[5];
}

/**
 * US EPA AQI scale:
 * 0-50 Good, 51-100 Moderate, 101-150 USG, 151-200 Unhealthy, 201-300 Very Unhealthy, 301+ Hazardous
 */
export function classifyUsAqi(value: number | null | undefined): AqiScaleMeta {
  if (typeof value !== 'number' || !Number.isFinite(value)) return UNKNOWN_AQI_META;
  if (value <= 50) return AQI_SCALE_LEGEND[0];
  if (value <= 100) return AQI_SCALE_LEGEND[1];
  if (value <= 150) return AQI_SCALE_LEGEND[2];
  if (value <= 200) return AQI_SCALE_LEGEND[3];
  if (value <= 300) return AQI_SCALE_LEGEND[4];
  return AQI_SCALE_LEGEND[5];
}

export interface PollutantCardMeta {
  key: 'pm25' | 'pm10' | 'nitrogenDioxide' | 'ozone' | 'carbonMonoxide' | 'sulphurDioxide';
  code: string;
  nameUz: string;
  unit: string;
  safeLimit: number;
  safeLimitLabel: string;
  explanationUz: string;
}

export const POLLUTANT_META_LIST: PollutantCardMeta[] = [
  {
    key: 'pm25',
    code: 'PM2.5',
    nameUz: 'Mayda zarrachalar (2.5 mkm)',
    unit: 'µg/m³',
    safeLimit: 15, // WHO 24-hour guideline
    safeLimitLabel: 'JSST 24s me’yori: ≤ 15 µg/m³',
    explanationUz: "O'pka chuqur qismiga yetib boradigan eng mayda chang va tutun zarrachalari.",
  },
  {
    key: 'pm10',
    code: 'PM10',
    nameUz: 'Yirik chang zarrachalari (10 mkm)',
    unit: 'µg/m³',
    safeLimit: 45, // WHO 24-hour guideline
    safeLimitLabel: 'JSST 24s me’yori: ≤ 45 µg/m³',
    explanationUz: "Yo'l changi, qurilish va shamol ko'targan yirikroq zarrachalar.",
  },
  {
    key: 'nitrogenDioxide',
    code: 'NO₂',
    nameUz: 'Azot dioksidi',
    unit: 'µg/m³',
    safeLimit: 25, // WHO 24-hour guideline
    safeLimitLabel: 'JSST 24s me’yori: ≤ 25 µg/m³',
    explanationUz: "Asosan transport chiqindilari va yoqilg'i yonishidan ajraladigan gaz.",
  },
  {
    key: 'ozone',
    code: 'O₃',
    nameUz: 'Yer sirti ozoni',
    unit: 'µg/m³',
    safeLimit: 100, // WHO 8-hour guideline
    safeLimitLabel: 'JSST 8s me’yori: ≤ 100 µg/m³',
    explanationUz: "Quyosh nuri ta'sirida chiqindi gazlardan hosil bo'luvchi ikkilamchi gaz.",
  },
  {
    key: 'carbonMonoxide',
    code: 'CO',
    nameUz: 'Uglerod monoksidi (is gazi)',
    unit: 'µg/m³',
    safeLimit: 4000, // WHO 24-hour guideline (4 mg/m³ = 4000 µg/m³)
    safeLimitLabel: 'JSST 24s me’yori: ≤ 4000 µg/m³',
    explanationUz: "Yoqilg'ining to'liq yonmasligidan paydo bo'ladigan rangsiz gaz.",
  },
  {
    key: 'sulphurDioxide',
    code: 'SO₂',
    nameUz: 'Oltingugurt dioksidi',
    unit: 'µg/m³',
    safeLimit: 40, // WHO 24-hour guideline
    safeLimitLabel: 'JSST 24s me’yori: ≤ 40 µg/m³',
    explanationUz: "Sanoat va ko'mir-mazut yoqilg'isi yonishida ajraladigan gaz.",
  },
];

export function evaluatePollutantStatus(
  value: number | null | undefined,
  safeLimit: number
): {
  statusLabelUz: string;
  ratioPct: number | null;
  colorClass: string;
  barClass: string;
  badgeClass: string;
} {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return {
      statusLabelUz: "Ma'lumot mavjud emas",
      ratioPct: null,
      colorClass: 'text-[#CBD5CE]',
      barClass: 'bg-white/25',
      badgeClass: 'bg-white/10 text-[#CBD5CE] border-white/20',
    };
  }
  const ratio = value / Math.max(1, safeLimit);
  const ratioPct = Math.min(100, Math.max(4, Math.round(ratio * 50)));
  if (ratio <= 0.75) {
    return {
      statusLabelUz: 'Me’yorida (xavfsiz)',
      ratioPct,
      colorClass: 'text-[#6EE7B7]',
      barClass: 'bg-[#529963]',
      badgeClass: 'bg-[#2D6A42]/45 text-[#6EE7B7] border-[#6EE7B7]/40',
    };
  }
  if (ratio <= 1.0) {
    return {
      statusLabelUz: 'Me’yorga yaqin',
      ratioPct,
      colorClass: 'text-[#FFD166]',
      barClass: 'bg-[#D6A83E]',
      badgeClass: 'bg-[#6D442B]/45 text-[#FFD166] border-[#FFD166]/45',
    };
  }
  if (ratio <= 1.75) {
    return {
      statusLabelUz: 'Me’yordan yuqori',
      ratioPct,
      colorClass: 'text-[#FFD166]',
      barClass: 'bg-[#D6A83E]',
      badgeClass: 'bg-[#8B5A3C]/45 text-[#FFD166] border-[#FFD166]/45',
    };
  }
  return {
    statusLabelUz: 'Yuqori daraja',
    ratioPct,
    colorClass: 'text-[#FCA5A5]',
    barClass: 'bg-[#E06A59]',
    badgeClass: 'bg-[#B84233]/40 text-[#FCA5A5] border-[#E06A59]/45',
  };
}

export function formatNullableMetric(
  value: number | null | undefined,
  unit = '',
  decimals = 1
): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return "Ma'lumot mavjud emas";
  }
  const rounded =
    decimals === 0 ? Math.round(value) : Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  return unit ? `${rounded} ${unit}` : String(rounded);
}

export function windDegToUzLabel(deg: number | null | undefined): string {
  if (typeof deg !== 'number' || !Number.isFinite(deg)) {
    return "Ma'lumot mavjud emas";
  }
  const dirs = [
    'Shimoliy (N)',
    'Shimoli-sharqiy (NE)',
    'Sharqiy (E)',
    'Janubi-sharqiy (SE)',
    'Janubiy (S)',
    'Janubi-g‘arbiy (SW)',
    'G‘arbiy (W)',
    'Shimoli-g‘arbiy (NW)',
  ];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return `${dirs[idx]} (${Math.round(deg)}°)`;
}

export function wmoCodeToUzWeather(code: number | null | undefined): {
  labelUz: string;
  kind: 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm' | 'unknown';
} {
  if (typeof code !== 'number' || !Number.isFinite(code)) {
    return { labelUz: "Ma'lumot mavjud emas", kind: 'unknown' };
  }
  if (code === 0) return { labelUz: 'Ochiq osmon', kind: 'clear' };
  if (code === 1 || code === 2) return { labelUz: 'Qisman bulutli', kind: 'partly' };
  if (code === 3) return { labelUz: 'Bulutli', kind: 'cloudy' };
  if (code === 45 || code === 48) return { labelUz: 'Tuman', kind: 'fog' };
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { labelUz: "Yomg'irli", kind: 'rain' };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { labelUz: 'Qorli', kind: 'snow' };
  }
  if ([95, 96, 99].includes(code)) {
    return { labelUz: 'Momaqaldiroq / chaqmoq', kind: 'storm' };
  }
  return { labelUz: "O'zgaruvchan havo", kind: 'partly' };
}

export function formatTashkentTime(iso?: string | null): string {
  if (!iso) return "Ma'lumot mavjud emas";
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return String(iso);
    return dt.toLocaleString('uz-UZ', {
      timeZone: 'Asia/Tashkent',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso).slice(0, 16);
  }
}

export function formatHourShort(iso?: string | null): string {
  if (!iso) return '--:--';
  const match = String(iso).match(/T(\d{2}:\d{2})/);
  if (match?.[1]) return match[1];
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '--:--';
    return dt.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '--:--';
  }
}

export function formatDayShortUz(isoDate?: string | null): string {
  if (!isoDate) return '—';
  const weekdays = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
  try {
    const dt = new Date(`${isoDate}T12:00:00Z`);
    if (Number.isNaN(dt.getTime())) return isoDate;
    return `${weekdays[dt.getUTCDay()]} · ${isoDate.slice(8, 10)}.${isoDate.slice(5, 7)}`;
  } catch {
    return isoDate;
  }
}

export function classifyUvIndex(uv: number | null | undefined): {
  labelUz: string;
  badgeClass: string;
  adviceUz: string;
} {
  if (typeof uv !== 'number' || !Number.isFinite(uv)) {
    return {
      labelUz: "Ma'lumot yo'q",
      badgeClass: 'bg-white/10 text-[#CBD5CE] border-white/20',
      adviceUz: 'UV indeksi haqida ma’lumot kelmadi.',
    };
  }
  if (uv < 3) {
    return {
      labelUz: 'Past',
      badgeClass: 'bg-[#2D6A42]/45 text-[#6EE7B7] border-[#6EE7B7]/40',
      adviceUz: 'Quyosh nurlanishi past, ochiq havodagi eko-ishlar uchun qulay.',
    };
  }
  if (uv < 6) {
    return {
      labelUz: "O'rtacha",
      badgeClass: 'bg-[#6D442B]/45 text-[#FFD166] border-[#FFD166]/45',
      adviceUz: 'Tush vaqtida bosh kiyim va soyabon tavsiya etiladi.',
    };
  }
  if (uv < 8) {
    return {
      labelUz: 'Yuqori',
      badgeClass: 'bg-[#8B5A3C]/50 text-[#FFD166] border-[#FFD166]/55',
      adviceUz: '11:00–16:00 oralig‘ida quyoshdan himoyalaning.',
    };
  }
  return {
    labelUz: 'Juda yuqori',
    badgeClass: 'bg-[#B84233]/45 text-[#FCA5A5] border-[#E06A59]/50',
    adviceUz: 'Kuchli quyosh nuri! Sug‘orish va ekishni ertalab yoki kechqurun bajaring.',
  };
}

export function formatSolarTime(iso?: string | null): string {
  if (!iso) return '—:—';
  const match = String(iso).match(/T(\d{2}:\d{2})/);
  if (match?.[1]) return match[1];
  return formatHourShort(iso);
}

export function computeDaylightProgress(
  sunriseIso?: string | null,
  sunsetIso?: string | null
): {
  sunriseLabel: string;
  sunsetLabel: string;
  durationLabel: string;
  progressPct: number;
} {
  const sunriseLabel = formatSolarTime(sunriseIso);
  const sunsetLabel = formatSolarTime(sunsetIso);
  if (!sunriseIso || !sunsetIso) {
    return { sunriseLabel, sunsetLabel, durationLabel: "Ma'lumot yo'q", progressPct: 50 };
  }
  const srMatch = sunriseIso.match(/T(\d{2}):(\d{2})/);
  const ssMatch = sunsetIso.match(/T(\d{2}):(\d{2})/);
  if (!srMatch || !ssMatch) {
    return { sunriseLabel, sunsetLabel, durationLabel: "Ma'lumot yo'q", progressPct: 50 };
  }
  const srMins = Number(srMatch[1]) * 60 + Number(srMatch[2]);
  const ssMins = Number(ssMatch[1]) * 60 + Number(ssMatch[2]);
  const totalMins = Math.max(1, ssMins - srMins);
  const durH = Math.floor(totalMins / 60);
  const durM = totalMins % 60;

  let nowMins = 12 * 60;
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tashkent',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const h = Number(parts.find(p => p.type === 'hour')?.value ?? 12);
    const m = Number(parts.find(p => p.type === 'minute')?.value ?? 0);
    nowMins = (h === 24 ? 0 : h) * 60 + m;
  } catch {
    // ignore
  }
  const progressPct = Math.min(100, Math.max(0, Math.round(((nowMins - srMins) / totalMins) * 100)));
  return {
    sunriseLabel,
    sunsetLabel,
    durationLabel: `${durH}s ${String(durM).padStart(2, '0')}d`,
    progressPct,
  };
}

export interface RealEcoWeatherInsights extends EcoWeatherAdvice {
  airAlertLevel: 'safe' | 'warn' | 'danger';
  windRainAlertLevel: 'safe' | 'warn' | 'danger';
  plantingStatus: 'favorable' | 'caution';
  favorablePlantingDates: string[];
}

/**
 * Computes strictly real-data-grounded Eco AI Weather guidance from actual Open-Meteo metrics.
 * Never fabricates forecasts or missing values.
 */
export function deriveRealEcoWeatherAdvice(
  snapshot: MonitoringSnapshotResponse | null
): RealEcoWeatherInsights | null {
  if (!snapshot) return null;
  const w = snapshot.weather.current;
  const a = snapshot.airQuality.current;
  const daily = snapshot.weather.daily7d || [];
  const hourly = snapshot.weather.hourly24h || [];

  const temp = typeof w.temperature === 'number' ? w.temperature : null;
  const humidity = typeof w.humidity === 'number' ? w.humidity : null;
  const wind = typeof w.windSpeed === 'number' ? w.windSpeed : null;
  const precip = typeof w.precipitationProbability === 'number' ? w.precipitationProbability : null;
  const uv = typeof w.uvIndex === 'number' ? w.uvIndex : null;
  const euAqi = typeof a.europeanAqi === 'number' ? a.europeanAqi : null;
  const pm25 = typeof a.pm25 === 'number' ? a.pm25 : null;

  const max24hPrecip = hourly.reduce<number>(
    (acc, p) => (typeof p.precipitationProbability === 'number' && p.precipitationProbability > acc ? p.precipitationProbability : acc),
    precip ?? 0
  );
  const max24hWind = hourly.reduce<number>(
    (acc, p) => (typeof p.windSpeed === 'number' && p.windSpeed > acc ? p.windSpeed : acc),
    wind ?? 0
  );

  // 1. Favorable days for tree planting from real 7-day forecast
  const favorableDays = daily.filter(day => {
    const tMax = day.temperatureMax;
    const tMin = day.temperatureMin;
    const wMax = day.windSpeedMax;
    const pMax = day.precipitationProbabilityMax;
    const tempOk = typeof tMax === 'number' && tMax >= 6 && tMax <= 30 && (typeof tMin !== 'number' || tMin >= -2);
    const windOk = typeof wMax !== 'number' || wMax <= 24;
    const rainOk = typeof pMax !== 'number' || pMax <= 65;
    return tempOk && windOk && rainOk;
  });

  const favorableDates = favorableDays.slice(0, 3).map(d => formatDayShortUz(d.date));
  const plantingStatus: 'favorable' | 'caution' =
    favorableDays.length > 0 && (euAqi === null || euAqi <= 60) ? 'favorable' : 'caution';

  let treePlantingUz: string;
  if (favorableDates.length > 0) {
    treePlantingUz = `7 kunlik real prognozga ko‘ra daraxt ekish uchun eng qulay kunlar: ${favorableDates.join(', ')} (mo‘tadil harorat va me’yoriy shamol).`;
  } else if (daily.length > 0) {
    treePlantingUz = `Yaqin 7 kunda harorat yoki shamol ko‘rsatkichi keskinroq; ko‘chat ekishni ertalab (07:00–10:00) shamolsiz soatlarga rejalashtiring.`;
  } else {
    treePlantingUz = `Haftalik harorat ma'lumotlari mavjud emas; ko‘chat ekishdan avval joriy shamol va tuproq namligini tekshiring.`;
  }

  // 2. Plant watering advice from real humidity, precipitation, temp, UV
  let wateringAdviceUz: string;
  if ((precip !== null && precip >= 60) || max24hPrecip >= 70) {
    wateringAdviceUz = `Keyingi 24 soatda yog‘ingarchilik ehtimoli ${Math.round(max24hPrecip)}% gacha yetadi — o‘simliklarni qo‘shimcha sug‘orish shart emas, suvni tejang.`;
  } else if (temp !== null && temp >= 28 && (humidity === null || humidity < 45)) {
    wateringAdviceUz = `Havo issiq (${Math.round(temp)}°C) va namlik ${humidity !== null ? `${Math.round(humidity)}%` : 'past'}. Bug‘lanish yuqori bo‘lgani uchun sug‘orishni quyosh botgandan keyin yoki tongda bajaring.`;
  } else if (humidity !== null && humidity >= 70) {
    wateringAdviceUz = `Havo namligi yuqori (${Math.round(humidity)}%). Tuproq namligi uzoq saqlanadi — faqat yosh ko‘chatlarni yengil sug‘oring.`;
  } else {
    wateringAdviceUz = `Namlik ${humidity !== null ? `${Math.round(humidity)}%` : 'me’yoriy'}, UV indeks ${uv !== null ? uv.toFixed(1) : '—'}. O‘simliklarni kechki salqin soatlarda me’yorida sug‘orish optimal.`;
  }

  // 3. Air quality alert from real AQI & PM2.5
  let airAlertLevel: 'safe' | 'warn' | 'danger' = 'safe';
  let airQualityAlertUz: string;
  if (euAqi !== null && euAqi > 60) {
    airAlertLevel = 'danger';
    airQualityAlertUz = `Diqqat! European AQI ${Math.round(euAqi)} (${classifyEuropeanAqi(euAqi).labelUz})${pm25 !== null ? `, PM2.5: ${Math.round(pm25 * 10) / 10} µg/m³` : ''}. Ochiq havoda jismoniy yuklamani kamaytiring va himoya niqobidan foydalaning.`;
  } else if ((euAqi !== null && euAqi > 40) || (pm25 !== null && pm25 > 15)) {
    airAlertLevel = 'warn';
    airQualityAlertUz = `Havo sifati o‘rtacha/sezgir darajada (EU AQI: ${euAqi !== null ? Math.round(euAqi) : '—'}${pm25 !== null ? `, PM2.5: ${Math.round(pm25 * 10) / 10} µg/m³` : ''}). Sezgir guruhlar uzoq sayrlarni cheklashi ma’qul.`;
  } else if (euAqi !== null) {
    airAlertLevel = 'safe';
    airQualityAlertUz = `Havo toza va barqaror (EU AQI: ${Math.round(euAqi)}${pm25 !== null ? `, PM2.5: ${Math.round(pm25 * 10) / 10} µg/m³` : ''}). Ochiq osmon ostidagi eko-tadbirlar uchun xavfsiz.`;
  } else {
    airAlertLevel = 'warn';
    airQualityAlertUz = `Havo sifati datchigi modeli bo‘yicha ma’lumot hozircha to‘liq emas.`;
  }

  // 4. Wind & rain alert from real metrics
  let windRainAlertLevel: 'safe' | 'warn' | 'danger' = 'safe';
  let windRainAlertUz: string;
  if (max24hWind >= 35 || max24hPrecip >= 75) {
    windRainAlertLevel = 'danger';
    windRainAlertUz = `Ogohlantirish: yaqin 24 soatda shamol ${Math.round(max24hWind)} km/s gacha yoki yog‘ingarchilik ${Math.round(max24hPrecip)}% gacha kuchayishi mumkin. Yosh ko‘chatlarga tayanch qo‘ying.`;
  } else if (max24hWind >= 22 || max24hPrecip >= 45) {
    windRainAlertLevel = 'warn';
    windRainAlertUz = `Shamol (${wind !== null ? Math.round(wind) : Math.round(max24hWind)} km/s) yoki yog‘in ehtimoli (${Math.round(max24hPrecip)}%) biroz oshgan. Ochiq maydon tadbirlarini ob-havo soatlariga moslang.`;
  } else {
    windRainAlertLevel = 'safe';
    windRainAlertUz = `Shamol mo‘tadil (${wind !== null ? `${Math.round(wind)} km/s` : 'me’yoriy'}), yog‘in ehtimoli past (${precip !== null ? `${Math.round(precip)}%` : '0%'}). Ob-havo barqaror.`;
  }

  // 5. Weather-matched ecological missions
  const weatherMissionsUz: string[] = [];
  if (airAlertLevel === 'danger' || windRainAlertLevel === 'danger') {
    weatherMissionsUz.push("Yopiq xonada chiqindilarni saralash va plastik yig‘ish missiyasini bajaring");
    weatherMissionsUz.push("Eco Quiz va Ekologik Akademiyada bilimingizni sinab EcoCoin yig‘ing");
    weatherMissionsUz.push("Uyda elektr energiyasi va suvni tejash bo‘yicha kunlik nazorat olib boring");
  } else {
    if (favorableDates.length > 0) {
      weatherMissionsUz.push(`Qulay kunda (${favorableDates[0]}) maktab yoki mahalla bog‘iga ko‘chat eking`);
    }
    if (max24hPrecip < 55) {
      weatherMissionsUz.push("Daraxt va o‘simliklarni kechki salqinda sug‘orish hamda parvarishlash missiyasini bajaring");
    } else {
      weatherMissionsUz.push("Yomg‘ir suvidan bog‘dorchilikda foydalanish uchun idish tayyorlang");
    }
    weatherMissionsUz.push("Hudud tozaligi va plastik/qog‘oz topshirish (Eco Recycle) topshirig‘ida qatnashing");
  }

  return {
    treePlantingUz,
    wateringAdviceUz,
    airQualityAlertUz,
    windRainAlertUz,
    weatherMissionsUz,
    airAlertLevel,
    windRainAlertLevel,
    plantingStatus,
    favorablePlantingDates: favorableDates,
  };
}

function saveOfflineSnapshotSafe(snapshot: MonitoringSnapshotResponse): void {
  if (typeof window === 'undefined') return;
  try {
    // Privacy guard: NEVER persist exact user GPS coordinates to localStorage.
    const sanitized: MonitoringSnapshotResponse = {
      ...snapshot,
      location: {
        ...snapshot.location,
        lat:
          snapshot.location.sourceMode === 'gps'
            ? Math.round(snapshot.location.lat * 10) / 10
            : snapshot.location.lat,
        lng:
          snapshot.location.sourceMode === 'gps'
            ? Math.round(snapshot.location.lng * 10) / 10
            : snapshot.location.lng,
      },
    };
    localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(sanitized));
  } catch {
    // ignore storage quota errors
  }
}

export function readOfflineSnapshot(): MonitoringSnapshotResponse | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(OFFLINE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MonitoringSnapshotResponse;
    return parsed && parsed.weather && parsed.airQuality ? parsed : null;
  } catch {
    return null;
  }
}

function saveOfflineCompareSafe(data: MonitoringCompareResponse): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(OFFLINE_COMPARE_CACHE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function readOfflineCompare(): MonitoringCompareResponse | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(OFFLINE_COMPARE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MonitoringCompareResponse;
    return parsed && Array.isArray(parsed.items) ? parsed : null;
  } catch {
    return null;
  }
}

export async function fetchMonitoringSnapshot(params: {
  lat: number;
  lng: number;
  locationId?: string;
  locationName?: string;
  region?: string;
  sourceMode: 'gps' | 'manual';
  forceRefresh?: boolean;
}): Promise<MonitoringSnapshotResponse> {
  const key = `${params.locationId || `${params.lat.toFixed(2)}_${params.lng.toFixed(2)}`}_${params.sourceMode}`;
  const now = Date.now();
  if (!params.forceRefresh) {
    const cached = snapshotMemoryCache.get(key);
    if (cached && cached.expiresAt > now) {
      return { ...cached.data, cached: true };
    }
    const inflight = inflightSnapshotRequests.get(key);
    if (inflight) return inflight;
  }

  const query = new URLSearchParams({
    lat: String(params.lat),
    lng: String(params.lng),
    sourceMode: params.sourceMode,
  });
  if (params.locationId) query.set('locationId', params.locationId);
  if (params.locationName) query.set('locationName', params.locationName);
  if (params.region) query.set('region', params.region);
  if (params.forceRefresh) query.set('refresh', '1');

  const request = (async () => {
    const res = await fetch(apiUrl(`/api/monitoring/snapshot?${query.toString()}`), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const data = await parseApiJson<MonitoringSnapshotResponse>(res);
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || "Monitoring ma'lumotlarini yuklab bo'lmadi.");
    }
    snapshotMemoryCache.set(key, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      data,
    });
    saveOfflineSnapshotSafe(data);
    return data;
  })();

  inflightSnapshotRequests.set(key, request);
  try {
    return await request;
  } finally {
    inflightSnapshotRequests.delete(key);
  }
}

export async function fetchMonitoringComparison(
  locationIds: string[],
  forceRefresh = false
): Promise<MonitoringCompareResponse> {
  const cleanIds = Array.from(new Set(locationIds.map(s => s.trim()).filter(Boolean))).slice(0, 6);
  const key = cleanIds.join(',');
  const now = Date.now();
  if (!forceRefresh) {
    const cached = compareMemoryCache.get(key);
    if (cached && cached.expiresAt > now) {
      return cached.data;
    }
    const inflight = inflightCompareRequests.get(key);
    if (inflight) return inflight;
  }

  const query = new URLSearchParams({ ids: key });
  if (forceRefresh) query.set('refresh', '1');

  const request = (async () => {
    const res = await fetch(apiUrl(`/api/monitoring/compare?${query.toString()}`), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const data = await parseApiJson<MonitoringCompareResponse>(res);
    if (!res.ok || !data?.success) {
      throw new Error((data as any)?.error || "Hududlarni taqqoslash ma'lumotlari yuklanmadi.");
    }
    compareMemoryCache.set(key, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      data,
    });
    saveOfflineCompareSafe(data);
    return data;
  })();

  inflightCompareRequests.set(key, request);
  try {
    return await request;
  } finally {
    inflightCompareRequests.delete(key);
  }
}

export async function requestMonitoringAiAnalysis(
  snapshot: MonitoringSnapshotResponse,
  apiFetchFn?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
): Promise<MonitoringAiAnalysisResult> {
  const doFetch = apiFetchFn || fetch;
  const res = await doFetch(apiUrl('/api/monitoring/ai-analysis'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      locationName: snapshot.location.name,
      region: snapshot.location.region,
      weatherCurrent: snapshot.weather.current,
      weatherHourly24h: snapshot.weather.hourly24h,
      weatherDaily7d: snapshot.weather.daily7d,
      airQualityCurrent: snapshot.airQuality.current,
      fetchedAt: snapshot.fetchedAt,
    }),
  });
  const data = await parseApiJson<{
    success: boolean;
    analysis?: MonitoringAiAnalysisResult;
    error?: string;
  }>(res);
  if (!res.ok || !data?.success || !data.analysis) {
    throw new Error(data?.error || 'ECO AI tahlilini olishda xatolik yuz berdi.');
  }
  return data.analysis;
}
