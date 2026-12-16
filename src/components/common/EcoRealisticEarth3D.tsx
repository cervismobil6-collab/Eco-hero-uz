import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type * as CesiumNS from 'cesium';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Globe,
  Loader2,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  School as SchoolIcon,
  Trees,
  X,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import {
  MONITORING_LOCATIONS,
  matchMonitoringLocationByProfile,
} from '../../data/monitoringLocations';
import {
  classifyEuropeanAqi,
  fetchMonitoringComparison,
  fetchMonitoringSnapshot,
  formatNullableMetric,
  formatTashkentTime,
  readOfflineCompare,
  readOfflineSnapshot,
} from '../../services/monitoringService';
import {
  EcoReport,
  MonitoringCompareRegionItem,
  MonitoringSnapshotResponse,
  School,
} from '../../types/eco';
import { loadCesiumRuntime } from '../../utils/cesiumLoader';
import { ECO_PHOTOS } from '../../utils/ecoPhotos';
import { useDeviceProfile } from '../../utils/devicePerformance';

export interface EcoRealisticEarth3DProps {
  className?: string;
}

type EarthFocusPreset = 'earth' | 'uzbekistan' | 'andijan' | 'custom';
type DataFreshness = 'live' | 'delayed' | 'demo';

type SelectedGlobeEntity =
  | {
      kind: 'monitoring';
      id: string;
      name: string;
      region: string;
      lat: number;
      lng: number;
      freshness: DataFreshness;
      item: MonitoringCompareRegionItem | null;
      snapshot?: MonitoringSnapshotResponse | null;
    }
  | {
      kind: 'school';
      id: string;
      school: School;
      freshness: DataFreshness;
    }
  | {
      kind: 'report';
      id: string;
      report: EcoReport;
      freshness: DataFreshness;
    };

const EARTH_HUB_IDS = [
  'andijon_sh',
  'toshkent_sh',
  'asaka_tum',
  'fargona_sh',
  'samarqand_sh',
  'nukus_sh',
];

const FRESHNESS_BADGE: Record<
  DataFreshness,
  { label: string; badgeClass: string; dotClass: string }
> = {
  live: {
    label: 'Jonli · Model',
    badgeClass: 'bg-[#102618]/80 backdrop-blur-md text-[#6EE7B7] border-[#6EE7B7]/40',
    dotClass: 'bg-[#6EE7B7]',
  },
  delayed: {
    label: 'Kesh · Kechikkan',
    badgeClass: 'bg-[#362015]/82 backdrop-blur-md text-[#FFD166] border-[#E06A59]/45',
    dotClass: 'bg-[#E06A59]',
  },
  demo: {
    label: 'Namoyish',
    badgeClass: 'bg-black/68 backdrop-blur-md text-white border-white/25',
    dotClass: 'bg-[#FFD166]',
  },
};

function getReportHex(category: EcoReport['category']): string {
  switch (category) {
    case 'waste':
      return '#f43f5e';
    case 'water':
      return '#0ea5e9';
    case 'deforestation':
      return '#16a34a';
    case 'greening_needed':
      return '#10b981';
    case 'air':
      return '#94a3b8';
    case 'electrical_hazard':
      return '#f59e0b';
    case 'chemical_hazard':
      return '#a855f7';
    default:
      return '#fb7185';
  }
}

function getReportCategoryUz(category: EcoReport['category']): string {
  switch (category) {
    case 'waste':
      return 'Chiqindi muammosi';
    case 'water':
      return 'Suv resursi';
    case 'deforestation':
      return 'Daraxt kesilishi';
    case 'greening_needed':
      return 'Ko‘kalamzorlashtirish';
    case 'air':
      return 'Havo ifloslanishi';
    case 'electrical_hazard':
      return 'Elektr xavfi';
    case 'chemical_hazard':
      return 'Kimyoviy holat';
    default:
      return 'Ekologik holat';
  }
}

