import React, { useMemo, useState } from 'react';
import { BarChart3, Calendar, CloudRain, Droplets, Sun, Thermometer, Wind } from 'lucide-react';
import {
  classifyEuropeanAqi,
  formatDayShortUz,
  formatHourShort,
  formatNullableMetric,
  wmoCodeToUzWeather,
} from '../../services/monitoringService';
import {
  MonitoringAirQualityHourlyPoint,
  MonitoringCompareRegionItem,
  MonitoringWeatherDailyPoint,
  MonitoringWeatherHourlyPoint,
} from '../../types/eco';
import { Eco3DSurface } from '../common/Eco3DPrimitives';

interface HourlyChartsProps {
  weatherHourly: MonitoringWeatherHourlyPoint[];
  airHourly: MonitoringAirQualityHourlyPoint[];
}

export const EcoMonitoringHourlyChart: React.FC<HourlyChartsProps> = ({
  weatherHourly,
  airHourly,
}) => {
  const [chartMode, setChartMode] = useState<'weather' | 'air'>('weather');

  const weatherPoints = useMemo(() => weatherHourly.slice(0, 24), [weatherHourly]);
  const airPoints = useMemo(() => airHourly.slice(0, 24), [airHourly]);

  const tempStats = useMemo(() => {
    const valid = weatherPoints
      .map(p => p.temperature)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    if (valid.length === 0) return { min: 0, max: 30, hasData: false };
    const min = Math.min(...valid);
    const max = Math.max(...valid);
    return {
      min: Math.floor(min - 2),
      max: Math.ceil(max + 2),
      hasData: true,
    };
  }, [weatherPoints]);

  const airStats = useMemo(() => {
    const validAqi = airPoints
      .map(p => p.europeanAqi)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    const validPm25 = airPoints
      .map(p => p.pm25)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    const maxVal = Math.max(40, ...validAqi, ...validPm25);
    return {
      max: Math.ceil(maxVal * 1.15),
      hasData: validAqi.length > 0 || validPm25.length > 0,
    };
  }, [airPoints]);

  const svgWidth = 720;
  const svgHeight = 200;
  const padX = 28;
  const padTop = 22;
  const padBottom = 34;
  const plotH = svgHeight - padTop - padBottom;
  const plotW = svgWidth - padX * 2;

  const tempPathD = useMemo(() => {
    if (!tempStats.hasData || weatherPoints.length === 0) return '';
    const span = Math.max(1, tempStats.max - tempStats.min);
    let d = '';
    weatherPoints.forEach((pt, idx) => {
      if (typeof pt.temperature !== 'number') return;
      const x =
        weatherPoints.length === 1
          ? padX + plotW / 2
          : padX + (idx / (weatherPoints.length - 1)) * plotW;
      const y = padTop + (1 - (pt.temperature - tempStats.min) / span) * plotH;
      d += `${d ? ' L ' : 'M '}${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return d;
  }, [weatherPoints, tempStats, plotW, plotH]);

  const tempAreaD = useMemo(() => {
    if (!tempPathD || weatherPoints.length < 2) return '';
    const lastIdx = weatherPoints.length - 1;
    const xLast = padX + plotW;
    const yBottom = padTop + plotH;
    return `${tempPathD} L ${xLast.toFixed(1)} ${yBottom} L ${padX} ${yBottom} Z`;
  }, [tempPathD, weatherPoints.length, plotW, plotH]);

  return (
    <Eco3DSurface variant="panel" className="rounded-2xl p-3 sm:p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Keyingi 24 soatlik dinamika</span>
          </div>
          <h3 className="font-display text-sm sm:text-base font-extrabold text-white mt-0.5">
            {chartMode === 'weather'
              ? 'Soatlik harorat (°C) va yog‘ingarchilik ehtimoli (%)'
              : 'Soatlik European AQI va PM2.5 (µg/m³) grafigi'}
          </h3>
        </div>

        <div className="inline-flex rounded-xl eco-well p-1 self-start">
          <button
            type="button"
            onClick={() => setChartMode('weather')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
              chartMode === 'weather'
                ? 'bg-[#00F5A0] text-[#03150D]'
                : 'text-emerald-100/80 hover:text-white'
            }`}
          >
            Ob-havo (24s)
          </button>
          <button
            type="button"
            onClick={() => setChartMode('air')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
              chartMode === 'air'
                ? 'bg-[#00F5A0] text-[#03150D]'
                : 'text-emerald-100/80 hover:text-white'
            }`}
          >
            Havo sifati (24s)
          </button>
        </div>
      </div>

      {chartMode === 'weather' ? (
        tempStats.hasData ? (
          <div className="space-y-2.5">
            <div className="w-full overflow-x-auto pb-1">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full min-w-[540px] h-40"
                role="img"
                aria-label="24 soatlik ob-havo grafigi"
              >
                <defs>
                  <linearGradient id="ecoTempArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00F5A0" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#00F5A0" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Horizontal guide lines */}
                {[0, 0.5, 1].map((frac, idx) => {
                  const y = padTop + frac * plotH;
                  const val = Math.round(tempStats.max - frac * (tempStats.max - tempStats.min));
                  return (
                    <g key={idx}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={svgWidth - padX}
                        y2={y}
                        stroke="rgba(167, 243, 208, 0.14)"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={4}
                        y={y + 4}
                        fill="rgba(167, 243, 208, 0.65)"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        {val}°
                      </text>
                    </g>
                  );
                })}

                {/* Precipitation bars */}
                {weatherPoints.map((pt, idx) => {
                  const precip = pt.precipitationProbability;
                  if (typeof precip !== 'number' || precip <= 0) return null;
                  const x =
                    weatherPoints.length === 1
                      ? padX + plotW / 2
                      : padX + (idx / (weatherPoints.length - 1)) * plotW;
                  const barH = Math.max(3, (Math.min(100, precip) / 100) * (plotH * 0.45));
                  return (
                    <rect
                      key={`p_${pt.time}`}
                      x={x - 6}
                      y={padTop + plotH - barH}
                      width={12}
                      height={barH}
                      rx={3}
                      fill="rgba(56, 189, 248, 0.32)"
                    />
                  );
                })}

                {tempAreaD && <path d={tempAreaD} fill="url(#ecoTempArea)" />}
                {tempPathD && (
                  <path
                    d={tempPathD}
                    fill="none"
                    stroke="#00F5A0"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {weatherPoints.map((pt, idx) => {
                  const x =
                    weatherPoints.length === 1
                      ? padX + plotW / 2
                      : padX + (idx / (weatherPoints.length - 1)) * plotW;
                  const span = Math.max(1, tempStats.max - tempStats.min);
                  const hasTemp = typeof pt.temperature === 'number';
                  const y = hasTemp
                    ? padTop + (1 - ((pt.temperature as number) - tempStats.min) / span) * plotH
                    : padTop + plotH / 2;
                  const showTick = idx % 3 === 0 || idx === weatherPoints.length - 1;
                  return (
                    <g key={pt.time}>
                      {hasTemp && showTick && (
                        <>
                          <circle cx={x} cy={y} r={3.6} fill="#00F5A0" stroke="#03150D" strokeWidth={1.5} />
                          <text
                            x={x}
                            y={y - 9}
                            textAnchor="middle"
                            fill="#ffffff"
                            fontSize="10.5"
                            fontWeight="700"
                            fontFamily="monospace"
                          >
                            {Math.round(pt.temperature as number)}°
                          </text>
                        </>
                      )}
                      {showTick && (
                        <text
                          x={x}
                          y={svgHeight - 8}
                          textAnchor="middle"
                          fill="rgba(167, 243, 208, 0.78)"
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {formatHourShort(pt.time)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-emerald-100/75">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-1 rounded-full bg-[#00F5A0]" />
                Harorat (°C)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-2.5 rounded-sm bg-sky-400/50" />
                Yog&apos;ingarchilik ehtimoli (%)
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl eco-well p-6 text-center text-xs text-emerald-100/75">
            24 soatlik ob-havo prognozi uchun ma&apos;lumot mavjud emas.
          </div>
        )
      ) : airStats.hasData ? (
        <div className="space-y-2.5">
          <div className="w-full overflow-x-auto pb-1">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full min-w-[540px] h-40"
              role="img"
              aria-label="24 soatlik havo sifati grafigi"
            >
              {[0, 0.5, 1].map((frac, idx) => {
                const y = padTop + frac * plotH;
                const val = Math.round(airStats.max * (1 - frac));
                return (
                  <g key={idx}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={svgWidth - padX}
                      y2={y}
                      stroke="rgba(167, 243, 208, 0.14)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={4}
                      y={y + 4}
                      fill="rgba(167, 243, 208, 0.65)"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {airPoints.map((pt, idx) => {
                const x =
                  airPoints.length === 1
                    ? padX + plotW / 2
                    : padX + (idx / (airPoints.length - 1)) * plotW;
                const val = pt.europeanAqi;
                const aqiColor = classifyEuropeanAqi(val).hexColor;
                const barH =
                  typeof val === 'number'
                    ? Math.max(4, (Math.min(airStats.max, val) / Math.max(1, airStats.max)) * plotH)
                    : 0;
                const showTick = idx % 3 === 0 || idx === airPoints.length - 1;
                return (
                  <g key={pt.time}>
                    {typeof val === 'number' && (
                      <rect
                        x={x - 7}
                        y={padTop + plotH - barH}
                        width={14}
                        height={barH}
                        rx={3.5}
                        fill={aqiColor}
                        fillOpacity={0.85}
                      />
                    )}
                    {typeof val === 'number' && showTick && (
                      <text
                        x={x}
                        y={padTop + plotH - barH - 6}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        {Math.round(val)}
                      </text>
                    )}
                    {showTick && (
                      <text
                        x={x}
                        y={svgHeight - 8}
                        textAnchor="middle"
                        fill="rgba(167, 243, 208, 0.78)"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        {formatHourShort(pt.time)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-emerald-100/75">
            <span>Ustunlar: European AQI (yashil→qizil shkala)</span>
            <span>PM2.5 oxirgi qiymat: {formatNullableMetric(airPoints[0]?.pm25, 'µg/m³')}</span>
          </div>
        </div>
      ) : (
        <div className="rounded-xl eco-well p-6 text-center text-xs text-emerald-100/75">
          24 soatlik havo sifati prognozi uchun ma&apos;lumot mavjud emas.
        </div>
      )}
    </Eco3DSurface>
  );
};

export const EcoMonitoringDailyChart: React.FC<{ daily7d: MonitoringWeatherDailyPoint[] }> = ({
  daily7d,
}) => {
  const { globalMin, globalMax } = useMemo(() => {
    const mins = daily7d
      .map(d => d.temperatureMin)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    const maxs = daily7d
      .map(d => d.temperatureMax)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    if (mins.length === 0 || maxs.length === 0) return { globalMin: 0, globalMax: 30 };
    return {
      globalMin: Math.min(...mins),
      globalMax: Math.max(...maxs),
    };
  }, [daily7d]);

  const span = Math.max(1, globalMax - globalMin);

  return (
    <Eco3DSurface variant="panel" className="rounded-2xl p-3 sm:p-4 space-y-3">
      <div>
        <div className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
          <Calendar className="w-3.5 h-3.5" />
          <span>7 kunlik ob-havo prognozi</span>
        </div>
        <h3 className="font-display text-sm sm:text-base font-extrabold text-white mt-0.5">
          Haftalik harorat diapazoni va yog&apos;ingarchilik ehtimoli
        </h3>
      </div>

      {daily7d.length === 0 ? (
        <div className="rounded-xl eco-well p-4 text-center text-xs text-emerald-100/75">
          7 kunlik prognoz ma&apos;lumotlari mavjud emas.
        </div>
      ) : (
        <div className="space-y-1.5">
          {daily7d.map((day, idx) => {
            const wmo = wmoCodeToUzWeather(day.weatherCode);
            const hasMinMax =
              typeof day.temperatureMin === 'number' && typeof day.temperatureMax === 'number';
            const leftPct = hasMinMax
              ? (((day.temperatureMin as number) - globalMin) / span) * 100
              : 0;
            const widthPct = hasMinMax
              ? Math.max(
                  10,
                  (((day.temperatureMax as number) - (day.temperatureMin as number)) / span) * 100
                )
              : 0;

            return (
              <div
                key={day.date}
                className="rounded-xl eco-glass-subtle px-2.5 py-2 grid grid-cols-12 items-center gap-2 text-xs"
              >
                <div className="col-span-4 sm:col-span-3 min-w-0">
                  <div className="font-bold text-white truncate">
                    {idx === 0 ? 'Bugun' : formatDayShortUz(day.date)}
                  </div>
                  <div className="text-[10.5px] text-emerald-100/70 truncate">{wmo.labelUz}</div>
                </div>

                <div className="col-span-3 sm:col-span-2 flex items-center gap-2 text-[11px] text-sky-200 font-mono tabular-nums">
                  <CloudRain className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>{formatNullableMetric(day.precipitationProbabilityMax, '%', 0)}</span>
                </div>

                <div className="col-span-5 sm:col-span-5 flex items-center gap-2">
                  <span className="font-mono text-[11px] text-sky-200 w-9 text-right tabular-nums shrink-0">
                    {typeof day.temperatureMin === 'number'
                      ? `${Math.round(day.temperatureMin)}°`
                      : '—'}
                  </span>
                  <div className="relative flex-1 h-2 rounded-full bg-emerald-950/60 border border-emerald-400/15 overflow-hidden">
                    {hasMinMax && (
                      <div
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-[#00F5A0] to-amber-400"
                      />
                    )}
                  </div>
                  <span className="font-mono text-[11px] font-bold text-amber-200 w-9 tabular-nums shrink-0">
                    {typeof day.temperatureMax === 'number'
                      ? `${Math.round(day.temperatureMax)}°`
                      : '—'}
                  </span>
                </div>

                <div className="hidden sm:flex sm:col-span-2 items-center justify-end gap-2 text-[10.5px] text-emerald-100/75 font-mono tabular-nums">
                  <Wind className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>{formatNullableMetric(day.windSpeedMax, 'km/s', 0)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Eco3DSurface>
  );
};

export const EcoMonitoringComparisonVisual: React.FC<{
  items: MonitoringCompareRegionItem[];
}> = ({ items }) => {
  const maxEuAqi = useMemo(
    () =>
      Math.max(
        50,
        ...items
          .map(i => i.europeanAqi)
          .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      ),
    [items]
  );

  const maxPm25 = useMemo(
    () =>
      Math.max(
        25,
        ...items
          .map(i => i.pm25)
          .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      ),
    [items]
  );

  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
      {/* EU AQI bars */}
      <div className="eco-well p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
            <Sun className="w-4 h-4 text-[#00F5A0]" />
            European AQI solishtirmasi
          </span>
          <span className="text-[10.5px] text-emerald-200/70">Past = toza havo</span>
        </div>
        <div className="space-y-2.5">
          {items.map(item => {
            const meta = classifyEuropeanAqi(item.europeanAqi);
            const pct =
              typeof item.europeanAqi === 'number'
                ? Math.min(100, Math.max(6, (item.europeanAqi / maxEuAqi) * 100))
                : 0;
            return (
              <div key={`eu_${item.id}`} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white truncate">{item.name}</span>
                  <span className="font-mono font-bold text-emerald-100 tabular-nums">
                    {formatNullableMetric(item.europeanAqi, '', 0)} · {meta.shortLabelUz}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-emerald-950/60 border border-emerald-400/15 overflow-hidden">
                  {typeof item.europeanAqi === 'number' && (
                    <div
                      style={{ width: `${pct}%`, backgroundColor: meta.hexColor }}
                      className="h-full rounded-full transition-all duration-500"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* PM2.5 + Weather bars */}
      <div className="eco-well p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
            <Thermometer className="w-4 h-4 text-amber-300" />
            PM2.5 (µg/m³) va Harorat / Namlik
          </span>
          <span className="text-[10.5px] text-emerald-200/70">JSST me&apos;yori: ≤ 15 µg/m³</span>
        </div>
        <div className="space-y-2.5">
          {items.map(item => {
            const pct =
              typeof item.pm25 === 'number'
                ? Math.min(100, Math.max(6, (item.pm25 / maxPm25) * 100))
                : 0;
            return (
              <div key={`pm_${item.id}`} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-bold text-white truncate">{item.name}</span>
                  <span className="font-mono text-[11px] text-emerald-100/90 tabular-nums shrink-0 flex items-center gap-2">
                    <span>{formatNullableMetric(item.pm25, 'µg/m³')}</span>
                    <span className="text-amber-200">
                      {formatNullableMetric(item.temperature, '°C', 0)}
                    </span>
                    <span className="text-sky-200 inline-flex items-center gap-0.5">
                      <Droplets className="w-3 h-3" />
                      {formatNullableMetric(item.humidity, '%', 0)}
                    </span>
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-emerald-950/60 border border-emerald-400/15 overflow-hidden">
                  {typeof item.pm25 === 'number' && (
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.pm25 <= 15
                          ? 'bg-emerald-400'
                          : item.pm25 <= 35
                          ? 'bg-yellow-400'
                          : 'bg-orange-500'
                      }`}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
