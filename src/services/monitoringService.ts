import {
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
    hexColor: '#22c55e',
    bgClass: 'bg-emerald-500/18',
    borderClass: 'border-emerald-400/45',
    textClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
  },
  {
    level: 'moderate',
    labelUz: "O'rtacha",
    shortLabelUz: "O'rtacha",
    descriptionUz: "Umuman maqbul, juda sezgir insonlar ehtiyot bo'lishi mumkin.",
    hexColor: '#eab308',
    bgClass: 'bg-yellow-500/18',
    borderClass: 'border-yellow-400/45',
    textClass: 'text-yellow-300',
    badgeClass: 'bg-yellow-500/20 text-yellow-200 border-yellow-400/45',
  },
  {
    level: 'sensitive',
    labelUz: "Sezgir guruhlar uchun noqulay",
    shortLabelUz: 'Sezgir guruhlar',
    descriptionUz: "Bolalar, keksalar va nafas yo'li kasalliklari borlar uzoq yuklamadan tiyilsin.",
    hexColor: '#f97316',
    bgClass: 'bg-orange-500/18',
    borderClass: 'border-orange-400/45',
    textClass: 'text-orange-300',
    badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/45',
  },
  {
    level: 'unhealthy',
    labelUz: 'Yomon',
    shortLabelUz: 'Yomon',
    descriptionUz: "Barcha guruhlarda noqulaylik bo'lishi mumkin; ochiq havodagi mashqlarni kamaytiring.",
    hexColor: '#ef4444',
    bgClass: 'bg-red-500/18',
    borderClass: 'border-red-400/45',
    textClass: 'text-red-300',
    badgeClass: 'bg-red-500/20 text-red-200 border-red-400/45',
  },
  {
    level: 'very_unhealthy',
    labelUz: 'Juda yomon',
    shortLabelUz: 'Juda yomon',
    descriptionUz: "Sog'liq uchun jiddiy xavf ehtimoli yuqori; tashqarida uzoq qolmang.",
    hexColor: '#a855f7',
    bgClass: 'bg-purple-500/18',
    borderClass: 'border-purple-400/45',
    textClass: 'text-purple-300',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/45',
  },
  {
    level: 'hazardous',
    labelUz: 'Xavfli',
    shortLabelUz: 'Xavfli',
    descriptionUz: "Favqulodda darajada yuqori ifloslanish; yopiq xonada qolish tavsiya etiladi.",
    hexColor: '#991b1b',
    bgClass: 'bg-rose-900/35',
    borderClass: 'border-rose-500/55',
    textClass: 'text-rose-200',
    badgeClass: 'bg-rose-900/45 text-rose-100 border-rose-500/55',
  },
];

const UNKNOWN_AQI_META: AqiScaleMeta = {
  level: 'unknown',
  labelUz: "Ma'lumot mavjud emas",
  shortLabelUz: "Noma'lum",
  descriptionUz: "Ushbu ko'rsatkich bo'yicha tasdiqlangan ma'lumot kelmadi.",
  hexColor: '#64748b',
  bgClass: 'bg-slate-500/15',
  borderClass: 'border-slate-400/35',
  textClass: 'text-slate-300',
  badgeClass: 'bg-slate-500/20 text-slate-200 border-slate-400/35',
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
      colorClass: 'text-slate-300',
      barClass: 'bg-slate-500/40',
      badgeClass: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
    };
  }
  const ratio = value / Math.max(1, safeLimit);
  const ratioPct = Math.min(100, Math.max(4, Math.round(ratio * 50)));
  if (ratio <= 0.75) {
    return {
      statusLabelUz: 'Me’yorida (xavfsiz)',
      ratioPct,
      colorClass: 'text-emerald-300',
      barClass: 'bg-emerald-400',
      badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    };
  }
  if (ratio <= 1.0) {
    return {
      statusLabelUz: 'Me’yorga yaqin',
      ratioPct,
      colorClass: 'text-yellow-300',
      barClass: 'bg-yellow-400',
      badgeClass: 'bg-yellow-500/20 text-yellow-200 border-yellow-400/40',
    };
  }
  if (ratio <= 1.75) {
    return {
      statusLabelUz: 'Me’yordan yuqori',
      ratioPct,
      colorClass: 'text-orange-300',
      barClass: 'bg-orange-400',
      badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/40',
    };
  }
  return {
    statusLabelUz: 'Yuqori daraja',
    ratioPct,
    colorClass: 'text-red-300',
    barClass: 'bg-red-500',
    badgeClass: 'bg-red-500/20 text-red-200 border-red-400/40',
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
