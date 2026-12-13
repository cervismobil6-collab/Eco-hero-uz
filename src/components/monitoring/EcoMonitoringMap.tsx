import React, { useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
  Circle,
  InfoWindow,
  Map as GoogleMapView,
  Pin,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  Clock,
  Compass,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  Radio,
  Wind,
} from 'lucide-react';
import {
  classifyEuropeanAqi,
  classifyUsAqi,
  formatNullableMetric,
  formatTashkentTime,
} from '../../services/monitoringService';
import { fetchMapProviderConfig } from '../../services/mapDataService';
import { MonitoringCompareRegionItem, MonitoringSnapshotResponse } from '../../types/eco';
import { Eco3DSurface } from '../common/Eco3DPrimitives';

export interface MonitoringMapStationPoint {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  europeanAqi: number | null;
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  temperature: number | null;
  humidity: number | null;
  windSpeed: number | null;
  fetchedAt: string;
  isActiveLocation?: boolean;
  sourceMode?: 'gps' | 'manual';
  sourceLabel: string;
}

interface EcoMonitoringMapProps {
  snapshot: MonitoringSnapshotResponse | null;
  compareItems: MonitoringCompareRegionItem[];
  onSelectStation?: (station: MonitoringMapStationPoint) => void;
}

const GMP_LIBRARIES: ('marker')[] = ['marker'];

type MonitoringMapStyle = 'hybrid' | 'roadmap' | 'satellite';

interface GoogleInnerProps {
  center: { lat: number; lng: number };
  zoom: number;
  mapType: MonitoringMapStyle;
  showStations: boolean;
  showUserRadius: boolean;
  stations: MonitoringMapStationPoint[];
  snapshot: MonitoringSnapshotResponse | null;
  selectedStationId: string | null;
  onSelectPin: (id: string | null) => void;
  onSelectStation?: (station: MonitoringMapStationPoint) => void;
  onFallbackToSchematic: (reason: string) => void;
}

const CameraController: React.FC<{ center: { lat: number; lng: number }; zoom: number }> = ({
  center,
  zoom,
}) => {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    map.panTo(center);
    const currentZoom = map.getZoom();
    if (typeof currentZoom === 'number' && Math.abs(currentZoom - zoom) >= 2) {
      map.setZoom(zoom);
    }
  }, [map, center.lat, center.lng, zoom]);
  return null;
};

