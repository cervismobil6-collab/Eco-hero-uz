import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Compass,
  Droplets,
  Eye,
  GitCompare,
  Info,
  Loader2,
  LocateFixed,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Thermometer,
  WifiOff,
  Wind,
} from 'lucide-react';
import { useEco } from '../context/EcoContext';
import {
  DEFAULT_COMPARE_LOCATION_IDS,
  MONITORING_LOCATIONS,
  findNearestMonitoringLocation,
  matchMonitoringLocationByProfile,
} from '../data/monitoringLocations';
import {
  AQI_SCALE_LEGEND,
  POLLUTANT_META_LIST,
  classifyEuropeanAqi,
  classifyUsAqi,
  evaluatePollutantStatus,
  fetchMonitoringComparison,
  fetchMonitoringSnapshot,
  formatNullableMetric,
  formatTashkentTime,
  readOfflineCompare,
  readOfflineSnapshot,
  requestMonitoringAiAnalysis,
  windDegToUzLabel,
  wmoCodeToUzWeather,
} from '../services/monitoringService';
import {
  MonitoringAiAnalysisResult,
  MonitoringCompareResponse,
  MonitoringLocationOption,
  MonitoringSnapshotResponse,
} from '../types/eco';
import {
  EcoMonitoringComparisonVisual,
  EcoMonitoringDailyChart,
  EcoMonitoringHourlyChart,
} from '../components/monitoring/EcoMonitoringCharts';
import {
  EcoMonitoringMap,
  MonitoringMapStationPoint,
} from '../components/monitoring/EcoMonitoringMap';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
} from '../components/common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../utils/ecoPhotos';

const GPS_SESSION_CONSENT_KEY = 'ecohero_monitoring_gps_prompted_v1';

const WeatherConditionIcon: React.FC<{
  kind: ReturnType<typeof wmoCodeToUzWeather>['kind'];
  className?: string;
}> = ({ kind, className = 'w-8 h-8' }) => {
  switch (kind) {
    case 'clear':
      return <Sun className={`${className} text-amber-300`} />;
    case 'partly':
      return <Cloud className={`${className} text-amber-200`} />;
    case 'cloudy':
    case 'fog':
      return <Cloud className={`${className} text-slate-300`} />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-300`} />;
    case 'snow':
      return <CloudSnow className={`${className} text-cyan-200`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-purple-300`} />;
    default:
      return <Sun className={`${className} text-[#00F5A0]`} />;
  }
};

