import React from 'react';
import { BarChart3, Download, CheckCircle2, Trees, Coins, Users } from 'lucide-react';
import { AnalyticsResponse, School } from '../../../types/eco';
import { AnimatedMetricNumber, Eco3DSurface, EcoSectionHeader } from '../../common/Eco3DPrimitives';

interface DistrictAnalyticsSectionProps {
  region: string;
  district: string;
  analytics: AnalyticsResponse | null;
  schools: School[];
}

export const DistrictAnalyticsSection: React.FC<DistrictAnalyticsSectionProps> = ({
  region,
  district,
  analytics,
  schools,
}) => {
  const totals = analytics?.totals;
  const monthlySeries = analytics?.monthlySeries || [];
  const categoryBreakdown = analytics?.categoryBreakdown || [];

  const maxMonthlyVal = Math.max(
    1,
    ...monthlySeries.map(m => Math.max(m.reports, m.resolved, m.mediaApproved))
  );
  const maxCategoryVal = Math.max(1, ...categoryBreakdown.map(c => c.count));

  const handleExportCsv = () => {
    const headers = ['Maktab', 'Tuman', 'Oquvchilar', 'EcoCoin', 'Daraxtlar', 'Aksiyalar'];
    const rows = schools.map(s => [
      `"${(s.name || '').replace(/"/g, '""')}"`,
      `"${(s.district || district).replace(/"/g, '""')}"`,
      s.registeredStudentsCount || s.studentsCount || 0,
      s.totalCoins || 0,
      s.treesPlanted || 0,
      s.cleanupsCompleted || 0,
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecohero_${district.replace(/\s+/g, '_').toLowerCase()}_statistika.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <Eco3DSurface tone="panel" className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <EcoSectionHeader
          eyebrow={analytics?.scopeLabel || `${region}, ${district}`}
          title="Tuman statistikasi va tahlil"
          icon={BarChart3}
        />
        <button
          type="button"
          onClick={handleExportCsv}
          className="px-4 py-2.5 min-h-[44px] eco-btn-brown rounded-xl text-xs font-black text-white flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
        >
          <Download className="w-4 h-4 text-[#FFD166]" />
          <span>CSV Yuklab olish</span>
        </button>
      </Eco3DSurface>

      {/* Compact Totals */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="p-3.5 rounded-2xl eco-well space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[#CBD5CE]">
            <span>Faol o‘quvchilar</span>
            <Users className="w-3.5 h-3.5 text-[#38BDF8]" />
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-white">
            <AnimatedMetricNumber
              value={totals?.students ?? schools.reduce((s, sc) => s + (sc.registeredStudentsCount || sc.studentsCount || 0), 0)}
            />
          </div>
        </div>
        <div className="p-3.5 rounded-2xl eco-well space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[#CBD5CE]">
            <span>Hal etilgan hisobot</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7]" />
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-[#6EE7B7]">
            <AnimatedMetricNumber value={totals?.reportsResolved ?? 0} />{' '}
            <span className="text-xs text-[#CBD5CE]">/ {totals?.reportsTotal ?? 0}</span>
          </div>
        </div>
        <div className="p-3.5 rounded-2xl eco-well space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[#CBD5CE]">
            <span>Ekilgan daraxtlar</span>
            <Trees className="w-3.5 h-3.5 text-[#6EE7B7]" />
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-white">
            <AnimatedMetricNumber value={totals?.treesPlanted ?? schools.reduce((s, sc) => s + (sc.treesPlanted || 0), 0)} />
          </div>
        </div>
        <div className="p-3.5 rounded-2xl eco-well space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[#CBD5CE]">
            <span>Tuman EcoCoin</span>
            <Coins className="w-3.5 h-3.5 text-[#FFD166]" />
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-[#FFD166]">
            <AnimatedMetricNumber value={totals?.totalEcoCoins ?? schools.reduce((s, sc) => s + (sc.totalCoins || 0), 0)} />
          </div>
        </div>
      </div>

      {/* 6-Month Series + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <Eco3DSurface tone="card" className="p-4 space-y-3">
          <h3 className="text-sm font-black text-white">So‘nggi 6 oylik dinamika</h3>
          {monthlySeries.length === 0 ? (
            <div className="py-6 text-center text-[#CBD5CE]">Ma'lumotlar yuklanmoqda...</div>
          ) : (
            <div className="space-y-2.5">
              {monthlySeries.map(m => (
                <div key={m.label} className="space-y-1">
                  <div className="flex justify-between font-mono tabular-nums text-[11px]">
                    <span className="font-bold text-white">{m.label}</span>
                    <span className="text-[#CBD5CE]">
                      Hisobot: <b className="text-white">{m.reports}</b> · Hal: <b className="text-[#6EE7B7]">{m.resolved}</b> · Media: <b className="text-[#7DD3FC]">{m.mediaApproved}</b>
                    </span>
                  </div>
                  <div className="h-2 rounded-full eco-glass-subtle overflow-hidden flex">
                    <div
                      className="h-full bg-[#529963]"
                      style={{ width: `${Math.min(100, (m.resolved / maxMonthlyVal) * 100)}%` }}
                    />
                    <div
                      className="h-full bg-[#38BDF8]"
                      style={{ width: `${Math.min(100, (m.mediaApproved / maxMonthlyVal) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Eco3DSurface>

        <Eco3DSurface tone="card" className="p-4 space-y-3">
          <h3 className="text-sm font-black text-white">Muammo toifalari kesimi</h3>
          {categoryBreakdown.length === 0 ? (
            <div className="py-6 text-center text-[#CBD5CE]">Toifalar bo‘yicha hisobotlar yo‘q.</div>
          ) : (
            <div className="space-y-2.5">
              {categoryBreakdown.map(c => (
                <div key={c.category} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-bold text-white">{c.label}</span>
                    <span className="font-mono font-black text-[#6EE7B7] tabular-nums">{c.count} ta</span>
                  </div>
                  <div className="h-2 rounded-full eco-glass-subtle overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#2D6A42] to-[#6EE7B7]"
                      style={{ width: `${Math.min(100, (c.count / maxCategoryVal) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Eco3DSurface>
      </div>

      {/* School Comparison Table */}
      <Eco3DSurface tone="card" className="p-4 space-y-3 text-xs">
        <h3 className="text-sm font-black text-white">Maktablar samaradorligi taqqoslanishi ({schools.length})</h3>
        <div className="overflow-x-auto rounded-xl border border-white/15">
          <table className="w-full text-left text-white">
            <thead className="sticky top-0 bg-black/65 backdrop-blur-md text-[10px] font-black uppercase text-[#CBD5CE] border-b border-white/15">
              <tr>
                <th className="px-3 py-2.5">Maktab</th>
                <th className="px-3 py-2.5 text-right">O‘quvchi</th>
                <th className="px-3 py-2.5 text-right">Daraxt</th>
                <th className="px-3 py-2.5 text-right">Tozalash</th>
                <th className="px-3 py-2.5 text-right">EcoCoin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {schools.map(s => (
                <tr key={s.id} className="hover:bg-white/5">
                  <td className="px-3 py-2.5 font-bold text-white">{s.name}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#CBD5CE]">
                    {s.registeredStudentsCount || s.studentsCount || 0}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#CBD5CE]">{s.treesPlanted || 0}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#CBD5CE]">{s.cleanupsCompleted || 0}</td>
                  <td className="px-3 py-2.5 text-right font-mono font-black text-[#FFD166] tabular-nums">
                    {(s.totalCoins || 0).toLocaleString()}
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