function createPinDataUri(hexColor: string, ringColor = '#ffffff', size = 28): string {
  const r = Math.round(size / 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${r}" cy="${r}" r="${r - 2}" fill="${hexColor}" fill-opacity="0.92" stroke="${ringColor}" stroke-width="2.2"/>
    <circle cx="${r}" cy="${r}" r="${Math.max(3, Math.round(size * 0.16))}" fill="#ffffff" fill-opacity="0.92"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const EcoRealisticEarth3D: React.FC<EcoRealisticEarth3DProps> = ({
  className = '',
}) => {
  const { user, schools, reports, isOnline, setActiveTab, triggerHaptic } = useEco();

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const cesiumContainerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<CesiumNS.Viewer | null>(null);
  const cesiumRef = useRef<typeof CesiumNS | null>(null);
  const monitoringDsRef = useRef<CesiumNS.CustomDataSource | null>(null);
  const schoolsDsRef = useRef<CesiumNS.CustomDataSource | null>(null);
  const reportsDsRef = useRef<CesiumNS.CustomDataSource | null>(null);

  const { perfTier, isLowPerf } = useDeviceProfile();
  const [force3DMode, setForce3DMode] = useState(false);
  const shouldLoadCesium3D = !isLowPerf || force3DMode;

  const [loadingEngine, setLoadingEngine] = useState(shouldLoadCesium3D);
  const [viewerReady, setViewerReady] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [activePreset, setActivePreset] = useState<EarthFocusPreset>('earth');
  const [autoRotate, setAutoRotate] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const [showMonitoringLayer, setShowMonitoringLayer] = useState(true);
  const [showSchoolsLayer, setShowSchoolsLayer] = useState(true);
  const [showReportsLayer, setShowReportsLayer] = useState(true);

  const [compareItems, setCompareItems] = useState<MonitoringCompareRegionItem[]>(() => {
    const cached = readOfflineCompare();
    return cached?.items || [];
  });
  const [dataFreshness, setDataFreshness] = useState<DataFreshness>(() =>
    readOfflineCompare()?.items?.length ? 'delayed' : 'demo'
  );
  const [activeDetailSnapshot, setActiveDetailSnapshot] =
    useState<MonitoringSnapshotResponse | null>(() => readOfflineSnapshot());
  const [loadingDetailSnapshot, setLoadingDetailSnapshot] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<SelectedGlobeEntity | null>(null);

  const userProfileHub = useMemo(
    () => matchMonitoringLocationByProfile(user.region, user.district),
    [user.region, user.district]
  );

  const hubIdsToFetch = useMemo(() => {
    return Array.from(new Set([userProfileHub.id, ...EARTH_HUB_IDS])).slice(0, 6);
  }, [userProfileHub.id]);

  // Fetch genuine Open-Meteo regional comparison + Andijan snapshot
  useEffect(() => {
    let cancelled = false;

    const loadEcoTelemetry = async () => {
      if (!isOnline) {
        const offlineCompare = readOfflineCompare();
        if (!cancelled && offlineCompare?.items?.length) {
          setCompareItems(offlineCompare.items);
          setDataFreshness('delayed');
        }
        return;
      }

      try {
        const [compRes, snapRes] = await Promise.all([
          fetchMonitoringComparison(hubIdsToFetch, false),
          fetchMonitoringSnapshot({
            lat: 40.7821,
            lng: 72.3442,
            locationId: 'andijon_sh',
            locationName: 'Andijon shahri',
            region: 'Andijon viloyati',
            sourceMode: 'manual',
          }),
        ]);
        if (cancelled) return;
        if (compRes?.items?.length) {
          setCompareItems(compRes.items);
          setDataFreshness(compRes.cachedCount > 0 ? 'delayed' : 'live');
        }
        if (snapRes) {
          setActiveDetailSnapshot(snapRes);
        }
      } catch {
        if (cancelled) return;
        const offlineCompare = readOfflineCompare();
        if (offlineCompare?.items?.length) {
          setCompareItems(offlineCompare.items);
          setDataFreshness('delayed');
        } else {
          setDataFreshness('demo');
        }
      }
    };

    loadEcoTelemetry();
    return () => {
      cancelled = true;
    };
  }, [hubIdsToFetch, isOnline]);

  // Lookup maps for click drillPick
  const monitoringByIdRef = useRef<Map<string, { loc: (typeof MONITORING_LOCATIONS)[number]; item: MonitoringCompareRegionItem | null }>>(
    new Map()
  );
  const schoolsByIdRef = useRef<Map<string, School>>(new Map());
  const reportsByIdRef = useRef<Map<string, EcoReport>>(new Map());
  const compareMap = useMemo(() => {
    const map = new Map<string, MonitoringCompareRegionItem>();
    for (const item of compareItems) {
      map.set(item.id, item);
    }
    return map;
  }, [compareItems]);

  // Visibility observer so off-screen globe stops rendering/spinning on mobile
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        setIsVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Load detailed snapshot when a monitoring station is selected
  const selectMonitoringHub = useCallback(
    async (
      id: string,
      name: string,
      region: string,
      lat: number,
      lng: number,
      item: MonitoringCompareRegionItem | null
    ) => {
      setSelectedEntity({
        kind: 'monitoring',
        id,
        name,
        region,
        lat,
        lng,
        freshness: item ? dataFreshness : 'demo',
        item,
        snapshot:
          activeDetailSnapshot && activeDetailSnapshot.location.name === name
            ? activeDetailSnapshot
            : null,
      });

      if (!isOnline) return;
      setLoadingDetailSnapshot(true);
      try {
        const snap = await fetchMonitoringSnapshot({
          lat,
          lng,
          locationId: id,
          locationName: name,
          region,
          sourceMode: 'manual',
        });
        setActiveDetailSnapshot(snap);
        setSelectedEntity(prev =>
          prev && prev.kind === 'monitoring' && prev.id === id
            ? {
                ...prev,
                freshness: snap.cached ? 'delayed' : 'live',
                snapshot: snap,
              }
            : prev
        );
      } catch {
        // Keep existing comparison metrics on error
      } finally {
        setLoadingDetailSnapshot(false);
      }
    },
    [activeDetailSnapshot, dataFreshness, isOnline]
  );

  // Initialize lazy-loaded CesiumJS realistic Earth viewer (skipped automatically on weak devices unless requested)
  useEffect(() => {
    if (!shouldLoadCesium3D) {
      setLoadingEngine(false);
      return;
    }

    let cancelled = false;
    let handler: CesiumNS.ScreenSpaceEventHandler | null = null;
    let dragTimeout: number | null = null;

    (async () => {
      try {
        setLoadingEngine(true);
        setWebglError(null);
        const Cesium = await loadCesiumRuntime();
        if (cancelled || !cesiumContainerRef.current) return;
        cesiumRef.current = Cesium;

        Cesium.Ion.defaultAccessToken = '';
        const isMobile = window.innerWidth < 768;

        const viewer = new Cesium.Viewer(cesiumContainerRef.current, {
          baseLayer: false,
          animation: false,
          timeline: false,
          baseLayerPicker: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          fullscreenButton: false,
          selectionIndicator: false,
          infoBox: false,
          shouldAnimate: false,
          requestRenderMode: true,
          maximumRenderTimeChange: Infinity,
          shadows: false,
          msaaSamples: perfTier === 'high' && !isMobile ? 2 : 1,
          terrainProvider: new Cesium.EllipsoidTerrainProvider(),
        });

        // Adaptive DPR & tile error budget per hardware tier
        const maxDpr = perfTier === 'low' ? 1.0 : perfTier === 'balanced' ? 1.15 : isMobile ? 1.35 : 1.75;
        viewer.resolutionScale = Math.min(window.devicePixelRatio || 1, maxDpr);
        viewer.scene.globe.maximumScreenSpaceError = perfTier === 'balanced' ? 2.4 : isMobile ? 2.1 : 1.4;
        viewer.scene.globe.enableLighting = true;
        viewer.scene.globe.depthTestAgainstTerrain = false;
        viewer.scene.globe.showGroundAtmosphere = true;
        viewer.scene.fog.enabled = true;
        viewer.scene.fog.density = 0.00008;
        viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#020806');

        // Realistic Central Asian midday solar angle so continents & oceans are naturally sunlit
        const sunNoonCentralAsia = Cesium.JulianDate.fromIso8601('2026-06-15T07:15:00Z');
        viewer.clock.currentTime = sunNoonCentralAsia;

        if (viewer.scene.skyAtmosphere) {
          viewer.scene.skyAtmosphere.show = true;
          viewer.scene.skyAtmosphere.hueShift = 0.0;
          viewer.scene.skyAtmosphere.saturationShift = 0.05;
          viewer.scene.skyAtmosphere.brightnessShift = 0.05;
        }
        if (viewer.scene.skyBox) {
          viewer.scene.skyBox.show = true;
        }

        // Compact credit bar inside bottom corner
        const creditEl = viewer.cesiumWidget.creditContainer as HTMLElement | undefined;
        if (creditEl) {
          creditEl.style.fontSize = '9px';
          creditEl.style.opacity = '0.68';
          creditEl.style.maxWidth = '55vw';
        }

        // Constrain zoom bounds for crisp globe/city navigation
        const ctrl = viewer.scene.screenSpaceCameraController;
        ctrl.minimumZoomDistance = 2_200;
        ctrl.maximumZoomDistance = 23_000_000;
        ctrl.enableTilt = true;
        ctrl.enableLook = false;

        // Real satellite imagery (Esri World Imagery) + crisp borders/places reference
        const satProvider = new Cesium.UrlTemplateImageryProvider({
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          maximumLevel: 19,
          credit: new Cesium.Credit('Satellite © Esri', false),
        });
        const satLayer = viewer.imageryLayers.addImageryProvider(satProvider);
        satLayer.brightness = 1.04;
        satLayer.contrast = 1.07;
        satLayer.saturation = 1.08;

        const placesProvider = new Cesium.UrlTemplateImageryProvider({
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
          maximumLevel: 19,
          credit: new Cesium.Credit('Labels © Esri', false),
        });
        const placesLayer = viewer.imageryLayers.addImageryProvider(placesProvider);
        placesLayer.alpha = 0.78;

        const monitoringDs = new Cesium.CustomDataSource('earth_monitoring');
        const schoolsDs = new Cesium.CustomDataSource('earth_schools');
        const reportsDs = new Cesium.CustomDataSource('earth_reports');

        await Promise.all([
          viewer.dataSources.add(monitoringDs),
          viewer.dataSources.add(schoolsDs),
          viewer.dataSources.add(reportsDs),
        ]);

        monitoringDsRef.current = monitoringDs;
        schoolsDsRef.current = schoolsDs;
        reportsDsRef.current = reportsDs;

        // Initial natural Earth-from-space view showing Eurasia, oceans & Uzbekistan
        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(66.5, 34.5, 13_400_000),
          orientation: {
            heading: 0,
            pitch: Cesium.Math.toRadians(-90),
            roll: 0,
          },
        });

        handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

        const pauseOnInteract = () => {
          setIsDragging(true);
          if (dragTimeout) window.clearTimeout(dragTimeout);
          dragTimeout = window.setTimeout(() => setIsDragging(false), 3200);
        };

        handler.setInputAction(pauseOnInteract, Cesium.ScreenSpaceEventType.LEFT_DOWN);
        handler.setInputAction(pauseOnInteract, Cesium.ScreenSpaceEventType.PINCH_START);
        handler.setInputAction(pauseOnInteract, Cesium.ScreenSpaceEventType.WHEEL);

        handler.setInputAction((movement: { position: CesiumNS.Cartesian2 }) => {
          const picks = viewer.scene.drillPick(movement.position, 8);
          for (const picked of picks) {
            const entity = picked?.id as CesiumNS.Entity | undefined;
            if (!entity || !entity.properties) continue;
            const now = Cesium.JulianDate.now();
            const kind = entity.properties.kind?.getValue(now);
            const recId = entity.properties.recordId?.getValue(now);

            if (kind === 'monitoring' && recId) {
              const found = monitoringByIdRef.current.get(String(recId));
              if (found) {
                setAutoRotate(false);
                setActivePreset('custom');
                viewer.camera.flyTo({
                  destination: Cesium.Cartesian3.fromDegrees(
                    found.loc.lng,
                    found.loc.lat - 0.12,
                    185_000
                  ),
                  orientation: {
                    heading: 0,
                    pitch: Cesium.Math.toRadians(-68),
                    roll: 0,
                  },
                  duration: 1.0,
                });
                selectMonitoringHub(
                  found.loc.id,
                  found.loc.name,
                  found.loc.region,
                  found.loc.lat,
                  found.loc.lng,
                  found.item
                );
                return;
              }
            }

            if (kind === 'school' && recId) {
              const sc = schoolsByIdRef.current.get(String(recId));
              if (sc && typeof sc.lat === 'number' && typeof sc.lng === 'number') {
                setAutoRotate(false);
                setActivePreset('custom');
                viewer.camera.flyTo({
                  destination: Cesium.Cartesian3.fromDegrees(sc.lng, sc.lat - 0.04, 48_000),
                  orientation: {
                    heading: 0,
                    pitch: Cesium.Math.toRadians(-62),
                    roll: 0,
                  },
                  duration: 0.9,
                });
                setSelectedEntity({
                  kind: 'school',
                  id: sc.id,
                  school: sc,
                  freshness: isOnline ? 'live' : 'delayed',
                });
                return;
              }
            }

            if (kind === 'report' && recId) {
              const rep = reportsByIdRef.current.get(String(recId));
              if (rep && typeof rep.lat === 'number' && typeof rep.lng === 'number') {
                setAutoRotate(false);
                setActivePreset('custom');
                viewer.camera.flyTo({
                  destination: Cesium.Cartesian3.fromDegrees(rep.lng, rep.lat - 0.03, 36_000),
                  orientation: {
                    heading: 0,
                    pitch: Cesium.Math.toRadians(-62),
                    roll: 0,
                  },
                  duration: 0.9,
                });
                setSelectedEntity({
                  kind: 'report',
                  id: rep.id,
                  report: rep,
                  freshness: isOnline ? 'live' : 'delayed',
                });
                return;
              }
            }
          }
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        viewerRef.current = viewer;
        setViewerReady(true);
        setLoadingEngine(false);
        viewer.scene.requestRender();
      } catch (err: any) {
        if (!cancelled) {
          setWebglError(err?.message || '3D Yer sharini yuklab bo‘lmadi.');
          setLoadingEngine(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (dragTimeout) window.clearTimeout(dragTimeout);
      handler?.destroy();
      if (viewerRef.current && !viewerRef.current.isDestroyed()) {
        viewerRef.current.destroy();
      }
      viewerRef.current = null;
      setViewerReady(false);
    };
  }, [retryToken, shouldLoadCesium3D, perfTier]);

  // Smooth throttled Earth rotation (pauses when interacting, zoomed close, offscreen, or tab hidden)
  useEffect(() => {
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;
    if (!viewer || !Cesium || !viewerReady || viewer.isDestroyed()) return;
    if (!autoRotate || !isVisible || isDragging) return;
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    let lastTick = performance.now();
    const isMobile = window.innerWidth < 768;
    const minFrameMs = isMobile ? 40 : 28; // ~25fps mobile, ~35fps desktop to save battery

    const tick = (now: number) => {
      if (viewer.isDestroyed()) return;
      if (!document.hidden && now - lastTick >= minFrameMs) {
        const dtSec = Math.min(0.1, (now - lastTick) / 1000);
        lastTick = now;
        const camHeight = viewer.camera.positionCartographic?.height || 0;
        if (camHeight > 3_200_000) {
          viewer.camera.rotateRight(dtSec * 0.042);
          viewer.scene.requestRender();
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [autoRotate, isVisible, isDragging, viewerReady]);

  // Populate genuine monitoring stations, schools & environmental reports on the 3D Earth
  useEffect(() => {
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;
    const monitoringDs = monitoringDsRef.current;
    const schoolsDs = schoolsDsRef.current;
    const reportsDs = reportsDsRef.current;
    if (!viewer || !Cesium || !viewerReady || viewer.isDestroyed()) return;
    if (!monitoringDs || !schoolsDs || !reportsDs) return;

    monitoringDs.entities.removeAll();
    schoolsDs.entities.removeAll();
    reportsDs.entities.removeAll();

    monitoringByIdRef.current.clear();
    schoolsByIdRef.current.clear();
    reportsByIdRef.current.clear();

    // 1. Monitoring locations (Andijan featured + regional hubs)
    if (showMonitoringLayer) {
      const hubSet = new Set(hubIdsToFetch);
      const stationList = MONITORING_LOCATIONS.filter(
        loc => hubSet.has(loc.id) || loc.id === 'andijon_sh' || loc.id === 'toshkent_sh'
      );

      for (const loc of stationList) {
        const item = compareMap.get(loc.id) || null;
        monitoringByIdRef.current.set(loc.id, { loc, item });
        const aqiColor = item
          ? classifyEuropeanAqi(item.europeanAqi).hexColor
          : '#22c55e';
        const isAndijan = loc.id === 'andijon_sh';
        const labelShort = isAndijan
          ? item?.europeanAqi != null
            ? `Andijon · AQI ${Math.round(item.europeanAqi)}`
            : 'Andijon'
          : item?.europeanAqi != null
          ? `${loc.name.replace(/\s+(shahri|tumani)$/i, '')} · ${Math.round(item.europeanAqi)}`
          : loc.name.replace(/\s+(shahri|tumani)$/i, '');

        monitoringDs.entities.add({
          id: `mon_${loc.id}`,
          position: Cesium.Cartesian3.fromDegrees(loc.lng, loc.lat, 120),
          billboard: {
            image: createPinDataUri(
              aqiColor,
              isAndijan ? '#fef08a' : '#ecfdf5',
              isAndijan ? 32 : 24
            ),
            width: isAndijan ? 26 : 20,
            height: isAndijan ? 26 : 20,
            verticalOrigin: Cesium.VerticalOrigin.CENTER,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          label: {
            text: labelShort,
            font: isAndijan
              ? '700 12px "Plus Jakarta Sans", sans-serif'
              : '600 10.5px "Plus Jakarta Sans", sans-serif',
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.fromCssColorString('#0E1411'),
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, -18),
            showBackground: true,
            backgroundColor: Cesium.Color.fromCssColorString(
              isAndijan ? 'rgba(14, 20, 17, 0.88)' : 'rgba(14, 20, 17, 0.78)'
            ),
            backgroundPadding: new Cesium.Cartesian2(6, 3),
            distanceDisplayCondition: isAndijan
              ? undefined
              : new Cesium.DistanceDisplayCondition(0, 7_500_000),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          properties: {
            kind: 'monitoring',
            recordId: loc.id,
          },
        });
      }
    }

    // 2. EcoHero Schools
    if (showSchoolsLayer) {
      const geoSchools = schools
        .filter(s => typeof s.lat === 'number' && typeof s.lng === 'number')
        .slice(0, 35);
      for (const sc of geoSchools) {
        schoolsByIdRef.current.set(sc.id, sc);
        schoolsDs.entities.add({
          id: `sch_${sc.id}`,
          position: Cesium.Cartesian3.fromDegrees(sc.lng!, sc.lat!, 80),
          billboard: {
            image: createPinDataUri('#3F7950', '#F8FAF8', 22),
            width: 17,
            height: 17,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          label: {
            text: sc.name,
            font: '600 10px "Plus Jakarta Sans", sans-serif',
            fillColor: Cesium.Color.fromCssColorString('#F8FAF8'),
            outlineColor: Cesium.Color.fromCssColorString('#0E1411'),
            outlineWidth: 2.5,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, -15),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1_200_000),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          properties: {
            kind: 'school',
            recordId: sc.id,
          },
        });
      }
    }

    // 3. Ecological Reports
    if (showReportsLayer) {
      const geoReports = reports
        .filter(r => typeof r.lat === 'number' && typeof r.lng === 'number')
        .slice(0, 30);
      for (const rep of geoReports) {
        reportsByIdRef.current.set(rep.id, rep);
        reportsDs.entities.add({
          id: `rep_${rep.id}`,
          position: Cesium.Cartesian3.fromDegrees(rep.lng!, rep.lat!, 80),
          billboard: {
            image: createPinDataUri(getReportHex(rep.category), '#ffffff', 20),
            width: 15,
            height: 15,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          properties: {
            kind: 'report',
            recordId: rep.id,
          },
        });
      }
    }

    viewer.scene.requestRender();
  }, [
    viewerReady,
    showMonitoringLayer,
    showSchoolsLayer,
    showReportsLayer,
    hubIdsToFetch,
    compareMap,
    schools,
    reports,
  ]);

  const handleFlyToPreset = (preset: EarthFocusPreset) => {
    triggerHaptic('light');
    setActivePreset(preset);
    const viewer = viewerRef.current;
    const Cesium = cesiumRef.current;
    if (!viewer || !Cesium || viewer.isDestroyed()) return;

    if (preset === 'earth') {
      setAutoRotate(true);
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(66.5, 34.5, 13_400_000),
        orientation: { heading: 0, pitch: Cesium.Math.toRadians(-90), roll: 0 },
        duration: 1.25,
      });
      return;
    }

    if (preset === 'uzbekistan') {
      setAutoRotate(false);
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(64.6, 41.3, 2_250_000),
        orientation: { heading: 0, pitch: Cesium.Math.toRadians(-82), roll: 0 },
        duration: 1.15,
      });
      return;
    }

    if (preset === 'andijan') {
      setAutoRotate(false);
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(72.3442, 40.71, 115_000),
        orientation: { heading: 0, pitch: Cesium.Math.toRadians(-58), roll: 0 },
        duration: 1.25,
      });
      const andijonLoc = MONITORING_LOCATIONS.find(l => l.id === 'andijon_sh');
      if (andijonLoc) {
        selectMonitoringHub(
          andijonLoc.id,
          andijonLoc.name,
          andijonLoc.region,
          andijonLoc.lat,
          andijonLoc.lng,
          compareMap.get('andijon_sh') || null
        );
      }
    }
  };

  const handleZoomStep = (direction: 'in' | 'out') => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    triggerHaptic('light');
    setAutoRotate(false);
    const currentH = viewer.camera.positionCartographic?.height || 8_000_000;
    if (direction === 'in') {
      const step = Math.max(1500, currentH * 0.42);
      if (currentH - step >= 2200) {
        viewer.camera.zoomIn(step);
      }
    } else {
      const step = Math.min(9_000_000, currentH * 0.65);
      if (currentH + step <= 23_000_000) {
        viewer.camera.zoomOut(step);
      }
    }
    viewer.scene.requestRender();
  };

  const andijanSummary = compareMap.get('andijon_sh') || null;
  const activeFreshnessMeta = FRESHNESS_BADGE[dataFreshness];

  return (
    <div ref={wrapperRef} className={`flex flex-col gap-2 ${className}`}>
      {/* Interactive 3D Satellite Earth Stage (Responsive Height & Low-End Friendly) */}
      <div className="relative w-full h-[245px] sm:h-[310px] lg:h-[340px] min-[1920px]:h-[420px] min-[2560px]:h-[480px] rounded-2xl overflow-hidden border-[1.5px] border-[#6D442B]/45 bg-[#0A0D0B] shadow-[0_14px_30px_-10px_rgba(28,25,23,0.42)]">
        {/* Top Overlay Bar: Camera Focus Presets & Spin/Zoom Controls */}
        <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-xl bg-[#1E1916]/90 backdrop-blur-md border border-[#8B5A3C]/45 p-1 shadow-md">
            <button
              type="button"
              onClick={() => handleFlyToPreset('earth')}
              className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                activePreset === 'earth'
                  ? 'bg-[#2D6A42] text-white shadow-sm'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              Yer
            </button>
            <button
              type="button"
              onClick={() => handleFlyToPreset('uzbekistan')}
              className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                activePreset === 'uzbekistan'
                  ? 'bg-[#B84233] text-white shadow-sm'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              O‘zbekiston
            </button>
            <button
              type="button"
              onClick={() => handleFlyToPreset('andijan')}
              className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                activePreset === 'andijan'
                  ? 'bg-[#6D442B] text-white shadow-sm'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              Andijon
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setAutoRotate(prev => !prev);
              }}
              aria-label={autoRotate ? 'Aylanishni to‘xtatish' : 'Aylanishni yoqish'}
              title={autoRotate ? 'Aylanishni to‘xtatish' : 'Aylanishni yoqish'}
              className="w-8 h-8 rounded-lg bg-black/55 backdrop-blur-md border border-white/22 text-white hover:bg-[#6D442B]/80 flex items-center justify-center cursor-pointer shadow-md transition-colors"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => handleZoomStep('in')}
              aria-label="Yaqinlashtirish"
              className="w-8 h-8 rounded-lg bg-black/55 backdrop-blur-md border border-white/22 text-white hover:bg-white/15 flex items-center justify-center cursor-pointer shadow-md transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoomStep('out')}
              aria-label="Uzoqlashtirish"
              className="w-8 h-8 rounded-lg bg-black/55 backdrop-blur-md border border-white/22 text-white hover:bg-white/15 flex items-center justify-center cursor-pointer shadow-md transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom-Left Compact Data Source & Layer Toggles */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setShowMonitoringLayer(v => !v)}
              className={`min-h-[26px] px-2.5 py-0.5 rounded-lg text-[10px] font-bold border backdrop-blur-md transition-colors cursor-pointer shadow-sm ${
                showMonitoringLayer
                  ? 'bg-[#1D6FA5]/85 border-[#38BDF8] text-white'
                  : 'bg-black/55 border-white/20 text-white/75'
              }`}
            >
              Havo
            </button>
            <button
              type="button"
              onClick={() => setShowSchoolsLayer(v => !v)}
              className={`min-h-[26px] px-2.5 py-0.5 rounded-lg text-[10px] font-bold border backdrop-blur-md transition-colors cursor-pointer shadow-sm ${
                showSchoolsLayer
                  ? 'bg-[#2D6A42]/88 border-[#6EE7B7] text-white'
                  : 'bg-black/55 border-white/20 text-white/75'
              }`}
            >
              Maktablar
            </button>
            <button
              type="button"
              onClick={() => setShowReportsLayer(v => !v)}
              className={`min-h-[26px] px-2.5 py-0.5 rounded-lg text-[10px] font-bold border backdrop-blur-md transition-colors cursor-pointer shadow-sm ${
                showReportsLayer
                  ? 'bg-[#B84233]/88 border-[#E06A59] text-white'
                  : 'bg-black/55 border-white/20 text-white/75'
              }`}
            >
              Holatlar
            </button>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[10px] font-bold border backdrop-blur-md shadow-sm ${activeFreshnessMeta.badgeClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeFreshnessMeta.dotClass}`} />
            <span>{activeFreshnessMeta.label}</span>
          </span>
        </div>

        {/* CesiumJS Mount or Low-End Interactive Satellite 2D Stage */}
        {!shouldLoadCesium3D ? (
          <div className="relative w-full h-full flex flex-col justify-between p-3.5 sm:p-4 bg-[#0B120E]">
            <img
              src={ECO_PHOTOS.satelliteEarth || ECO_PHOTOS.regionalMap}
              alt="Yer sayyorasi sun’iy yo‘ldosh ko‘rinishi"
              className="absolute inset-0 w-full h-full object-cover opacity-70"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0F0C]/90 via-[#0A0F0C]/35 to-[#0A0F0C]/65" />
            <div className="relative z-10 mt-10 flex flex-wrap gap-1.5">
              {MONITORING_LOCATIONS.filter(l => hubIdsToFetch.includes(l.id))
                .slice(0, 4)
                .map(loc => {
                  const item = compareMap.get(loc.id) || null;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() =>
                        selectMonitoringHub(loc.id, loc.name, loc.region, loc.lat, loc.lng, item)
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-black/70 border border-white/20 text-[11px] font-bold text-white hover:border-[#6EE7B7] cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#6EE7B7]" />
                      <span>{loc.name.replace(/\s+(shahri|tumani)$/i, '')}</span>
                      {item?.europeanAqi != null && (
                        <span className="font-mono text-[#38BDF8]">
                          AQI {Math.round(item.europeanAqi)}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
            <div className="relative z-10 mb-8 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setForce3DMode(true)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl eco-btn-cream text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>3D Yerni ochish</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('monitoring')}
                className="min-h-[36px] px-3 py-1.5 rounded-xl eco-btn-neon text-xs cursor-pointer"
              >
                Monitoring
              </button>
            </div>
          </div>
        ) : !webglError ? (
          <div ref={cesiumContainerRef} className="w-full h-full" />
        ) : (
          /* WebGL Fallback Satellite Card */
          <div className="relative w-full h-full flex flex-col justify-between p-4 bg-[#0D1310]">
            <img
              src={ECO_PHOTOS.regionalMap}
              alt="O‘zbekiston sun’iy yo‘ldosh ko‘rinishi"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="pointer-events-none absolute inset-0 bg-[#0D1310]/60 backdrop-blur-[2px]" />
            <div className="relative z-10 mt-9 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#38BDF8]">
                <Globe className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>2D Sun’iy yo‘ldosh zaxira ko‘rinishi</span>
              </div>
              <p className="text-xs text-white max-w-sm font-medium">
                {webglError} Quyidagi tezkor ko‘rsatkichlar va to‘liq xarita rejimidan foydalanishingiz mumkin.
              </p>
              {andijanSummary && (
                <div className="inline-flex flex-wrap items-center gap-2 rounded-xl bg-black/55 backdrop-blur-md border border-white/18 px-3 py-1.5 text-[11px] text-white">
                  <span className="font-bold">Andijon:</span>
                  <span>EU AQI {formatNullableMetric(andijanSummary.europeanAqi, '', 0)}</span>
                  <span>·</span>
                  <span>PM2.5 {formatNullableMetric(andijanSummary.pm25, 'µg/m³')}</span>
                  <span>·</span>
                  <span>{formatNullableMetric(andijanSummary.temperature, '°C')}</span>
                </div>
              )}
            </div>
            <div className="relative z-10 mb-7 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRetryToken(k => k + 1)}
                className="min-h-[34px] px-3 py-1.5 rounded-lg eco-btn-cream text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#6EE7B7]" />
                <span>3D qayta yuklash</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('map')}
                className="min-h-[34px] px-3 py-1.5 rounded-lg eco-btn-neon text-xs cursor-pointer"
              >
                2D Xarita
              </button>
            </div>
          </div>
        )}

        {/* Loading Overlay */}
        {loadingEngine && shouldLoadCesium3D && !webglError && (
          <div className="absolute inset-0 z-10 bg-[#0D1310]/78 backdrop-blur-md flex flex-col items-center justify-center gap-2 text-xs text-white">
            <Loader2 className="w-6 h-6 text-[#38BDF8] animate-spin" />
            <span className="font-semibold">3D Yer sayyorasi yuklanmoqda...</span>
          </div>
        )}
      </div>

      {/* Selected Entity Popup / Quick Telemetry Strip */}
      {selectedEntity ? (
        <div className="eco-well rounded-xl p-2.5 sm:p-3 space-y-2 text-xs text-white">
          {selectedEntity.kind === 'monitoring' && (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-white truncate">{selectedEntity.name}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold border ${
                        FRESHNESS_BADGE[selectedEntity.freshness].badgeClass
                      }`}
                    >
                      {FRESHNESS_BADGE[selectedEntity.freshness].label}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[#CBD5CE] truncate">
                    {selectedEntity.region}
                    {selectedEntity.snapshot?.fetchedAt
                      ? ` · ${formatTashkentTime(selectedEntity.snapshot.fetchedAt)}`
                      : ''}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Yopish"
                  onClick={() => setSelectedEntity(null)}
                  className="p-1 rounded-lg text-[#CBD5CE] hover:text-white cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {loadingDetailSnapshot && !selectedEntity.snapshot && (
                <div className="text-[10.5px] text-[#38BDF8] flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Gazlar va havo tafsilotlari yuklanmoqda...</span>
                </div>
              )}

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 tabular-nums">
                <div className="rounded-lg bg-black/40 border border-white/14 px-2 py-1">
                  <div className="text-[9.5px] text-[#CBD5CE]">EU AQI</div>
                  <div className="font-mono font-bold text-[#38BDF8] text-[11px]">
                    {formatNullableMetric(
                      selectedEntity.snapshot?.airQuality.current.europeanAqi ??
                        selectedEntity.item?.europeanAqi,
                      '',
                      0
                    )}
                  </div>
                </div>
                <div className="rounded-lg bg-black/40 border border-white/14 px-2 py-1">
                  <div className="text-[9.5px] text-[#CBD5CE]">PM2.5</div>
                  <div className="font-mono font-bold text-[#6EE7B7] text-[11px]">
                    {formatNullableMetric(
                      selectedEntity.snapshot?.airQuality.current.pm25 ??
                        selectedEntity.item?.pm25,
                      'µg'
                    )}
                  </div>
                </div>
                <div className="rounded-lg bg-black/40 border border-white/14 px-2 py-1">
                  <div className="text-[9.5px] text-[#CBD5CE]">PM10</div>
                  <div className="font-mono font-bold text-white text-[11px]">
                    {formatNullableMetric(
                      selectedEntity.snapshot?.airQuality.current.pm10 ??
                        selectedEntity.item?.pm10,
                      'µg'
                    )}
                  </div>
                </div>
                <div className="rounded-lg bg-black/40 border border-white/14 px-2 py-1">
                  <div className="text-[9.5px] text-[#CBD5CE]">NO₂</div>
                  <div className="font-mono font-bold text-[#FCA5A5] text-[11px]">
                    {selectedEntity.snapshot
                      ? formatNullableMetric(
                          selectedEntity.snapshot.airQuality.current.nitrogenDioxide,
                          'µg'
                        )
                      : '—'}
                  </div>
                </div>
                <div className="rounded-lg bg-black/40 border border-white/14 px-2 py-1">
                  <div className="text-[9.5px] text-[#CBD5CE]">O₃</div>
                  <div className="font-mono font-bold text-[#7DD3FC] text-[11px]">
                    {selectedEntity.snapshot
                      ? formatNullableMetric(
                          selectedEntity.snapshot.airQuality.current.ozone,
                          'µg'
                        )
                      : '—'}
                  </div>
                </div>
                <div className="rounded-lg bg-[#6D442B]/55 border border-[#FFD166]/30 px-2 py-1">
                  <div className="text-[9.5px] text-[#EFE5DA]">Harorat</div>
                  <div className="font-mono font-bold text-[#FFD166] text-[11px]">
                    {formatNullableMetric(
                      selectedEntity.snapshot?.weather.current.temperature ??
                        selectedEntity.item?.temperature,
                      '°C'
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[10px] text-[#CBD5CE]">
                  Manba: Open-Meteo atmosfera modeli
                </span>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveTab('monitoring');
                  }}
                  className="text-[11px] font-bold text-[#38BDF8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>To‘liq monitoring</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </>
          )}

          {selectedEntity.kind === 'school' && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <SchoolIcon className="w-4 h-4 text-[#6EE7B7] shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">
                    {selectedEntity.school.name}
                  </div>
                  <div className="text-[10.5px] text-[#CBD5CE] truncate">
                    {selectedEntity.school.district}, {selectedEntity.school.region} ·{' '}
                    {selectedEntity.school.treesPlanted} daraxt · {selectedEntity.school.totalCoins} EC
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('map')}
                  className="px-2.5 py-1 rounded-lg bg-[#2D6A42]/45 border border-[#6EE7B7]/40 text-[10.5px] font-bold text-[#6EE7B7] cursor-pointer"
                >
                  Xarita
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedEntity(null)}
                  className="p-1 text-[#CBD5CE] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {selectedEntity.kind === 'report' && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-[#FFD166] shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">
                    {getReportCategoryUz(selectedEntity.report.category)}
                  </div>
                  <div className="text-[10.5px] text-[#CBD5CE] truncate">
                    {selectedEntity.report.region || 'O‘zbekiston'} ·{' '}
                    {selectedEntity.report.status === 'resolved' ? 'Hal qilingan' : 'Faol holat'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('map')}
                  className="px-2.5 py-1 rounded-lg bg-[#B84233]/45 border border-[#FCA5A5]/40 text-[10.5px] font-bold text-[#FCA5A5] cursor-pointer"
                >
                  Xarita
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedEntity(null)}
                  className="p-1 text-[#CBD5CE] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Compact Live Earth Summary Line when no popup open */
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-2.5 py-1.5 rounded-xl bg-black/45 backdrop-blur-md border border-white/15 text-[11px] text-[#E6DDD3] tabular-nums">
          <button
            type="button"
            onClick={() => handleFlyToPreset('andijan')}
            className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer text-left"
          >
            <MapPin className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            <span className="font-bold text-white">Andijon:</span>
            {andijanSummary ? (
              <span className="text-[#CBD5CE]">
                EU AQI {formatNullableMetric(andijanSummary.europeanAqi, '', 0)} · PM2.5{' '}
                {formatNullableMetric(andijanSummary.pm25, 'µg/m³')} ·{' '}
                {formatNullableMetric(andijanSummary.temperature, '°C')}
              </span>
            ) : (
              <span className="text-[#CBD5CE]">{user.region || 'O‘zbekiston'} · Nuqtani bosing</span>
            )}
          </button>

          <div className="flex items-center gap-2 text-[10.5px] text-[#E6DDD3]">
            <span className="inline-flex items-center gap-1 font-semibold">
              <Trees className="w-3 h-3 text-[#6EE7B7]" />
              {schools.length} maktab
            </span>
            <span className="text-white/35">·</span>
            <span className="inline-flex items-center gap-1 font-semibold">
              <Activity className="w-3 h-3 text-[#E06A59]" />
              {reports.length} holat
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default EcoRealisticEarth3D;