const GoogleMonitoringMapInner: React.FC<GoogleInnerProps> = ({
  center,
  zoom,
  mapType,
  showStations,
  showUserRadius,
  stations,
  snapshot,
  selectedStationId,
  onSelectPin,
  onSelectStation,
  onFallbackToSchematic,
}) => {
  const status = useApiLoadingStatus();

  useEffect(() => {
    const win = window as any;
    const prevAuthFailure = win.gm_authFailure;
    win.gm_authFailure = () => {
      onFallbackToSchematic("Google Maps autentifikatsiya yoki kvota cheklovi sababli zaxira xarita yoqildi.");
      if (typeof prevAuthFailure === 'function') {
        try {
          prevAuthFailure();
        } catch {
          // ignore
        }
      }
    };
    return () => {
      win.gm_authFailure = prevAuthFailure;
    };
  }, [onFallbackToSchematic]);

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE || status === APILoadingStatus.FAILED) {
      onFallbackToSchematic("Google Maps yuklanmadi — interaktiv hududiy xarita ko'rsatilmoqda.");
    }
  }, [status, onFallbackToSchematic]);

  const selectedStation = useMemo(
    () => stations.find(s => s.id === selectedStationId) || null,
    [stations, selectedStationId]
  );

  return (
    <div className="relative w-full h-[360px] sm:h-[420px] rounded-2xl overflow-hidden border border-emerald-400/25 bg-[#04140D]">
      <GoogleMapView
        defaultCenter={center}
        defaultZoom={zoom}
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        mapTypeId={mapType}
        gestureHandling="greedy"
        disableDefaultUI={false}
        streetViewControl={false}
        fullscreenControl={true}
        mapTypeControl={false}
        style={{ width: '100%', height: '100%' }}
      >
        <CameraController center={center} zoom={zoom} />

        {/* Active monitoring area highlight */}
        {showUserRadius && snapshot && (
          <>
            <Circle
              center={{ lat: snapshot.location.lat, lng: snapshot.location.lng }}
              radius={snapshot.location.sourceMode === 'gps' ? 2800 : 4500}
              fillColor={classifyEuropeanAqi(snapshot.airQuality.current.europeanAqi).hexColor}
              fillOpacity={0.16}
              strokeColor={classifyEuropeanAqi(snapshot.airQuality.current.europeanAqi).hexColor}
              strokeOpacity={0.75}
              strokeWeight={1.8}
              clickable={false}
            />
            <AdvancedMarker
              position={{ lat: snapshot.location.lat, lng: snapshot.location.lng }}
              zIndex={900}
              anchorPoint={AdvancedMarkerAnchorPoint.CENTER}
              title={`${snapshot.location.name} (Joriy hudud)`}
              onClick={() => onSelectPin('__active__')}
            >
              <div className="relative flex items-center justify-center cursor-pointer">
                <span className="absolute w-8 h-8 rounded-full bg-[#00F5A0]/30 animate-ping" />
                <span className="w-4 h-4 rounded-full bg-[#00F5A0] border-2 border-[#03150D] shadow-lg" />
              </div>
            </AdvancedMarker>
          </>
        )}

        {/* Monitoring hubs with real fetched AQI colors */}
        {showStations &&
          stations.map((station, idx) => {
            const aqiMeta = classifyEuropeanAqi(station.europeanAqi);
            const displayLabel =
              typeof station.europeanAqi === 'number' ? String(Math.round(station.europeanAqi)) : '—';
            return (
              <AdvancedMarker
                key={station.id}
                position={{ lat: station.lat, lng: station.lng }}
                zIndex={station.isActiveLocation ? 850 : 400 + idx}
                title={`${station.name} — EU AQI: ${displayLabel}`}
                onClick={() => onSelectPin(station.id)}
              >
                <Pin
                  background={aqiMeta.hexColor}
                  borderColor="#03150D"
                  glyphColor="#ffffff"
                  glyphText={displayLabel}
                  scale={station.isActiveLocation ? 1.15 : 1.0}
                />
              </AdvancedMarker>
            );
          })}

        {selectedStation && (
          <InfoWindow
            position={{ lat: selectedStation.lat, lng: selectedStation.lng }}
            pixelOffset={[0, -34]}
            onCloseClick={() => onSelectPin(null)}
          >
            <div className="w-[245px] bg-[#061C13] text-white rounded-xl p-3 border border-emerald-400/35 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-white leading-tight">
                    {selectedStation.name}
                  </div>
                  <div className="text-[10.5px] text-emerald-200/75">{selectedStation.region}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                    classifyEuropeanAqi(selectedStation.europeanAqi).badgeClass
                  }`}
                >
                  {classifyEuropeanAqi(selectedStation.europeanAqi).shortLabelUz}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <div className="rounded-lg bg-white/5 px-2 py-1.5">
                  <div className="text-[9.5px] text-emerald-200/70">European AQI</div>
                  <div className="font-mono font-extrabold text-white tabular-nums">
                    {formatNullableMetric(selectedStation.europeanAqi, '', 0)}
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 px-2 py-1.5">
                  <div className="text-[9.5px] text-emerald-200/70">US AQI</div>
                  <div className="font-mono font-extrabold text-white tabular-nums">
                    {formatNullableMetric(selectedStation.usAqi, '', 0)}
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 px-2 py-1.5">
                  <div className="text-[9.5px] text-emerald-200/70">PM2.5</div>
                  <div className="font-mono font-bold text-emerald-200 tabular-nums">
                    {formatNullableMetric(selectedStation.pm25, 'µg/m³')}
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 px-2 py-1.5">
                  <div className="text-[9.5px] text-emerald-200/70">Harorat</div>
                  <div className="font-mono font-bold text-amber-200 tabular-nums">
                    {formatNullableMetric(selectedStation.temperature, '°C')}
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-emerald-200/70 space-y-0.5 pt-0.5 border-t border-emerald-400/15">
                <div>Manba: {selectedStation.sourceLabel}</div>
                <div>Yangilangan: {formatTashkentTime(selectedStation.fetchedAt)}</div>
              </div>

              {onSelectStation && !selectedStation.isActiveLocation && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectStation(selectedStation);
                    onSelectPin(null);
                  }}
                  className="w-full min-h-[34px] rounded-xl bg-[#00F5A0] hover:bg-emerald-300 text-[#03150D] text-xs font-extrabold cursor-pointer transition-colors"
                >
                  Shu hududni ko&apos;rish
                </button>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMapView>

      {status === APILoadingStatus.LOADING && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center bg-[#04140D]/60">
          <div className="px-3.5 py-2 rounded-xl bg-[#071D14] border border-emerald-400/35 flex items-center gap-2 text-xs font-bold text-emerald-100">
            <Loader2 className="w-4 h-4 animate-spin text-[#00F5A0]" />
            <span>ECO MAP yuklanmoqda...</span>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Interactive Uzbekistan station fallback canvas when Google Maps key is absent or rate-limited.
 * Projects real Uzbekistan bounding box (lng 56.0..73.5, lat 37.0..45.6) cleanly with clickable pins.
 */
const FallbackStationCanvas: React.FC<{
  stations: MonitoringMapStationPoint[];
  selectedStationId: string | null;
  onSelectPin: (id: string) => void;
  onSelectStation?: (station: MonitoringMapStationPoint) => void;
  fallbackNotice: string | null;
}> = ({ stations, selectedStationId, onSelectPin, onSelectStation, fallbackNotice }) => {
  const minLng = 56.2;
  const maxLng = 73.5;
  const minLat = 37.0;
  const maxLat = 45.2;

  const projectPoint = (lat: number, lng: number) => {
    const xPct = Math.min(94, Math.max(6, ((lng - minLng) / (maxLng - minLng)) * 100));
    const yPct = Math.min(92, Math.max(8, (1 - (lat - minLat) / (maxLat - minLat)) * 100));
    return { xPct, yPct };
  };

  const activeStation =
    stations.find(s => s.id === selectedStationId) ||
    stations.find(s => s.isActiveLocation) ||
    stations[0] ||
    null;

  return (
    <div className="space-y-3">
      {fallbackNotice && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/12 border border-amber-400/30 text-[11px] text-amber-100">
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{fallbackNotice}</span>
        </div>
      )}

      <div className="relative w-full h-[310px] sm:h-[360px] rounded-2xl overflow-hidden border border-emerald-400/28 bg-radial from-[#0A2D1F] via-[#041810] to-[#020E09]">
        {/* Subtle geospatial grid */}
        <svg
          viewBox="0 0 800 400"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full opacity-30"
        >
          <defs>
            <pattern id="ecoGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#10b981" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="800" height="400" fill="url(#ecoGrid)" />
          {/* Approximate Uzbekistan silhouette contour */}
          <path
            d="M 85 95 L 155 70 L 210 130 L 295 165 L 405 140 L 535 165 L 620 140 L 725 190 L 745 235 L 690 255 L 635 230 L 560 280 L 535 355 L 445 340 L 340 280 L 240 240 L 145 190 Z"
            fill="rgba(0, 245, 160, 0.06)"
            stroke="rgba(0, 245, 160, 0.35)"
            strokeWidth="2"
          />
        </svg>

        <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#03150D]/85 border border-emerald-400/30 text-[10.5px] font-bold text-emerald-100">
          <Compass className="w-3.5 h-3.5 text-[#00F5A0]" />
          <span>O&apos;zbekiston Monitoring Xaritasi</span>
        </div>

        {stations.map(st => {
          const { xPct, yPct } = projectPoint(st.lat, st.lng);
          const aqiMeta = classifyEuropeanAqi(st.europeanAqi);
          const isSelected = activeStation?.id === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => onSelectPin(st.id)}
              style={{ left: `${xPct}%`, top: `${yPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 group cursor-pointer transition-transform ${
                isSelected ? 'scale-115 z-20' : 'hover:scale-110'
              }`}
              title={`${st.name}: EU AQI ${formatNullableMetric(st.europeanAqi, '', 0)}`}
            >
              {st.isActiveLocation && (
                <span className="absolute -inset-2 rounded-full bg-[#00F5A0]/30 animate-ping" />
              )}
              <span
                style={{ backgroundColor: aqiMeta.hexColor }}
                className={`relative flex items-center justify-center min-w-[32px] h-7 px-1.5 rounded-full text-[11px] font-mono font-black text-white border-2 shadow-lg ${
                  isSelected ? 'border-white ring-2 ring-[#00F5A0]' : 'border-[#03150D]'
                }`}
              >
                {typeof st.europeanAqi === 'number' ? Math.round(st.europeanAqi) : '—'}
              </span>
              <span className="mt-1 block whitespace-nowrap px-1.5 py-0.5 rounded bg-[#03150D]/90 text-[9.5px] font-bold text-emerald-50 border border-emerald-400/25 shadow">
                {st.name.replace(/\s+(shahri|tumani)$/i, '')}
              </span>
            </button>
          );
        })}
      </div>

      {activeStation && (
        <div className="rounded-2xl eco-glass-subtle p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-white">{activeStation.name}</span>
              <span
                className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold border ${
                  classifyEuropeanAqi(activeStation.europeanAqi).badgeClass
                }`}
              >
                EU AQI: {formatNullableMetric(activeStation.europeanAqi, '', 0)} ·{' '}
                {classifyEuropeanAqi(activeStation.europeanAqi).labelUz}
              </span>
              <span
                className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold border ${
                  classifyUsAqi(activeStation.usAqi).badgeClass
                }`}
              >
                US AQI: {formatNullableMetric(activeStation.usAqi, '', 0)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-emerald-100/80">
              <span>PM2.5: {formatNullableMetric(activeStation.pm25, 'µg/m³')}</span>
              <span>PM10: {formatNullableMetric(activeStation.pm10, 'µg/m³')}</span>
              <span>Harorat: {formatNullableMetric(activeStation.temperature, '°C')}</span>
              <span>Manba: {activeStation.sourceLabel}</span>
            </div>
          </div>
          {onSelectStation && !activeStation.isActiveLocation && (
            <button
              type="button"
              onClick={() => onSelectStation(activeStation)}
              className="min-h-[38px] px-4 py-2 rounded-xl eco-btn-neon text-xs shrink-0 cursor-pointer whitespace-nowrap"
            >
              Hududni tanlash
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const EcoMonitoringMap: React.FC<EcoMonitoringMapProps> = ({
  snapshot,
  compareItems,
  onSelectStation,
}) => {
  const [googleMapsApiKey, setGoogleMapsApiKey] = useState<string>(() =>
    String(import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim()
  );
  const [googleFailedReason, setGoogleFailedReason] = useState<string | null>(null);
  const [mapType, setMapType] = useState<MonitoringMapStyle>('hybrid');
  const [showStations, setShowStations] = useState(true);
  const [showUserRadius, setShowUserRadius] = useState(true);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    if (googleMapsApiKey) return;
    fetchMapProviderConfig()
      .then(cfg => {
        if (!mounted) return;
        const key = String(cfg?.googleMapsApiKey || '').trim();
        if (key) setGoogleMapsApiKey(key);
      })
      .catch(() => {
        // Fallback schematic map handles missing config seamlessly
      });
    return () => {
      mounted = false;
    };
  }, [googleMapsApiKey]);

  const stations = useMemo<MonitoringMapStationPoint[]>(() => {
    const list: MonitoringMapStationPoint[] = [];
    const seenIds = new Set<string>();

    if (snapshot) {
      const activeId = snapshot.location.id || '__active__';
      seenIds.add(activeId);
      list.push({
        id: activeId,
        name: snapshot.location.name,
        region: snapshot.location.region,
        lat: snapshot.location.lat,
        lng: snapshot.location.lng,
        europeanAqi: snapshot.airQuality.current.europeanAqi,
        usAqi: snapshot.airQuality.current.usAqi,
        pm25: snapshot.airQuality.current.pm25,
        pm10: snapshot.airQuality.current.pm10,
        temperature: snapshot.weather.current.temperature,
        humidity: snapshot.weather.current.humidity,
        windSpeed: snapshot.weather.current.windSpeed,
        fetchedAt: snapshot.fetchedAt,
        isActiveLocation: true,
        sourceMode: snapshot.location.sourceMode,
        sourceLabel: snapshot.airQuality.sourceLabel,
      });
    }

    for (const item of compareItems) {
      if (seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      list.push({
        id: item.id,
        name: item.name,
        region: item.region,
        lat: item.lat,
        lng: item.lng,
        europeanAqi: item.europeanAqi,
        usAqi: item.usAqi,
        pm25: item.pm25,
        pm10: item.pm10,
        temperature: item.temperature,
        humidity: item.humidity,
        windSpeed: item.windSpeed,
        fetchedAt: item.fetchedAt,
        isActiveLocation: false,
        sourceLabel: 'Open-Meteo Air Quality API (CAMS model tahlili)',
      });
    }

    return list;
  }, [snapshot, compareItems]);

  const mapCenter = useMemo(() => {
    if (snapshot) {
      return { lat: snapshot.location.lat, lng: snapshot.location.lng };
    }
    return { lat: 41.3111, lng: 69.2797 };
  }, [snapshot]);

  const selectedStation = useMemo(
    () =>
      stations.find(s => s.id === selectedStationId) ||
      stations.find(s => s.isActiveLocation) ||
      null,
    [stations, selectedStationId]
  );

  const canRenderGoogleMap = Boolean(googleMapsApiKey && !googleFailedReason);

  return (
    <Eco3DSurface variant="panel" className="rounded-[24px] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
            <Radio className="w-3.5 h-3.5" />
            <span>Interaktiv ECO MAP</span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
            Hududlar kesimidagi havo sifati va kuzatuv nuqtalari
          </h3>
          <p className="text-xs text-emerald-100/75">
            Xaritadagi har bir marker real olingan Open-Meteo model natijasini rang va son bilan ko&apos;rsatadi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowStations(v => !v)}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              showStations
                ? 'bg-[#00F5A0]/18 border-[#00F5A0]/50 text-[#00F5A0]'
                : 'eco-glass-subtle text-emerald-100/75'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Stansiyalar ({stations.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setShowUserRadius(v => !v)}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              showUserRadius
                ? 'bg-sky-500/18 border-sky-400/50 text-sky-200'
                : 'eco-glass-subtle text-emerald-100/75'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Joriy hudud</span>
          </button>

          {canRenderGoogleMap && (
            <div className="inline-flex rounded-xl border border-emerald-400/25 bg-[#041810] p-0.5">
              {(
                [
                  { id: 'hybrid', label: 'Gibrid' },
                  { id: 'roadmap', label: "Yo'l" },
                  { id: 'satellite', label: 'Sun’iy yo‘ldosh' },
                ] as { id: MonitoringMapStyle; label: string }[]
              ).map(mode => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setMapType(mode.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    mapType === mode.id
                      ? 'bg-[#00F5A0] text-[#03150D]'
                      : 'text-emerald-100/80 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {canRenderGoogleMap ? (
        <APIProvider
          apiKey={googleMapsApiKey}
          libraries={GMP_LIBRARIES}
          language="uz"
          region="UZ"
        >
          <GoogleMonitoringMapInner
            center={mapCenter}
            zoom={snapshot?.location.sourceMode === 'gps' ? 9 : 7}
            mapType={mapType}
            showStations={showStations}
            showUserRadius={showUserRadius}
            stations={stations}
            snapshot={snapshot}
            selectedStationId={selectedStationId}
            onSelectPin={id => setSelectedStationId(id)}
            onSelectStation={onSelectStation}
            onFallbackToSchematic={reason => setGoogleFailedReason(reason)}
          />
        </APIProvider>
      ) : (
        <FallbackStationCanvas
          stations={stations}
          selectedStationId={selectedStationId}
          onSelectPin={id => setSelectedStationId(id)}
          onSelectStation={onSelectStation}
          fallbackNotice={googleFailedReason}
        />
      )}

      {/* Selected station detail footer bar */}
      {selectedStation && (
        <div className="eco-well p-3.5 grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
          <div className="md:col-span-2 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <MapPin className="w-4 h-4 text-[#00F5A0] shrink-0" />
              <span className="text-sm font-extrabold text-white">{selectedStation.name}</span>
              <span className="text-[11px] text-emerald-200/75">({selectedStation.region})</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-emerald-100/75">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                Yangilangan: {formatTashkentTime(selectedStation.fetchedAt)}
              </span>
              <span>Manba: {selectedStation.sourceLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex-1 rounded-xl bg-white/5 px-3 py-2 border border-white/10">
              <div className="text-[10px] text-emerald-200/75">European AQI</div>
              <div className="font-mono text-sm font-black text-white tabular-nums">
                {formatNullableMetric(selectedStation.europeanAqi, '', 0)}
              </div>
            </div>
            <div className="flex-1 rounded-xl bg-white/5 px-3 py-2 border border-white/10">
              <div className="text-[10px] text-emerald-200/75">PM2.5 / Shamol</div>
              <div className="font-mono text-xs font-bold text-emerald-100 tabular-nums flex items-center gap-1">
                <span>{formatNullableMetric(selectedStation.pm25, 'µg')}</span>
                <span className="opacity-45">·</span>
                <Wind className="w-3 h-3 text-sky-300" />
                <span>{formatNullableMetric(selectedStation.windSpeed, 'km/s', 0)}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            {onSelectStation && !selectedStation.isActiveLocation ? (
              <button
                type="button"
                onClick={() => onSelectStation(selectedStation)}
                className="w-full md:w-auto min-h-[38px] px-4 py-2 rounded-xl eco-btn-neon text-xs cursor-pointer whitespace-nowrap"
              >
                Hudud ma&apos;lumotini ochish
              </button>
            ) : (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold text-[#00F5A0]">
                Faol ko&apos;rilayotgan hudud
              </span>
            )}
          </div>
        </div>
      )}
    </Eco3DSurface>
  );
};
