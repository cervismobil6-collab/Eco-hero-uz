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
  EcoSectionHeader,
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
    <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-12 space-y-5">
      {/* 1. ECO MONITORING HEADER */}
      <Eco3DSurface variant="vivid" className="rounded-[24px] p-4 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="hidden sm:block relative w-16 h-16 rounded-2xl overflow-hidden border border-[#00F5A0]/40 eco-photo-frame shrink-0 mt-0.5">
              <img
                src={ECO_PHOTOS.riverSensor}
                alt="Ekologik monitoring stansiyasi"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg eco-glass-subtle hover:border-[#00F5A0]/50 text-[11px] font-bold text-emerald-100 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#00F5A0]" />
                  <span>Bosh sahifa</span>
                </button>
                <EcoMetaLine items={['ECO MONITORING', 'Open-Meteo Model Tahlili']} className="text-[11px] text-[#00F5A0]" />
              </div>

              <h1 className="font-display text-xl sm:text-3xl font-black text-white tracking-tight">
                Ob-havo va Havo Sifati Markazi
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/80 max-w-2xl leading-relaxed">
                O&apos;zbekiston hududlari bo&apos;yicha joriy atmosfera holati, zararli moddalar konsentratsiyasi,
                Gemini ECO AI tahlili va hududlararo ekologik taqqoslash markazi.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRequestGpsConsent}
              disabled={gpsStatus === 'locating'}
              className="min-h-[42px] px-4 py-2 rounded-xl eco-btn-neon text-xs inline-flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {gpsStatus === 'locating' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LocateFixed className="w-4 h-4" />
              )}
              <span>GPS orqali aniqlash</span>
            </button>

            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={loadingSnapshot}
              className="min-h-[42px] px-3.5 py-2 rounded-xl eco-glass-subtle hover:border-[#00F5A0]/55 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 text-[#00F5A0] ${loadingSnapshot ? 'animate-spin' : ''}`} />
              <span>Yangilash</span>
            </button>
          </div>
        </div>

        {/* Offline Banner */}
        {(!isOnline || isOfflineFallback) && (
          <div className="rounded-xl bg-amber-500/15 border border-amber-400/45 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-100">
            <WifiOff className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Offline / Zaxira rejim: </span>
              Oxirgi keshda saqlangan hudud ma&apos;lumotlari ko&apos;rsatilmoqda
              {snapshot?.fetchedAt ? ` (${formatTashkentTime(snapshot.fetchedAt)})` : ''}.
            </div>
          </div>
        )}

        {/* Privacy-first GPS Consent Banner */}
        {showGpsBanner && (
          <div className="eco-well p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#00F5A0]/15 border border-[#00F5A0]/40 flex items-center justify-center text-[#00F5A0] shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1 text-xs">
                <div className="font-extrabold text-white">
                  Joylashuvingiz bo&apos;yicha jonli ob-havo va havo sifatini ko&apos;rishni xohlaysizmi?
                </div>
                <p className="text-emerald-100/80 leading-relaxed">
                  GPS ruxsati faqat sizning roziligingiz bilan olinadi. Aniq koordinatalaringiz serverga
                  yoki bazaga doimiy saqlanmaydi.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRequestGpsConsent}
                className="min-h-[38px] px-4 py-2 rounded-xl eco-btn-neon text-xs cursor-pointer whitespace-nowrap"
              >
                Ruxsat berish
              </button>
              <button
                type="button"
                onClick={handleDeclineGps}
                className="min-h-[38px] px-3.5 py-2 rounded-xl eco-glass-subtle text-xs font-bold text-emerald-100 hover:text-white cursor-pointer whitespace-nowrap"
              >
                Qo&apos;lda tanlayman
              </button>
            </div>
          </div>
        )}

        {/* 2. HUDUD NOMI VA GPS HOLATI */}
        <div className="eco-well p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <MapPin className="w-4 h-4 text-[#00F5A0] shrink-0" />
              <span className="font-display text-base sm:text-lg font-extrabold text-white">
                {snapshot?.location.name || selectedPreset.name}
              </span>
              <EcoMetaLine
                items={[
                  snapshot?.location.region || selectedPreset.region,
                  snapshot?.location.sourceMode === 'gps' ? 'GPS hudud' : "Qo'lda tanlangan",
                  snapshot?.cached ? '12 daq kesh' : false,
                ]}
                className="text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-emerald-100/75">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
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
              className="w-full lg:w-64 min-h-[40px] rounded-xl eco-glass-input px-3 py-2 text-xs font-bold"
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
          {/* 3 & 4. JORIY OB-HAVO VA KATTA AQI INDIKATORI */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 3. JORIY OB-HAVO KARTASI */}
            <Eco3DSurface variant="panel" className="lg:col-span-7 rounded-[24px] p-4 sm:p-5 space-y-4 flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                    <Thermometer className="w-3.5 h-3.5" />
                    <span>Joriy Ob-havo</span>
                  </div>
                  <div className="flex items-end gap-3">
                    <div className="font-mono text-4xl sm:text-5xl font-black text-white tabular-nums tracking-tight">
                      {typeof weatherCurrent?.temperature === 'number'
                        ? <AnimatedMetricNumber value={Math.round(weatherCurrent.temperature)} suffix="°C" />
                        : "Ma'lumot mavjud emas"}
                    </div>
                    <div className="pb-1 space-y-0.5">
                      <div className="text-sm font-extrabold text-emerald-100">
                        {weatherCondition.labelUz}
                      </div>
                      <div className="text-xs text-emerald-200/75 tabular-nums">
                        His qilinishi:{' '}
                        <span className="font-mono font-bold text-white">
                          {formatNullableMetric(weatherCurrent?.apparentTemperature, '°C')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start eco-well px-3.5 py-2.5">
                  <WeatherConditionIcon kind={weatherCondition.kind} className="w-9 h-9" />
                  <div className="text-[11px]">
                    <div className="font-bold text-white">Manba</div>
                    <div className="text-emerald-200/75">Open-Meteo Weather</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="eco-well p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-100/75 font-semibold">
                    <Droplets className="w-3.5 h-3.5 text-sky-300" />
                    <span>Havo namligi</span>
                  </div>
                  <div className="font-mono text-sm sm:text-base font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.humidity, '%', 0)}
                  </div>
                </div>

                <div className="eco-well p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-100/75 font-semibold">
                    <Wind className="w-3.5 h-3.5 text-[#00F5A0]" />
                    <span>Shamol tezligi</span>
                  </div>
                  <div className="font-mono text-sm sm:text-base font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.windSpeed, 'km/soat')}
                  </div>
                </div>

                <div className="eco-well p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-100/75 font-semibold">
                    <Compass className="w-3.5 h-3.5 text-amber-300" />
                    <span>Shamol yo&apos;nalishi</span>
                  </div>
                  <div className="text-xs font-bold text-white leading-snug">
                    {windDegToUzLabel(weatherCurrent?.windDirection)}
                  </div>
                </div>

                <div className="eco-well p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-100/75 font-semibold">
                    <CloudRain className="w-3.5 h-3.5 text-sky-300" />
                    <span>Yog&apos;ingarchilik ehtimoli</span>
                  </div>
                  <div className="font-mono text-sm sm:text-base font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.precipitationProbability, '%', 0)}
                  </div>
                </div>

                <div className="eco-well p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-100/75 font-semibold">
                    <Cloud className="w-3.5 h-3.5 text-slate-300" />
                    <span>Bulutlilik darajasi</span>
                  </div>
                  <div className="font-mono text-sm sm:text-base font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.cloudCover, '%', 0)}
                  </div>
                </div>

                <div className="eco-well p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-100/75 font-semibold">
                    <Sun className="w-3.5 h-3.5 text-amber-300" />
                    <span>UV indeksi</span>
                  </div>
                  <div className="font-mono text-sm sm:text-base font-extrabold text-white tabular-nums">
                    {formatNullableMetric(weatherCurrent?.uvIndex, '', 1)}
                  </div>
                </div>
              </div>
            </Eco3DSurface>

            {/* 4. KATTA AQI INDIKATORI (European AQI & US AQI alohida) */}
            <Eco3DSurface variant="panel" className="lg:col-span-5 rounded-[24px] p-4 sm:p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Havo Sifati Indeksi (AQI)</span>
                  </div>
                  <span className="text-[10.5px] font-semibold text-emerald-200/75">
                    CAMS model tahlili
                  </span>
                </div>

                {/* Primary European AQI */}
                <div className={`rounded-2xl border p-4 ${euAqiMeta.bgClass} ${euAqiMeta.borderClass}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-100/80">
                        European AQI (0–100+ shkalasi)
                      </div>
                      <div className="mt-1 flex items-baseline gap-2.5">
                        <span className="font-mono text-4xl font-black text-white tabular-nums">
                          {typeof airCurrent?.europeanAqi === 'number'
                            ? <AnimatedMetricNumber value={Math.round(airCurrent.europeanAqi)} />
                            : '—'}
                        </span>
                        <span className={`text-sm font-extrabold ${euAqiMeta.textClass}`}>
                          {euAqiMeta.labelUz}
                        </span>
                      </div>
                    </div>
                    <span
                      style={{ backgroundColor: euAqiMeta.hexColor }}
                      className="w-4 h-12 rounded-full shrink-0 shadow-lg"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs text-emerald-50/85 mt-2 leading-relaxed">
                    {euAqiMeta.descriptionUz}
                  </p>
                </div>

                {/* Separate US AQI Card (Never mixed with European AQI) */}
                <div className="eco-well p-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold text-emerald-100/80">
                      US AQI (AQSh EPA 0–500 shkalasi)
                    </div>
                    <div className="text-[10.5px] text-emerald-200/70">
                      European AQI bilan aralashtirilmaydigan alohida standart
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-lg font-black text-white tabular-nums">
                      {typeof airCurrent?.usAqi === 'number'
                        ? <AnimatedMetricNumber value={Math.round(airCurrent.usAqi)} />
                        : "Ma'lumot yo'q"}
                    </div>
                    <div className={`text-[10.5px] font-bold ${usAqiMeta.textClass}`}>
                      {usAqiMeta.shortLabelUz}
                    </div>
                  </div>
                </div>
              </div>

              {/* 6-Level Color Legend */}
              <div className="space-y-1.5 pt-1 border-t border-emerald-400/15">
                <div className="text-[10.5px] font-bold text-emerald-200/80">
                  Havo sifati darajalari shkalasi:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {AQI_SCALE_LEGEND.map(item => (
                    <div
                      key={item.level}
                      className="flex items-center gap-1.5 text-[10px] text-emerald-100/85 bg-white/5 rounded-lg px-2 py-1"
                    >
                      <span
                        style={{ backgroundColor: item.hexColor }}
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                      />
                      <span className="truncate">{item.shortLabelUz}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Eco3DSurface>
          </section>

          {/* Model Disclosure Note */}
          <div className="rounded-2xl bg-[#052317]/80 border border-emerald-400/25 px-4 py-2.5 flex items-start gap-2.5 text-[11.5px] text-emerald-100/85">
            <Info className="w-4 h-4 text-[#00F5A0] shrink-0 mt-0.5" />
            <span>
              <strong>Ma&apos;lumot manbai:</strong> Ko&apos;rsatkichlar Open-Meteo atmosfera va havo sifati
              modellaridan real vaqtda olinadi; mahalliy jismoniy ko&apos;cha datchigi o&apos;lchovi emas.
              Mavjud bo&apos;lmagan parametrlar 0 sifatida emas, &ldquo;Ma&apos;lumot mavjud emas&rdquo; deb ko&apos;rsatiladi.
            </span>
          </div>

          {/* 5 & 6. PM2.5, PM10 VA BARCHA ZARARLI MODDALAR KARTALARI */}
          <section className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                  Atmosfera Tarkibi
                </div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-white tracking-tight">
                  PM2.5, PM10 va Zararli Gazlar Monitoringi
                </h2>
              </div>
              <span className="text-[11px] text-emerald-200/75">
                JSST (WHO) xavfsiz kunlik chegaralari bilan taqqoslangan
              </span>
            </div>

            {/* Highlighted Top Row: PM2.5 & PM10 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {POLLUTANT_META_LIST.slice(0, 2).map(meta => {
                const rawVal = airCurrent ? airCurrent[meta.key] : null;
                const evalRes = evaluatePollutantStatus(rawVal, meta.safeLimit);
                return (
                  <Eco3DSurface
                    key={meta.key}
                    variant="vivid"
                    interactiveTilt
                    className="rounded-[22px] p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#00F5A0]">
                          {meta.code}
                        </span>
                        <h3 className="font-display text-base font-extrabold text-white">
                          {meta.nameUz}
                        </h3>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${evalRes.badgeClass}`}>
                        {evalRes.statusLabelUz}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <div className="font-mono text-3xl font-black text-white tabular-nums">
                        {typeof rawVal === 'number' ? rawVal.toFixed(1) : "Ma'lumot mavjud emas"}
                        {typeof rawVal === 'number' && (
                          <span className="text-xs font-semibold text-emerald-200/80 ml-1.5">
                            {meta.unit}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-100/75">
                        {meta.safeLimitLabel}
                      </div>
                    </div>

                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      {evalRes.ratioPct !== null && (
                        <div
                          style={{ width: `${evalRes.ratioPct}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${evalRes.barClass}`}
                        />
                      )}
                    </div>

                    <p className="text-xs text-emerald-100/80 leading-relaxed">{meta.explanationUz}</p>
                  </Eco3DSurface>
                );
              })}
            </div>

            {/* Remaining 4 Pollutant Cards: NO2, O3, CO, SO2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {POLLUTANT_META_LIST.slice(2).map(meta => {
                const rawVal = airCurrent ? airCurrent[meta.key] : null;
                const evalRes = evaluatePollutantStatus(rawVal, meta.safeLimit);
                return (
                  <Eco3DSurface key={meta.key} variant="panel" interactiveTilt className="rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black text-white">{meta.code}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${evalRes.badgeClass}`}>
                        {evalRes.statusLabelUz}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-200/80">{meta.nameUz}</div>
                    <div className="font-mono text-xl font-black text-white tabular-nums">
                      {typeof rawVal === 'number' ? Math.round(rawVal * 10) / 10 : "Ma'lumot mavjud emas"}
                      {typeof rawVal === 'number' && (
                        <span className="text-[11px] font-semibold text-emerald-200/75 ml-1">
                          {meta.unit}
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      {evalRes.ratioPct !== null && (
                        <div
                          style={{ width: `${evalRes.ratioPct}%` }}
                          className={`h-full rounded-full ${evalRes.barClass}`}
                        />
                      )}
                    </div>
                    <div className="text-[10.5px] font-semibold text-emerald-200/70">
                      {meta.safeLimitLabel}
                    </div>
                    <p className="text-[11px] text-emerald-100/75 leading-relaxed">
                      {meta.explanationUz}
                    </p>
                  </Eco3DSurface>
                );
              })}
            </div>
          </section>

          {/* 7. ECO AI EKOLOGIK XULOSA */}
          <Eco3DSurface variant="vivid" className="rounded-[24px] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>ECO AI — Sun&apos;iy Intellekt Tahlili</span>
                </div>
                <h2 className="font-display text-lg font-extrabold text-white tracking-tight">
                  {snapshot?.location.name || selectedPreset.name} uchun ekologik xulosa va tavsiyalar
                </h2>
              </div>

              {snapshot && (
                <button
                  type="button"
                  onClick={() => runEcoAiAnalysis(snapshot)}
                  disabled={loadingAi || !isOnline}
                  className="min-h-[38px] px-4 py-2 rounded-xl eco-glass-subtle hover:border-[#00F5A0]/55 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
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
              <div className="rounded-2xl eco-glass-subtle p-5 flex items-center gap-3 text-xs text-emerald-100">
                <Loader2 className="w-5 h-5 animate-spin text-[#00F5A0] shrink-0" />
                <span>
                  ECO AI joriy ob-havo va havo sifati ko&apos;rsatkichlarini tahlil qilmoqda...
                </span>
              </div>
            ) : aiError ? (
              <div className="rounded-2xl bg-amber-500/12 border border-amber-400/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-100">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
                {snapshot && (
                  <button
                    type="button"
                    onClick={() => runEcoAiAnalysis(snapshot)}
                    className="min-h-[34px] px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold cursor-pointer whitespace-nowrap"
                  >
                    Qayta tahlil qilish
                  </button>
                )}
              </div>
            ) : aiAnalysis ? (
              <div className="space-y-3.5">
                <div className="rounded-2xl eco-glass-subtle p-4 space-y-2">
                  <div className="text-xs font-extrabold text-[#00F5A0]">
                    {aiAnalysis.airVerdictUz}
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-50/95 leading-relaxed">
                    {aiAnalysis.summaryUz}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="rounded-2xl eco-glass-subtle p-4 space-y-2.5">
                    <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-300" />
                      <span>Ehtimoliy ta&apos;sir etuvchi omillar</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-emerald-100/85">
                      {aiAnalysis.possibleDriversUz.map((driver, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-300 mt-1.5 shrink-0" />
                          <span>{driver}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl eco-glass-subtle p-4 space-y-2.5">
                    <div className="text-xs font-extrabold text-[#00F5A0] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#00F5A0]" />
                      <span>Amaliy eko-tavsiyalar</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-emerald-100/90">
                      {aiAnalysis.recommendationsUz.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00F5A0] mt-1.5 shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-emerald-100/80">
                  <div>
                    <strong className="text-emerald-200">Sezgir guruhlar uchun: </strong>
                    {aiAnalysis.sensitiveGroupsAdviceUz}
                  </div>
                  <span className="text-emerald-200/65 shrink-0">
                    {formatTashkentTime(aiAnalysis.generatedAt)}
                  </span>
                </div>

                <div className="text-[10.5px] text-emerald-200/65 italic">
                  {aiAnalysis.disclaimerUz}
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
          <Eco3DSurface variant="panel" className="rounded-[24px] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>Hududlararo Taqqoslash</span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-white tracking-tight">
                  Shahar va tumanlarning havo sifati hamda ob-havo solishtirmasi
                </h2>
                <p className="text-xs text-emerald-100/75">
                  Taqqoslash uchun 2 tadan 6 tagacha hududni tanlang (masalan: Andijon, Asaka, Shahrixon, Toshkent).
                </p>
              </div>

              {compareSummary && (
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/18 border border-emerald-400/40 text-emerald-200 font-bold">
                    Eng toza havo: {compareSummary.cleanest.name} (EU AQI{' '}
                    {Math.round(compareSummary.cleanest.europeanAqi as number)})
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-orange-500/18 border border-orange-400/40 text-orange-200 font-bold">
                    Eng yuqori ko&apos;rsatkich: {compareSummary.highest.name} (EU AQI{' '}
                    {Math.round(compareSummary.highest.europeanAqi as number)})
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
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer transition-colors whitespace-nowrap ${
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
              <div className="h-44 rounded-2xl eco-skeleton" />
            ) : compareError ? (
              <div className="rounded-xl bg-rose-950/60 border border-rose-400/40 p-3 text-xs text-rose-100">
                {compareError}
              </div>
            ) : (
              <>
                <EcoMonitoringComparisonVisual items={compareData?.items || []} />

                {/* Responsive Comparison Table */}
                <div className="overflow-x-auto rounded-2xl border border-emerald-400/20 bg-[#03160E]/75">
                  <table className="w-full text-left text-xs min-w-[680px]">
                    <thead>
                      <tr className="border-b border-emerald-400/20 text-[11px] uppercase tracking-wider text-emerald-200/80">
                        <th className="py-3 px-3.5 font-bold">Hudud</th>
                        <th className="py-3 px-3 font-bold">EU AQI</th>
                        <th className="py-3 px-3 font-bold">US AQI</th>
                        <th className="py-3 px-3 font-bold">PM2.5</th>
                        <th className="py-3 px-3 font-bold">PM10</th>
                        <th className="py-3 px-3 font-bold">Harorat</th>
                        <th className="py-3 px-3 font-bold">Namlik</th>
                        <th className="py-3 px-3 font-bold">Shamol</th>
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
                            <td className="py-3 px-3.5">
                              <div className="font-bold text-white">{item.name}</div>
                              <div className="text-[10.5px] text-emerald-200/70">{item.region}</div>
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-bold ${meta.badgeClass}`}
                              >
                                {formatNullableMetric(item.europeanAqi, '', 0)}
                                <span className="opacity-80">({meta.shortLabelUz})</span>
                              </span>
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-white tabular-nums">
                              {formatNullableMetric(item.usAqi, '', 0)}
                            </td>
                            <td className="py-3 px-3 font-mono text-emerald-100 tabular-nums">
                              {formatNullableMetric(item.pm25, 'µg/m³')}
                            </td>
                            <td className="py-3 px-3 font-mono text-emerald-100 tabular-nums">
                              {formatNullableMetric(item.pm10, 'µg/m³')}
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-amber-200 tabular-nums">
                              {formatNullableMetric(item.temperature, '°C')}
                            </td>
                            <td className="py-3 px-3 font-mono text-sky-200 tabular-nums">
                              {formatNullableMetric(item.humidity, '%', 0)}
                            </td>
                            <td className="py-3 px-3 font-mono text-emerald-100 tabular-nums">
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