export const EcoMonitoringPage: React.FC = () => {
  const { user, setActiveTab, apiFetch, isOnline, triggerHaptic, showNotification } = useEco();

  const initialPreset = useMemo(
    () => matchMonitoringLocationByProfile(user.region, user.district),
    [user.region, user.district]
  );

  const [selectedPreset, setSelectedPreset] = useState<MonitoringLocationOption>(initialPreset);
  const [gpsStatus, setGpsStatus] = useState<
    'idle' | 'consent_needed' | 'locating' | 'active' | 'denied' | 'unavailable'
  >(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return 'unavailable';
    return 'consent_needed';
  });
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);
  const [showGpsBanner, setShowGpsBanner] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem(GPS_SESSION_CONSENT_KEY);
    } catch {
      return true;
    }
  });

  // In-memory only ephemeral GPS coordinates (never persisted to storage/DB)
  const ephemeralGpsRef = useRef<{ lat: number; lng: number } | null>(null);

  const [snapshot, setSnapshot] = useState<MonitoringSnapshotResponse | null>(() =>
    readOfflineSnapshot()
  );
  const [loadingSnapshot, setLoadingSnapshot] = useState<boolean>(true);
  const [snapshotError, setSnapshotError] = useState<string | null>(null);
  const [isOfflineFallback, setIsOfflineFallback] = useState<boolean>(false);

  const [aiAnalysis, setAiAnalysis] = useState<MonitoringAiAnalysisResult | null>(null);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [compareIds, setCompareIds] = useState<string[]>(() => {
    const ids = new Set<string>([initialPreset.id, ...DEFAULT_COMPARE_LOCATION_IDS]);
    return Array.from(ids).slice(0, 5);
  });
  const [compareData, setCompareData] = useState<MonitoringCompareResponse | null>(() =>
    readOfflineCompare()
  );
  const [loadingCompare, setLoadingCompare] = useState<boolean>(true);
  const [compareError, setCompareError] = useState<string | null>(null);

  const lastAiSnapshotKeyRef = useRef<string>('');

  const loadSnapshotForManual = useCallback(
    async (loc: MonitoringLocationOption, forceRefresh = false) => {
      setLoadingSnapshot(true);
      setSnapshotError(null);
      setIsOfflineFallback(false);

      if (!isOnline) {
        const cached = readOfflineSnapshot();
        if (cached) {
          setSnapshot(cached);
          setIsOfflineFallback(true);
          setLoadingSnapshot(false);
          return;
        }
        setSnapshotError("Internet aloqasi yo'q va saqlangan kesh topilmadi.");
        setLoadingSnapshot(false);
        return;
      }

      try {
        const res = await fetchMonitoringSnapshot({
          lat: loc.lat,
          lng: loc.lng,
          locationId: loc.id,
          locationName: loc.name,
          region: loc.region,
          sourceMode: 'manual',
          forceRefresh,
        });
        setSnapshot(res);
      } catch (err: any) {
        const cached = readOfflineSnapshot();
        if (cached) {
          setSnapshot(cached);
          setIsOfflineFallback(true);
        }
        setSnapshotError(err?.message || "Monitoring ma'lumotlarini yuklab bo'lmadi.");
      } finally {
        setLoadingSnapshot(false);
      }
    },
    [isOnline]
  );

  const loadSnapshotForGps = useCallback(
    async (lat: number, lng: number, forceRefresh = false) => {
      setLoadingSnapshot(true);
      setSnapshotError(null);
      setIsOfflineFallback(false);

      const nearest = findNearestMonitoringLocation(lat, lng);
      try {
        const res = await fetchMonitoringSnapshot({
          lat,
          lng,
          sourceMode: 'gps',
          forceRefresh,
        });
        setSnapshot(res);
        setSelectedPreset(nearest.location);
        setCompareIds(prev => {
          const next = Array.from(new Set([nearest.location.id, ...prev])).slice(0, 6);
          return next;
        });
      } catch (err: any) {
        const cached = readOfflineSnapshot();
        if (cached) {
          setSnapshot(cached);
          setIsOfflineFallback(true);
        }
        setSnapshotError(err?.message || "GPS bo'yicha monitoring ma'lumotini yuklab bo'lmadi.");
      } finally {
        setLoadingSnapshot(false);
      }
    },
    []
  );

  // Initial load with manual default / profile location so page immediately renders real data
  useEffect(() => {
    loadSnapshotForManual(initialPreset, false);
  }, [initialPreset, loadSnapshotForManual]);

  // Load regional comparison data
  const loadComparison = useCallback(
    async (ids: string[], forceRefresh = false) => {
      if (ids.length === 0) return;
      setLoadingCompare(true);
      setCompareError(null);

      if (!isOnline) {
        const cached = readOfflineCompare();
        if (cached) {
          setCompareData(cached);
        }
        setLoadingCompare(false);
        return;
      }

      try {
        const res = await fetchMonitoringComparison(ids, forceRefresh);
        setCompareData(res);
      } catch (err: any) {
        setCompareError(err?.message || "Hududlarni taqqoslash ma'lumotlari yuklanmadi.");
      } finally {
        setLoadingCompare(false);
      }
    },
    [isOnline]
  );

  useEffect(() => {
    loadComparison(compareIds, false);
  }, [compareIds, loadComparison]);

  const handleRequestGpsConsent = useCallback(() => {
    triggerHaptic('medium');
    try {
      sessionStorage.setItem(GPS_SESSION_CONSENT_KEY, '1');
    } catch {
      // ignore
    }
    setShowGpsBanner(false);

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('unavailable');
      setGpsMessage("Qurilmangiz GPS joylashuvini qo'llab-quvvatlamaydi. Hududni qo'lda tanlang.");
      return;
    }

    setGpsStatus('locating');
    setGpsMessage("GPS joylashuvingiz aniqlanmoqda (koordinatalar saqlanmaydi)...");

    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        ephemeralGpsRef.current = { lat, lng };
        setGpsStatus('active');
        setGpsMessage("Joylashuv aniqlandi. Aniq GPS koordinatalar tizimda doimiy saqlanmadi.");
        loadSnapshotForGps(lat, lng, false);
      },
      err => {
        ephemeralGpsRef.current = null;
        if (err.code === 1) {
          setGpsStatus('denied');
          setGpsMessage("GPS ruxsati rad etildi. Quyidan kerakli hududni qo'lda tanlashingiz mumkin.");
        } else {
          setGpsStatus('unavailable');
          setGpsMessage("GPS signalini olib bo'lmadi. Qo'lda hudud tanlash rejimi faol.");
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }, [loadSnapshotForGps, triggerHaptic]);

  const handleDeclineGps = () => {
    try {
      sessionStorage.setItem(GPS_SESSION_CONSENT_KEY, '1');
    } catch {
      // ignore
    }
    setShowGpsBanner(false);
    setGpsStatus('denied');
    setGpsMessage("Qo'lda hudud tanlash rejimi tanlandi.");
  };

  const handleManualRegionSelect = (locationId: string) => {
    const found = MONITORING_LOCATIONS.find(l => l.id === locationId);
    if (!found) return;
    triggerHaptic('light');
    ephemeralGpsRef.current = null;
    if (gpsStatus === 'active') {
      setGpsStatus('idle');
    }
    setGpsMessage(null);
    setSelectedPreset(found);
    setAiAnalysis(null);
    setAiError(null);
    loadSnapshotForManual(found, false);
  };

  const handleSelectStationFromMap = (station: MonitoringMapStationPoint) => {
    const found = MONITORING_LOCATIONS.find(l => l.id === station.id);
    if (found) {
      handleManualRegionSelect(found.id);
    } else {
      handleManualRegionSelect(findNearestMonitoringLocation(station.lat, station.lng).location.id);
    }
  };

  const handleRefreshAll = () => {
    triggerHaptic('medium');
    setAiAnalysis(null);
    if (gpsStatus === 'active' && ephemeralGpsRef.current) {
      loadSnapshotForGps(ephemeralGpsRef.current.lat, ephemeralGpsRef.current.lng, true);
    } else {
      loadSnapshotForManual(selectedPreset, true);
    }
    loadComparison(compareIds, true);
    showNotification("Monitoring ma'lumotlari yangilanmoqda...", 'info');
  };

  const runEcoAiAnalysis = useCallback(
    async (snap: MonitoringSnapshotResponse) => {
      if (!isOnline) {
        setAiError("Offline rejimda ECO AI tahlili mavjud emas.");
        return;
      }
      setLoadingAi(true);
      setAiError(null);
      try {
        const result = await requestMonitoringAiAnalysis(snap, apiFetch);
        setAiAnalysis(result);
      } catch (err: any) {
        setAiError(err?.message || 'ECO AI tahlilini olishda xatolik.');
      } finally {
        setLoadingAi(false);
      }
    },
    [apiFetch, isOnline]
  );

  // Auto-run ECO AI whenever a fresh snapshot loads for a new location/timestamp
  useEffect(() => {
    if (!snapshot || isOfflineFallback || !isOnline) return;
    const snapKey = `${snapshot.location.name}_${snapshot.fetchedAt}`;
    if (lastAiSnapshotKeyRef.current === snapKey) return;
    lastAiSnapshotKeyRef.current = snapKey;
    runEcoAiAnalysis(snapshot);
  }, [snapshot, isOfflineFallback, isOnline, runEcoAiAnalysis]);

  const toggleCompareRegion = (id: string) => {
    triggerHaptic('light');
    setCompareIds(prev => {
      if (prev.includes(id)) {
        if (prev.length <= 2) {
          showNotification("Taqqoslash uchun kamida 2 ta hudud tanlangan bo'lishi kerak.", 'warning');
          return prev;
        }
        return prev.filter(x => x !== id);
      }
      if (prev.length >= 6) {
        showNotification("Bir vaqtda ko'pi bilan 6 ta hududni taqqoslash mumkin.", 'warning');
        return prev;
      }
      return [...prev, id];
    });
  };

  const weatherCurrent = snapshot?.weather.current;
  const airCurrent = snapshot?.airQuality.current;
  const euAqiMeta = classifyEuropeanAqi(airCurrent?.europeanAqi);
  const usAqiMeta = classifyUsAqi(airCurrent?.usAqi);
  const weatherCondition = wmoCodeToUzWeather(weatherCurrent?.weatherCode);

  const groupedLocations = useMemo(() => {
    const groups = new Map<string, MonitoringLocationOption[]>();
    for (const loc of MONITORING_LOCATIONS) {
      const arr = groups.get(loc.region) || [];
      arr.push(loc);
      groups.set(loc.region, arr);
    }
    return Array.from(groups.entries());
  }, []);

  const compareSummary = useMemo(() => {
    const valid = (compareData?.items || []).filter(
      item => typeof item.europeanAqi === 'number' && Number.isFinite(item.europeanAqi)
    );
    if (valid.length < 2) return null;
    const sorted = [...valid].sort((a, b) => (a.europeanAqi as number) - (b.europeanAqi as number));
    return {
      cleanest: sorted[0],
      highest: sorted[sorted.length - 1],
    };
  }, [compareData]);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-10 space-y-3.5">
      {/* 1. ECO MONITORING HEADER */}
      <Eco3DSurface variant="vivid" className="rounded-2xl p-3 sm:p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="hidden sm:block relative w-12 h-12 rounded-xl overflow-hidden eco-photo-frame shrink-0 mt-0.5">
              <img
                src={ECO_PHOTOS.riverSensor}
                alt="Ekologik monitoring stansiyasi"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg eco-glass-subtle hover:border-[#00F5A0]/50 text-[11px] font-bold text-emerald-100 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#00F5A0]" />
                  <span>Bosh sahifa</span>
                </button>
                <EcoMetaLine items={['ECO MONITORING', 'Open-Meteo Model']} className="text-[10.5px] text-[#00F5A0]" />
              </div>

              <h1 className="font-display text-lg sm:text-2xl font-black text-white tracking-tight">
                Ob-havo va Havo Sifati Markazi
              </h1>
              <p className="text-[11.5px] sm:text-xs text-emerald-100/80 max-w-2xl leading-snug">
                O&apos;zbekiston hududlari bo&apos;yicha joriy atmosfera holati, zararli moddalar konsentratsiyasi,
                ECO AI tahlili va hududlararo taqqoslash.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRequestGpsConsent}
              disabled={gpsStatus === 'locating'}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl eco-btn-neon text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {gpsStatus === 'locating' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LocateFixed className="w-3.5 h-3.5" />
              )}
              <span>GPS orqali aniqlash</span>
            </button>

            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={loadingSnapshot}
              className="min-h-[38px] px-3 py-1.5 rounded-xl eco-glass-subtle hover:border-[#00F5A0]/50 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#00F5A0] ${loadingSnapshot ? 'animate-spin' : ''}`} />
              <span>Yangilash</span>
            </button>
          </div>
        </div>

        {/* Offline Banner */}
        {(!isOnline || isOfflineFallback) && (
          <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-3 py-2 flex items-start gap-2 text-xs text-amber-100">
            <WifiOff className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Offline / Kesh rejim: </span>
              Oxirgi keshda saqlangan ma&apos;lumot ko&apos;rsatilmoqda
              {snapshot?.fetchedAt ? ` (${formatTashkentTime(snapshot.fetchedAt)})` : ''}.
            </div>
          </div>
        )}

        {/* Privacy-first GPS Consent Banner */}
        {showGpsBanner && (
          <div className="eco-well p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#00F5A0]/15 border border-[#00F5A0]/35 flex items-center justify-center text-[#00F5A0] shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="space-y-0.5 text-[11px]">
                <div className="font-extrabold text-white">
                  Joylashuvingiz bo&apos;yicha jonli ob-havo va havo sifatini ko&apos;rishni xohlaysizmi?
                </div>
                <p className="text-emerald-100/75 leading-snug">
                  GPS koordinatalar faqat joriy ko‘rish uchun ishlatiladi va bazaga saqlanmaydi.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRequestGpsConsent}
                className="min-h-[34px] px-3 py-1 rounded-xl eco-btn-neon text-[11px] cursor-pointer whitespace-nowrap"
              >
                Ruxsat berish
              </button>
              <button
                type="button"
                onClick={handleDeclineGps}
                className="min-h-[34px] px-3 py-1 rounded-xl eco-glass-subtle text-[11px] font-bold text-emerald-100 hover:text-white cursor-pointer whitespace-nowrap"
              >
                Qo&apos;lda tanlash
              </button>
            </div>
          </div>
        )}

        {/* 2. HUDUD NOMI VA GPS HOLATI */}
        <div className="eco-well p-2.5 sm:p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#00F5A0] shrink-0" />
              <span className="font-display text-sm sm:text-base font-extrabold text-white">
                {snapshot?.location.name || selectedPreset.name}
              </span>
              <EcoMetaLine
                items={[
                  snapshot?.location.region || selectedPreset.region,
                  snapshot?.location.sourceMode === 'gps' ? 'GPS' : "Qo'lda",
                  snapshot?.cached ? 'Kesh' : 'Jonli model',
                ]}
                className="text-[11px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] text-emerald-100/75">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-400" />
                Yangilangan: {formatTashkentTime(snapshot?.fetchedAt)}
              </span>
              {gpsMessage && <span className="text-emerald-200/90">{gpsMessage}</span>}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full lg:w-auto">
            <label htmlFor="monitoring-region-select" className="sr-only">
              Hudud yoki tumanni tanlang
            </label>
            <select
              id="monitoring-region-select"
              value={selectedPreset.id}
              onChange={e => handleManualRegionSelect(e.target.value)}
              className="w-full lg:w-60 min-h-[38px] rounded-xl eco-glass-input px-3 py-1.5 text-xs font-bold"
            >
              {groupedLocations.map(([regionName, locs]) => (
                <optgroup key={regionName} label={regionName} className="bg-[#041810] text-emerald-100">
                  {locs.map(loc => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>
      </Eco3DSurface>

      {/* Error State */}
      {snapshotError && (
        <div className="rounded-2xl bg-rose-950/70 border border-rose-400/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-100">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Ma&apos;lumot yuklashda xatolik yuz berdi</div>
              <div className="text-rose-200/85 mt-0.5">{snapshotError}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRefreshAll}
            className="min-h-[36px] px-4 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold cursor-pointer whitespace-nowrap"
          >
            Qayta urinish
          </button>
        </div>
      )}

      {/* Loading Skeleton when initial snapshot has not arrived */}
      {loadingSnapshot && !snapshot ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 h-60 rounded-[24px] eco-glass-card p-5 space-y-4">
              <div className="h-4 w-40 eco-skeleton rounded-full" />
              <div className="h-14 w-36 eco-skeleton rounded-2xl" />
              <div className="grid grid-cols-3 gap-3">
                <div className="h-14 eco-skeleton rounded-xl" />
                <div className="h-14 eco-skeleton rounded-xl" />
                <div className="h-14 eco-skeleton rounded-xl" />
              </div>
            </div>
            <div className="lg:col-span-5 h-60 rounded-[24px] eco-glass-card p-5 space-y-4">
              <div className="h-4 w-32 eco-skeleton rounded-full" />
              <div className="h-16 w-full eco-skeleton rounded-2xl" />
              <div className="h-20 w-full eco-skeleton rounded-xl" />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* 3 & 4. JORIY OB-HAVO VA AQI INDIKATORI (Compact Grid) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* 3. JORIY OB-HAVO KARTASI */}
            <Eco3DSurface variant="panel" className="lg:col-span-7 rounded-2xl p-3 sm:p-4 space-y-3 flex flex-col justify-between">
              <div className="flex flex-row items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                    <Thermometer className="w-3.5 h-3.5" />
                    <span>Joriy Ob-havo</span>
                  </div>
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <div className="font-mono text-3xl sm:text-4xl font-black text-white tabular-nums tracking-tight">
                      {typeof weatherCurrent?.temperature === 'number'
                        ? <AnimatedMetricNumber value={Math.round(weatherCurrent.temperature)} suffix="°C" />
                        : "Ma'lumot yo'q"}
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xs sm:text-sm font-extrabold text-emerald-100">
                        {weatherCondition.labelUz}
                      </div>
                      <div className="text-[11px] text-emerald-200/75 tabular-nums">
                        His qilinishi:{' '}
                        <span className="font-mono font-bold text-white">
                          {formatNullableMetric(weatherCurrent?.apparentTemperature, '°C')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 eco-well px-2.5 py-2 shrink-0">
                  <WeatherConditionIcon kind={weatherCondition.kind} className="w-7 h-7" />
                  <div className="text-[10.5px] hidden sm:block">
                    <div className="font-bold text-white">Manba</div>
                    <div className="text-emerald-200/75">Open-Meteo</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="eco-well p-2 sm:p-2.5 space-y-0.5">
                  <div className="flex items-center gap-1 text-[10px] text-emerald-100/75 font-semibold truncate">
                    <Droplets className="w-3 h-3 text-sky-300 shrink-0" />
                    <span className="truncate">Namlik</span>
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.humidity, '%', 0)}
                  </div>
                </div>

                <div className="eco-well p-2 sm:p-2.5 space-y-0.5">
                  <div className="flex items-center gap-1 text-[10px] text-emerald-100/75 font-semibold truncate">
                    <Wind className="w-3 h-3 text-[#00F5A0] shrink-0" />
                    <span className="truncate">Shamol</span>
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.windSpeed, 'km/s')}
                  </div>
                </div>

                <div className="eco-well p-2 sm:p-2.5 space-y-0.5">
                  <div className="flex items-center gap-1 text-[10px] text-emerald-100/75 font-semibold truncate">
                    <Compass className="w-3 h-3 text-amber-300 shrink-0" />
                    <span className="truncate">Yo&apos;nalish</span>
                  </div>
                  <div className="text-[11px] font-bold text-white truncate">
                    {windDegToUzLabel(weatherCurrent?.windDirection)}
                  </div>
                </div>

                <div className="eco-well p-2 sm:p-2.5 space-y-0.5">
                  <div className="flex items-center gap-1 text-[10px] text-emerald-100/75 font-semibold truncate">
                    <CloudRain className="w-3 h-3 text-sky-300 shrink-0" />
                    <span className="truncate">Yog&apos;in</span>
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.precipitationProbability, '%', 0)}
                  </div>
                </div>

                <div className="eco-well p-2 sm:p-2.5 space-y-0.5">
                  <div className="flex items-center gap-1 text-[10px] text-emerald-100/75 font-semibold truncate">
                    <Cloud className="w-3 h-3 text-slate-300 shrink-0" />
                    <span className="truncate">Bulutlilik</span>
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.cloudCover, '%', 0)}
                  </div>
                </div>

                <div className="eco-well p-2 sm:p-2.5 space-y-0.5">
                  <div className="flex items-center gap-1 text-[10px] text-emerald-100/75 font-semibold truncate">
                    <Sun className="w-3 h-3 text-amber-300 shrink-0" />
                    <span className="truncate">UV indeks</span>
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.uvIndex, '', 1)}
                  </div>
                </div>
              </div>
            </Eco3DSurface>

            {/* 4. AQI INDIKATORI */}
            <Eco3DSurface variant="panel" className="lg:col-span-5 rounded-2xl p-3 sm:p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Havo Sifati (AQI)</span>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-200/75">
                    CAMS model
                  </span>
                </div>

                {/* Primary European AQI */}
                <div className={`rounded-xl border p-3 ${euAqiMeta.bgClass} ${euAqiMeta.borderClass}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-100/80">
                        European AQI (0–100+)
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-2">
                        <span className="font-mono text-3xl font-black text-white tabular-nums">
                          {typeof airCurrent?.europeanAqi === 'number'
                            ? <AnimatedMetricNumber value={Math.round(airCurrent.europeanAqi)} />
                            : '—'}
                        </span>
                        <span className={`text-xs font-extrabold ${euAqiMeta.textClass}`}>
                          {euAqiMeta.labelUz}
                        </span>
                      </div>
                    </div>
                    <span
                      style={{ backgroundColor: euAqiMeta.hexColor }}
                      className="w-3 h-9 rounded-full shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-[11px] text-emerald-50/85 mt-1.5 leading-snug line-clamp-2">
                    {euAqiMeta.descriptionUz}
                  </p>
                </div>

                {/* Separate US AQI Card */}
                <div className="eco-well p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-emerald-100/85">
                      US AQI (EPA 0–500)
                    </div>
                    <div className="text-[10px] text-emerald-200/70 truncate">
                      AQSh standarti bo&apos;yicha indeks
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-base font-black text-white tabular-nums">
                      {typeof airCurrent?.usAqi === 'number'
                        ? <AnimatedMetricNumber value={Math.round(airCurrent.usAqi)} />
                        : '—'}
                    </div>
                    <div className={`text-[10px] font-bold ${usAqiMeta.textClass}`}>
                      {usAqiMeta.shortLabelUz}
                    </div>
                  </div>
                </div>
              </div>

              {/* Compact 6-Level Legend */}
              <div className="grid grid-cols-3 gap-1 pt-1 border-t border-emerald-400/15">
                {AQI_SCALE_LEGEND.map(item => (
                  <div
                    key={item.level}
                    className="flex items-center gap-1 text-[9.5px] text-emerald-100/85 eco-well rounded-md px-1.5 py-0.5"
                  >
                    <span
                      style={{ backgroundColor: item.hexColor }}
                      className="w-2 h-2 rounded-full shrink-0"
                    />
                    <span className="truncate">{item.shortLabelUz}</span>
                  </div>
                ))}
              </div>
            </Eco3DSurface>
          </section>

          {/* Compact Model Disclosure Note */}
          <div className="rounded-xl eco-glass-subtle px-3 py-2 flex items-center gap-2 text-[11px] text-emerald-100/85">
            <Info className="w-3.5 h-3.5 text-[#00F5A0] shrink-0" />
            <span className="line-clamp-2">
              <strong>Manba:</strong> Open-Meteo atmosfera modellari (real vaqt). Mavjud bo&apos;lmagan parametrlar &ldquo;Ma&apos;lumot yo&apos;q&rdquo; deb ko&apos;rsatiladi.
            </span>
          </div>

          {/* 5 & 6. UNIFORM COMPACT POLLUTANT GRID (PM2.5, PM10, NO2, O3, CO, SO2) */}
          <section className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
              <div>
                <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                  Atmosfera Tarkibi
                </div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
                  PM2.5, PM10 va Zararli Gazlar Monitoringi
                </h2>
              </div>
              <span className="text-[10.5px] text-emerald-200/75">
                JSST (WHO) xavfsiz chegaralari bilan solishtirilgan
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
              {POLLUTANT_META_LIST.map((meta, idx) => {
                const rawVal = airCurrent ? airCurrent[meta.key] : null;
                const evalRes = evaluatePollutantStatus(rawVal, meta.safeLimit);
                return (
                  <Eco3DSurface
                    key={meta.key}
                    variant={idx < 2 ? 'vivid' : 'panel'}
                    className="rounded-xl p-2.5 sm:p-3.5 flex flex-col justify-between gap-2 h-full"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs sm:text-sm font-black text-white">{meta.code}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold border truncate ${evalRes.badgeClass}`}>
                          {evalRes.statusLabelUz}
                        </span>
                      </div>

                      <div className="text-[10.5px] font-medium text-emerald-200/80 line-clamp-1">
                        {meta.nameUz}
                      </div>

                      <div className="flex items-baseline justify-between gap-1 pt-0.5">
                        <div className="font-mono text-lg sm:text-xl font-black text-white tabular-nums">
                          {typeof rawVal === 'number' ? Math.round(rawVal * 10) / 10 : '—'}
                          {typeof rawVal === 'number' && (
                            <span className="text-[10.5px] font-semibold text-emerald-200/75 ml-1">
                              {meta.unit}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="h-1.5 rounded-full bg-emerald-950/60 border border-emerald-400/15 overflow-hidden">
                        {evalRes.ratioPct !== null && (
                          <div
                            style={{ width: `${evalRes.ratioPct}%` }}
                            className={`h-full rounded-full transition-all duration-500 ${evalRes.barClass}`}
                          />
                        )}
                      </div>
                      <div className="text-[10px] font-semibold text-emerald-200/75 truncate">
                        {meta.safeLimitLabel}
                      </div>
                      <p className="hidden sm:block text-[10.5px] text-emerald-100/70 leading-snug line-clamp-1">
                        {meta.explanationUz}
                      </p>
                    </div>
                  </Eco3DSurface>
                );
              })}
            </div>
          </section>

          {/* 7. ECO AI EKOLOGIK XULOSA */}
          <Eco3DSurface variant="vivid" className="rounded-2xl p-3 sm:p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>ECO AI — Sun&apos;iy Intellekt Tahlili</span>
                </div>
                <h2 className="font-display text-base font-extrabold text-white tracking-tight">
                  {snapshot?.location.name || selectedPreset.name} uchun ekologik xulosa
                </h2>
              </div>

              {snapshot && (
                <button
                  type="button"
                  onClick={() => runEcoAiAnalysis(snapshot)}
                  disabled={loadingAi || !isOnline}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl eco-glass-subtle hover:border-[#00F5A0]/50 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {loadingAi ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00F5A0]" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-[#00F5A0]" />
                  )}
                  <span>AI tahlilini yangilash</span>
                </button>
              )}
            </div>

            {loadingAi ? (
              <div className="rounded-xl eco-glass-subtle p-3.5 flex items-center gap-2.5 text-xs text-emerald-100">
                <Loader2 className="w-4 h-4 animate-spin text-[#00F5A0] shrink-0" />
                <span>
                  ECO AI joriy ob-havo va havo sifati ko&apos;rsatkichlarini tahlil qilmoqda...
                </span>
              </div>
            ) : aiError ? (
              <div className="rounded-xl bg-amber-500/12 border border-amber-400/35 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-amber-100">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
                {snapshot && (
                  <button
                    type="button"
                    onClick={() => runEcoAiAnalysis(snapshot)}
                    className="min-h-[34px] px-3 py-1 rounded-xl bg-amber-500 text-slate-950 font-bold cursor-pointer whitespace-nowrap"
                  >
                    Qayta tahlil qilish
                  </button>
                )}
              </div>
            ) : aiAnalysis ? (
              <div className="space-y-2.5">
                <div className="rounded-xl eco-glass-subtle p-3 space-y-1">
                  <div className="text-xs font-extrabold text-[#00F5A0]">
                    {aiAnalysis.airVerdictUz}
                  </div>
                  <p className="text-xs text-emerald-50/95 leading-snug">
                    {aiAnalysis.summaryUz}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="rounded-xl eco-glass-subtle p-3 space-y-1.5">
                    <div className="text-[11.5px] font-extrabold text-amber-200 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                      <span>Ta&apos;sir etuvchi omillar</span>
                    </div>
                    <ul className="space-y-1 text-[11.5px] text-emerald-100/85">
                      {aiAnalysis.possibleDriversUz.map((driver, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-300 mt-1.5 shrink-0" />
                          <span>{driver}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl eco-glass-subtle p-3 space-y-1.5">
                    <div className="text-[11.5px] font-extrabold text-[#00F5A0] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00F5A0]" />
                      <span>Amaliy eko-tavsiyalar</span>
                    </div>
                    <ul className="space-y-1 text-[11.5px] text-emerald-100/90">
                      {aiAnalysis.recommendationsUz.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00F5A0] mt-1.5 shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl eco-well px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] text-emerald-100/85">
                  <div>
                    <strong className="text-emerald-200">Sezgir guruhlar: </strong>
                    {aiAnalysis.sensitiveGroupsAdviceUz}
                  </div>
                  <span className="text-emerald-200/65 shrink-0">
                    {formatTashkentTime(aiAnalysis.generatedAt)}
                  </span>
                </div>
              </div>
            ) : null}
          </Eco3DSurface>

          {/* 8. INTERAKTIV ECO MAP */}
          <EcoMonitoringMap
            snapshot={snapshot}
            compareItems={compareData?.items || []}
            onSelectStation={handleSelectStationFromMap}
          />

          {/* 9. 24 SOATLIK VA 7 KUNLIK GRAFIKLAR */}
          <section className="space-y-4">
            <EcoMonitoringHourlyChart
              weatherHourly={snapshot?.weather.hourly24h || []}
              airHourly={snapshot?.airQuality.hourly24h || []}
            />
            <EcoMonitoringDailyChart daily7d={snapshot?.weather.daily7d || []} />
          </section>

          {/* 10. HUDUDLAR TAQQOSLASH JADVALI VA GRAFIGI */}
          <Eco3DSurface variant="panel" className="rounded-2xl p-3 sm:p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>Hududlararo Taqqoslash</span>
                </div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
                  Shahar va tumanlarning havo sifati solishtirmasi
                </h2>
                <p className="text-[11px] text-emerald-100/75">
                  2 tadan 6 tagacha hududni tanlang.
                </p>
              </div>

              {compareSummary && (
                <div className="flex flex-wrap gap-1.5 text-[10.5px]">
                  <span className="px-2 py-1 rounded-lg bg-emerald-500/18 border border-emerald-400/40 text-emerald-200 font-bold">
                    Eng toza: {compareSummary.cleanest.name} ({Math.round(compareSummary.cleanest.europeanAqi as number)})
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-orange-500/18 border border-orange-400/40 text-orange-200 font-bold">
                    Yuqori: {compareSummary.highest.name} ({Math.round(compareSummary.highest.europeanAqi as number)})
                  </span>
                </div>
              )}
            </div>

            {/* Region Multi-Selector Chips */}
            <div className="flex flex-wrap gap-1.5">
              {MONITORING_LOCATIONS.map(loc => {
                const selected = compareIds.includes(loc.id);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => toggleCompareRegion(loc.id)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-[#00F5A0] border-[#00F5A0] text-[#03150D]'
                        : 'eco-glass-subtle text-emerald-100/80 hover:border-[#00F5A0]/45'
                    }`}
                  >
                    {loc.name}
                  </button>
                );
              })}
            </div>

            {loadingCompare && !compareData ? (
              <div className="h-36 rounded-xl eco-skeleton" />
            ) : compareError ? (
              <div className="rounded-xl bg-rose-950/60 border border-rose-400/40 p-2.5 text-xs text-rose-100">
                {compareError}
              </div>
            ) : (
              <>
                <EcoMonitoringComparisonVisual items={compareData?.items || []} />

                {/* Responsive Comparison Table */}
                <div className="overflow-x-auto rounded-xl eco-well">
                  <table className="w-full text-left text-[11px] min-w-[620px]">
                    <thead>
                      <tr className="border-b border-emerald-400/20 text-[10px] uppercase tracking-wider text-emerald-200/80">
                        <th className="py-2 px-3 font-bold">Hudud</th>
                        <th className="py-2 px-2.5 font-bold">EU AQI</th>
                        <th className="py-2 px-2.5 font-bold">US AQI</th>
                        <th className="py-2 px-2.5 font-bold">PM2.5</th>
                        <th className="py-2 px-2.5 font-bold">PM10</th>
                        <th className="py-2 px-2.5 font-bold">Harorat</th>
                        <th className="py-2 px-2.5 font-bold">Namlik</th>
                        <th className="py-2 px-2.5 font-bold">Shamol</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-400/12">
                      {(compareData?.items || []).map(item => {
                        const meta = classifyEuropeanAqi(item.europeanAqi);
                        return (
                          <tr
                            key={item.id}
                            onClick={() => handleManualRegionSelect(item.id)}
                            className="hover:bg-emerald-500/10 transition-colors cursor-pointer"
                          >
                            <td className="py-2 px-3">
                              <div className="font-bold text-white">{item.name}</div>
                              <div className="text-[10px] text-emerald-200/70">{item.region}</div>
                            </td>
                            <td className="py-2 px-2.5 font-mono tabular-nums">
                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10.5px] font-bold ${meta.badgeClass}`}
                              >
                                {formatNullableMetric(item.europeanAqi, '', 0)}
                                <span className="opacity-80">({meta.shortLabelUz})</span>
                              </span>
                            </td>
                            <td className="py-2 px-2.5 font-mono font-bold text-white tabular-nums">
                              {formatNullableMetric(item.usAqi, '', 0)}
                            </td>
                            <td className="py-2 px-2.5 font-mono text-emerald-100 tabular-nums">
                              {formatNullableMetric(item.pm25, 'µg/m³')}
                            </td>
                            <td className="py-2 px-2.5 font-mono text-emerald-100 tabular-nums">
                              {formatNullableMetric(item.pm10, 'µg/m³')}
                            </td>
                            <td className="py-2 px-2.5 font-mono font-bold text-amber-200 tabular-nums">
                              {formatNullableMetric(item.temperature, '°C')}
                            </td>
                            <td className="py-2 px-2.5 font-mono text-sky-200 tabular-nums">
                              {formatNullableMetric(item.humidity, '%', 0)}
                            </td>
                            <td className="py-2 px-2.5 font-mono text-emerald-100 tabular-nums">
                              {formatNullableMetric(item.windSpeed, 'km/s')}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Eco3DSurface>
        </>
      )}
    </div>
  );
};

export default EcoMonitoringPage;
