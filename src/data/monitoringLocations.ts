import { MonitoringLocationOption } from '../types/eco';

/**
 * Curated Uzbekistan monitoring reference points (regions, cities, and districts).
 * Coordinates represent approximate civic centers, never private user locations.
 */
export const MONITORING_LOCATIONS: MonitoringLocationOption[] = [
  {
    id: 'toshkent_sh',
    name: 'Toshkent shahri',
    region: 'Toshkent shahri',
    district: 'Chilonzor / Markaz',
    lat: 41.3111,
    lng: 69.2797,
    isDefaultHub: true,
  },
  {
    id: 'andijon_sh',
    name: 'Andijon shahri',
    region: 'Andijon viloyati',
    district: 'Andijon shahri',
    lat: 40.7821,
    lng: 72.3442,
    isDefaultHub: true,
  },
  {
    id: 'asaka_tum',
    name: 'Asaka tumani',
    region: 'Andijon viloyati',
    district: 'Asaka tumani',
    lat: 40.6415,
    lng: 72.2387,
    isDefaultHub: true,
  },
  {
    id: 'shahrixon_tum',
    name: 'Shahrixon tumani',
    region: 'Andijon viloyati',
    district: 'Shahrixon tumani',
    lat: 40.7133,
    lng: 72.0571,
    isDefaultHub: true,
  },
  {
    id: 'xonobod_sh',
    name: 'Xonobod shahri',
    region: 'Andijon viloyati',
    district: 'Xonobod shahri',
    lat: 40.8086,
    lng: 72.9511,
  },
  {
    id: 'fargona_sh',
    name: "Farg'ona shahri",
    region: "Farg'ona viloyati",
    district: "Farg'ona shahri",
    lat: 40.3864,
    lng: 71.7864,
    isDefaultHub: true,
  },
  {
    id: 'qoqon_sh',
    name: "Qo'qon shahri",
    region: "Farg'ona viloyati",
    district: "Qo'qon shahri",
    lat: 40.5286,
    lng: 70.9425,
  },
  {
    id: 'namangan_sh',
    name: 'Namangan shahri',
    region: 'Namangan viloyati',
    district: 'Namangan shahri',
    lat: 40.9983,
    lng: 71.6726,
    isDefaultHub: true,
  },
  {
    id: 'samarqand_sh',
    name: 'Samarqand shahri',
    region: 'Samarqand viloyati',
    district: 'Samarqand shahri',
    lat: 39.6542,
    lng: 66.9597,
    isDefaultHub: true,
  },
  {
    id: 'buxoro_sh',
    name: 'Buxoro shahri',
    region: 'Buxoro viloyati',
    district: 'Buxoro shahri',
    lat: 39.7747,
    lng: 64.4286,
    isDefaultHub: true,
  },
  {
    id: 'navoiy_sh',
    name: 'Navoiy shahri',
    region: 'Navoiy viloyati',
    district: 'Navoiy shahri',
    lat: 40.1039,
    lng: 65.3688,
    isDefaultHub: true,
  },
  {
    id: 'qarshi_sh',
    name: 'Qarshi shahri',
    region: 'Qashqadaryo viloyati',
    district: 'Qarshi shahri',
    lat: 38.8606,
    lng: 65.7891,
    isDefaultHub: true,
  },
  {
    id: 'termiz_sh',
    name: 'Termiz shahri',
    region: 'Surxondaryo viloyati',
    district: 'Termiz shahri',
    lat: 37.2242,
    lng: 67.2783,
    isDefaultHub: true,
  },
  {
    id: 'jizzax_sh',
    name: 'Jizzax shahri',
    region: 'Jizzax viloyati',
    district: 'Jizzax shahri',
    lat: 40.1158,
    lng: 67.8422,
  },
  {
    id: 'guliston_sh',
    name: 'Guliston shahri',
    region: 'Sirdaryo viloyati',
    district: 'Guliston shahri',
    lat: 40.4897,
    lng: 68.7842,
  },
  {
    id: 'nurafshon_sh',
    name: 'Nurafshon / Chirchiq',
    region: 'Toshkent viloyati',
    district: "O'rta Chirchiq / Nurafshon",
    lat: 41.0281,
    lng: 69.3422,
  },
  {
    id: 'olmaliq_sh',
    name: 'Olmaliq shahri',
    region: 'Toshkent viloyati',
    district: 'Olmaliq shahri',
    lat: 40.8447,
    lng: 69.5983,
  },
  {
    id: 'urganch_sh',
    name: 'Urganch shahri',
    region: 'Xorazm viloyati',
    district: 'Urganch shahri',
    lat: 41.5503,
    lng: 60.6314,
    isDefaultHub: true,
  },
  {
    id: 'nukus_sh',
    name: 'Nukus shahri',
    region: "Qoraqalpog'iston Respublikasi",
    district: 'Nukus shahri',
    lat: 42.4619,
    lng: 59.6166,
    isDefaultHub: true,
  },
  {
    id: 'moynoq_tum',
    name: "Mo'ynoq tumani",
    region: "Qoraqalpog'iston Respublikasi",
    district: "Mo'ynoq tumani",
    lat: 43.7683,
    lng: 59.0214,
  },
];

export const DEFAULT_COMPARE_LOCATION_IDS = [
  'toshkent_sh',
  'andijon_sh',
  'asaka_tum',
  'samarqand_sh',
];

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function distanceKmBetween(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findNearestMonitoringLocation(
  lat: number,
  lng: number
): { location: MonitoringLocationOption; distanceKm: number } {
  let best = MONITORING_LOCATIONS[0];
  let bestDist = Infinity;
  for (const loc of MONITORING_LOCATIONS) {
    const d = distanceKmBetween(lat, lng, loc.lat, loc.lng);
    if (d < bestDist) {
      bestDist = d;
      best = loc;
    }
  }
  return { location: best, distanceKm: Math.round(bestDist * 10) / 10 };
}

export function matchMonitoringLocationByProfile(
  region?: string,
  district?: string
): MonitoringLocationOption {
  const normDistrict = String(district || '').toLowerCase().trim();
  const normRegion = String(region || '').toLowerCase().trim();
  if (normDistrict) {
    const byDistrict = MONITORING_LOCATIONS.find(
      loc =>
        loc.name.toLowerCase().includes(normDistrict) ||
        (loc.district || '').toLowerCase().includes(normDistrict) ||
        normDistrict.includes(loc.name.toLowerCase().replace(/\s+(shahri|tumani)$/i, ''))
    );
    if (byDistrict) return byDistrict;
  }
  if (normRegion) {
    const byRegion = MONITORING_LOCATIONS.find(
      loc =>
        loc.region.toLowerCase() === normRegion ||
        loc.region.toLowerCase().includes(normRegion) ||
        normRegion.includes(loc.region.toLowerCase().replace(/\s+(viloyati|shahri|respublikasi)$/i, ''))
    );
    if (byRegion) return byRegion;
  }
  return MONITORING_LOCATIONS[0];
}
