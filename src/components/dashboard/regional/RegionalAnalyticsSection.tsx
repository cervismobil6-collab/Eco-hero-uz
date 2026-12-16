import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  RefreshCw,
  TreePine,
  CheckCircle2,
  Coins,
  Building2,
  Users,
} from 'lucide-react';
import {
  RegionalAnalyticsPeriodResponse,
  RegionalDistrictSummary,
} from '../../../types/eco';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoSectionHeader,
} from '../../common/Eco3DPrimitives';

interface RegionalAnalyticsSectionProps {
  region: string;
  districts: RegionalDistrictSummary[];
  onFetchAnalytics: (params?: {
    period?: 'daily' | 'weekly' | 'monthly' | 'yearly';
    district?: string;
    region?: string;
  }) => Promise<RegionalAnalyticsPeriodResponse | null>;
  apiFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

const PERIOD_LABELS: Record<'daily' | 'weekly' | 'monthly' | 'yearly', string> = {
  daily: 'Kunlik',
  weekly: 'Haftalik',
  monthly: 'Oylik',
  yearly: 'Yillik',
};

export const RegionalAnalyticsSection: React.FC<RegionalAnalyticsSectionProps> = ({
  region,
  districts,
  onFetchAnalytics,
  apiFetch,
}) => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [data, setData] = useState<RegionalAnalyticsPeriodResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await onFetchAnalytics({
        period,
        district: districtFilter === 'all' ? undefined : districtFilter,
        region,
      });
      if (res) setData(res);
    } finally {
      setLoading(false);
    }
  }, [onFetchAnalytics, period, districtFilter, region]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      ['Tuman', 'Maktablar', "O'quvchilar", 'Muammolar', 'Hal etilgan', 'Samaradorlik (%)', 'EcoCoin', 'Daraxtlar'],
      ...data.districtComparison.map(d => [
        d.district,
        String(d.schools),
        String(d.students),
        String(d.reports),
        String(d.resolved),
        String(d.resolutionRate),
        String(d.coins),
        String(d.treesPlanted),
      ]),
    ];
    const csv = rows
      .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecohero-viloyat-hisobot-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = async () => {
    try {
      const res = await apiFetch(
        `/api/analytics/export?region=${encodeURIComponent(region)}${
          districtFilter !== 'all' ? `&district=${encodeURIComponent(districtFilter)}` : ''
        }`
      );
      const json = await res.json();
      const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ecohero-viloyat-tahlil-${period}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  const series = data?.timeSeries || [];
  const maxSeriesVal = Math.max(1, ...series.map(s => Math.max(s.reports, s.resolved, 1)));
  const maxDistrictCoins = Math.max(1, ...(data?.districtComparison || []).map(d => d.coins || 0));

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <Eco3DSurface tone="panel" className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`tv-focus px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                period === p
                  ? 'eco-btn-neon eco-pressable'
                  : 'eco-well text-white hover:border-[#6EE7B7]/45'
              }`}
            >
              {PERIOD_LABELS[p]}
            </button>
          ))}

          <select
            value={districtFilter}
            onChange={e => setDistrictFilter(e.target.value)}
            className="px-3.5 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs font-semibold outline-none"
          >
            <option value="all" className="bg-[#141B17] text-white">Barcha tumanlar ({region})</option>
            {districts.map(d => (
              <option key={d.district} value={d.district} className="bg-[#141B17] text-white">
                {d.district}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadAnalytics}
            disabled={loading}
            className="tv-focus px-3.5 py-2 min-h-[44px] rounded-xl eco-well text-xs font-bold text-white hover:border-white/35 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Yangilash</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data}
            className="tv-focus px-3.5 py-2 min-h-[44px] rounded-xl bg-[#2D6A42]/40 border border-[#6EE7B7]/40 text-[#6EE7B7] hover:bg-[#2D6A42]/65 hover:text-white transition-colors text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV Eksport</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="tv-focus px-3.5 py-2 min-h-[44px] rounded-xl bg-[#1D6FA5]/35 border border-[#38BDF8]/40 text-[#7DD3FC] hover:bg-[#1D6FA5]/55 hover:text-white transition-colors text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON Eksport</span>
          </button>
        </div>
      </Eco3DSurface>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Maktablar', num: data?.totals.schools ?? 0, icon: Building2, cls: 'text-[#6EE7B7]' },
          { label: 'O‘quvchilar', num: data?.totals.students ?? 0, icon: Users, cls: 'text-[#7DD3FC]' },
          {
            label: 'Hal etilgan / Jami',
            text: `${data?.totals.reportsResolved ?? 0} / ${data?.totals.reportsTotal ?? 0}`,
            icon: CheckCircle2,
            cls: 'text-[#6EE7B7]',
          },
          { label: 'Daraxtlar', num: data?.totals.treesPlanted ?? 0, icon: TreePine, cls: 'text-[#6EE7B7]' },
          { label: 'EcoCoin', num: data?.totals.totalEcoCoins ?? 0, icon: Coins, cls: 'text-[#FFD166]' },
        ].map(k => (
          <div
            key={k.label}
            className="p-3.5 rounded-2xl eco-well space-y-1"
          >
            <div className="flex items-center justify-between text-[11px] text-[#CBD5CE]">
              <span>{k.label}</span>
              <k.icon className={`w-4 h-4 ${k.cls}`} />
            </div>
            <div className={`text-lg font-black font-mono tabular-nums ${k.cls}`}>
              {'text' in k && k.text !== undefined ? k.text : <AnimatedMetricNumber value={k.num ?? 0} />}
            </div>
          </div>
        ))}
      </div>

      {/* Time-Series Bar Chart + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Eco3DSurface tone="card" className="lg:col-span-8 p-4 sm:p-5 space-y-4">
          <EcoSectionHeader
            eyebrow="Statistika"
            title={`${PERIOD_LABELS[period]} Dinamika: Kelib tushgan va Hal etilgan muammolar`}
            icon={BarChart3}
            action={
              <div className="flex items-center gap-3 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 text-[#7DD3FC]">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#38BDF8]" /> Muammolar
                </span>
                <span className="inline-flex items-center gap-1 text-[#6EE7B7]">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#6EE7B7]" /> Hal etilgan
                </span>
              </div>
            }
          />

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 items-end h-44 pt-4">
            {series.map(pt => (
              <div key={pt.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                <div className="w-full flex items-end justify-center gap-1 flex-1">
                  <div
                    className="w-3 sm:w-4 rounded-t-md bg-[#38BDF8] transition-all"
                    style={{ height: `${Math.max(8, Math.round((pt.reports / maxSeriesVal) * 100))}%` }}
                    title={`${pt.label}: ${pt.reports} ta muammo`}
                  />
                  <div
                    className="w-3 sm:w-4 rounded-t-md bg-gradient-to-t from-[#2D6A42] to-[#6EE7B7] transition-all"
                    style={{ height: `${Math.max(8, Math.round((pt.resolved / maxSeriesVal) * 100))}%` }}
                    title={`${pt.label}: ${pt.resolved} ta hal etilgan`}
                  />
                </div>
                <div className="text-[10px] font-mono text-[#CBD5CE] truncate max-w-full">
                  {pt.label}
                </div>
              </div>
            ))}
          </div>
        </Eco3DSurface>

        <Eco3DSurface tone="card" className="lg:col-span-4 p-4 sm:p-5 space-y-3">
          <EcoSectionHeader eyebrow="Tuzilma" title="Muammo Yo‘nalishlari" />
          <div className="space-y-2.5">
            {(data?.categoryBreakdown || []).map(cat => {
              const total = Math.max(1, data?.totals.reportsTotal || 1);
              const pct = Math.round((cat.count / total) * 100);
              return (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{cat.label}</span>
                    <span className="font-mono tabular-nums font-bold text-[#6EE7B7]">
                      {cat.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full eco-well overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2D6A42] to-[#6EE7B7]"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {(data?.categoryBreakdown || []).length === 0 && (
              <div className="py-10 text-center text-xs text-[#CBD5CE]">
                Ushbu davr uchun kategoriya ma&apos;lumotlari yo‘q
              </div>
            )}
          </div>
        </Eco3DSurface>
      </div>

      {/* District Comparison Table */}
      <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3">
        <EcoSectionHeader eyebrow="Tumanlar" title="Tumanlar Kesimida Taqqoslash" />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead className="sticky top-0 bg-black/65 backdrop-blur-md text-[#CBD5CE] border-b border-white/15">
              <tr className="text-[11px] font-bold uppercase">
                <th className="py-2 pr-3">Tuman / Shahar</th>
                <th className="py-2 px-3 text-right">Maktab</th>
                <th className="py-2 px-3 text-right">O‘quvchi</th>
                <th className="py-2 px-3 text-right">Hal etilgan</th>
                <th className="py-2 px-3 text-right">Samaradorlik</th>
                <th className="py-2 pl-3">EcoCoin Taqqoslama</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-xs text-white">
              {(data?.districtComparison || []).map(row => (
                <tr key={row.district} className="hover:bg-white/5">
                  <td className="py-2.5 pr-3 font-bold text-white">{row.district}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white">{row.schools}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white">{row.students}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#CBD5CE]">
                    {row.resolved} / {row.reports}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-[#6EE7B7]">
                    {row.resolutionRate}%
                  </td>
                  <td className="py-2.5 pl-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full eco-well overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#2D6A42] to-[#6EE7B7]"
                          style={{ width: `${Math.max(4, Math.round((row.coins / maxDistrictCoins) * 100))}%` }}
                        />
                      </div>
                      <span className="font-mono tabular-nums font-bold text-[#FFD166] w-20 text-right">
                        {row.coins.toLocaleString()}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Eco3DSurface>
    </div>
  );
};
