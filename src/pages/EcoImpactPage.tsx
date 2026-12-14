import React, { useEffect, useState, useMemo } from 'react';
import {
  TreePine,
  Trash2,
  Coins,
  Users,
  Globe,
  BarChart3,
  School as SchoolIcon,
  CheckCircle2,
  Camera,
  ShieldCheck,
} from 'lucide-react';
import { useEco } from '../context/EcoContext';
import { AnalyticsResponse } from '../types/eco';
import { UZBEKISTAN_REGIONS, UZBEKISTAN_DISTRICTS } from '../data/mockData';
import { AnimatedMetricNumber, Eco3DSurface, EcoMetaLine, EcoSectionHeader } from '../components/common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../utils/ecoPhotos';

export const EcoImpactPage: React.FC = () => {
  const { user, fetchAnalytics } = useEco();

  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<AnalyticsResponse | null>(null);

  const canChangeGeoFilter = user.role === 'super_admin' || user.role === 'moderator' || user.role === 'student' || user.role === 'sponsor';

  const availableDistricts = useMemo(() => {
    if (regionFilter === 'all' || !UZBEKISTAN_DISTRICTS[regionFilter]) return [];
    return UZBEKISTAN_DISTRICTS[regionFilter];
  }, [regionFilter]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchAnalytics({
      region: regionFilter !== 'all' ? regionFilter : undefined,
      district: districtFilter !== 'all' ? districtFilter : undefined,
      category: categoryFilter !== 'all' ? categoryFilter : undefined,
    })
      .then(res => {
        if (mounted && res) setData(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [regionFilter, districtFilter, categoryFilter, fetchAnalytics]);

  const totals = data?.totals;
  const monthlySeries = data?.monthlySeries || [];
  const maxSeriesVal = Math.max(
    1,
    ...monthlySeries.map(m => Math.max(m.reports || 0, m.resolved || 0, m.mediaApproved || 0))
  );

  const categoryBreakdown = data?.categoryBreakdown || [];
  const maxCatVal = Math.max(1, ...categoryBreakdown.map(c => c.count || 0));

  const statCards = [
    {
      label: 'Ekilgan Daraxtlar',
      num: totals?.treesPlanted ?? 0,
      suffix: '',
      displayOverride: null as string | null,
      icon: TreePine,
      variant: 'green' as const,
    },
    {
      label: 'Hal Etilgan Muammolar',
      num: totals?.reportsResolved ?? 0,
      suffix: ` / ${totals?.reportsTotal ?? 0}`,
      displayOverride: null as string | null,
      icon: CheckCircle2,
      variant: 'crimson' as const,
    },
    {
      label: 'Tasdiqlangan Medialar',
      num: totals?.mediaApproved ?? 0,
      suffix: '',
      displayOverride: null as string | null,
      icon: Camera,
      variant: 'charcoal' as const,
    },
    {
      label: 'Jami EcoCoin Aylanma',
      num: totals?.totalEcoCoins ?? 0,
      suffix: ' ECO',
      displayOverride: null as string | null,
      icon: Coins,
      variant: 'brown' as const,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 pb-24 space-y-3.5 text-[#1C1917]">
      {/* 3D Analytics Hero */}
      <Eco3DSurface variant="charcoal" className="relative overflow-hidden rounded-2xl p-3 sm:p-4 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3 max-w-2xl">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-[#8B5A3C]/60 overflow-hidden shrink-0">
              <img
                src={ECO_PHOTOS.riverSensor}
                alt="Eco Impact Analitika"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-0.5 min-w-0">
              <EcoMetaLine
                items={[data?.scopeLabel || 'Haqiqiy Ekologik Statistika', 'Real-time Baza', `${totals?.schools ?? 0} maktab`]}
                className="text-[#E06A59]"
              />
              <h1 className="font-display text-lg sm:text-2xl font-black tracking-tight text-white">
                Eco <span className="text-[#6EE7B7]">Impact</span> Analitika
              </h1>
              <p className="text-[11px] sm:text-xs text-[#D6CEC5] leading-snug">
                Barcha ko‘rsatkichlar foydalanuvchi rolingiz va vakolat doirangizga mos ravishda yagona bazadan real vaqtda hisoblanadi.
              </p>
            </div>
          </div>
        </div>
      </Eco3DSurface>

      {/* Filters */}
      <div className="p-3 sm:p-3.5 bg-[#1E1916]/94 border border-[#8B5A3C]/45 shadow-md rounded-2xl flex flex-wrap items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-2 text-xs font-bold text-[#D6CEC5]">
          <ShieldCheck className="w-4 h-4 text-[#6EE7B7]" />
          <span>Ko‘rish doirasi: <b className="text-white">{data?.scopeLabel || user.region}</b></span>
        </div>
        <div className="flex flex-wrap gap-2">
          {canChangeGeoFilter && (
            <>
              <select
                value={regionFilter}
                onChange={e => {
                  setRegionFilter(e.target.value);
                  setDistrictFilter('all');
                }}
                className="px-3 py-2 min-h-[40px] rounded-xl bg-[#2C2420] border border-[#8B5A3C]/50 text-white text-xs font-bold outline-none"
              >
                <option value="all" className="bg-[#1E1916] text-white">Barcha viloyatlar</option>
                {UZBEKISTAN_REGIONS.map(r => (
                  <option key={r} value={r} className="bg-[#1E1916] text-white">{r}</option>
                ))}
              </select>
              {availableDistricts.length > 0 && (
                <select
                  value={districtFilter}
                  onChange={e => setDistrictFilter(e.target.value)}
                  className="px-3 py-2 min-h-[40px] rounded-xl bg-[#2C2420] border border-[#8B5A3C]/50 text-white text-xs font-bold outline-none"
                >
                  <option value="all" className="bg-[#1E1916] text-white">Barcha tumanlar</option>
                  {availableDistricts.map(d => (
                    <option key={d} value={d} className="bg-[#1E1916] text-white">{d}</option>
                  ))}
                </select>
              )}
            </>
          )}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-2 min-h-[40px] rounded-xl bg-[#2C2420] border border-[#8B5A3C]/50 text-white text-xs font-bold outline-none"
          >
            <option value="all" className="bg-[#1E1916] text-white">Barcha muammo toifalari</option>
            <option value="waste" className="bg-[#1E1916] text-white">Chiqindilar</option>
            <option value="water" className="bg-[#1E1916] text-white">Suv ifloslanishi</option>
            <option value="deforestation" className="bg-[#1E1916] text-white">Daraxt kesilishi</option>
            <option value="air" className="bg-[#1E1916] text-white">Havo ifloslanishi</option>
            <option value="greening_needed" className="bg-[#1E1916] text-white">Ko&apos;kalamzorlashtirish</option>
            <option value="electrical_hazard" className="bg-[#1E1916] text-white">Elektr xavfi</option>
            <option value="chemical_hazard" className="bg-[#1E1916] text-white">Kimyoviy xavf</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {statCards.map((stat, idx) => (
          <Eco3DSurface
            key={idx}
            variant={stat.variant}
            interactiveTilt
            className="p-3 sm:p-3.5 rounded-xl space-y-1.5 text-white"
          >
            <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/20 text-white flex items-center justify-center">
              <stat.icon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10.5px] font-bold text-white/80 uppercase tracking-wider">{stat.label}</div>
              <div className="text-lg sm:text-xl font-black text-white mt-0.5">
                {loading ? '...' : <AnimatedMetricNumber value={stat.num} suffix={stat.suffix} />}
              </div>
            </div>
          </Eco3DSurface>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Monthly Trend */}
        <Eco3DSurface variant="card" className="lg:col-span-7 rounded-2xl p-3 sm:p-4 space-y-3 border-t-4 border-t-[#2D6A42]">
          <EcoSectionHeader
            variant="charcoal"
            eyebrow="Dinamik grafik"
            title="Oylik Faollik Dinamikasi"
            subtitle="Yuborilgan va hal etilgan hisobotlar"
            icon={<BarChart3 className="w-4 h-4" />}
          />

          {monthlySeries.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-xs text-[#5C554E] eco-well rounded-xl">
              Oylik dinamika uchun ma&apos;lumotlar shakllanmoqda
            </div>
          ) : (
            <div className="h-40 flex items-end gap-2.5 px-3 pt-3 pb-2 eco-well rounded-xl">
              {monthlySeries.map((m, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full h-32 flex items-end justify-center gap-1">
                    <div
                      title={`Jami hisobotlar: ${m.reports}`}
                      style={{ height: `${Math.max(8, Math.round((m.reports / maxSeriesVal) * 100))}%` }}
                      className="w-3 bg-[#B84233]/75 rounded-t-md"
                    />
                    <div
                      title={`Hal etilgan: ${m.resolved}`}
                      style={{ height: `${Math.max(8, Math.round((m.resolved / maxSeriesVal) * 100))}%` }}
                      className="w-3 bg-[#2D6A42] rounded-t-md shadow-sm"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-[#5C554E] uppercase">{m.label}</span>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5 pt-1 text-xs tabular-nums">
            <div className="p-2.5 rounded-xl bg-[#2D6A42] text-white">
              <div className="text-white/80 text-[11px]">Maktablar</div>
              <div className="font-black text-base text-white flex items-center gap-1.5 mt-0.5">
                <SchoolIcon className="w-4 h-4 text-[#6EE7B7]" /> <AnimatedMetricNumber value={totals?.schools ?? 0} />
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#6D442B] text-white">
              <div className="text-white/80 text-[11px]">O&apos;quvchilar</div>
              <div className="font-black text-base text-white flex items-center gap-1.5 mt-0.5">
                <Users className="w-4 h-4 text-[#FCD34D]" /> <AnimatedMetricNumber value={totals?.students ?? 0} />
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#1E1916] text-white">
              <div className="text-white/80 text-[11px]">Eko-Elchilar</div>
              <div className="font-black text-base text-white flex items-center gap-1.5 mt-0.5">
                <Trash2 className="w-4 h-4 text-[#E06A59]" /> <AnimatedMetricNumber value={totals?.ambassadors ?? 0} />
              </div>
            </div>
          </div>
        </Eco3DSurface>

        {/* Category Breakdown */}
        <Eco3DSurface variant="card" className="lg:col-span-5 rounded-2xl p-3 sm:p-4 space-y-3 border-t-4 border-t-[#B84233]">
          <EcoSectionHeader
            variant="charcoal"
            eyebrow="Statistik kesim"
            title="Muammo Toifalari Kesimi"
            icon={<Globe className="w-5 h-5" />}
          />
          <div className="space-y-2.5">
            {categoryBreakdown.length === 0 ? (
              <div className="text-xs text-[#5C554E] py-8 text-center eco-well rounded-2xl">Ma&apos;lumot topilmadi</div>
            ) : (
              categoryBreakdown.map((cat, idx) => {
                const barCls = idx % 3 === 0 ? 'from-[#2D6A42] to-[#529963]' : idx % 3 === 1 ? 'from-[#B84233] to-[#E06A59]' : 'from-[#6D442B] to-[#8B5A3C]';
                return (
                  <div key={cat.category} className="space-y-1.5 p-2.5 rounded-xl eco-well">
                    <div className="flex justify-between text-xs font-bold tabular-nums text-[#1C1917]">
                      <span>{cat.label}</span>
                      <span className="text-[#2D6A42]">{cat.count} ta</span>
                    </div>
                    <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-[#6D442B]/15">
                      <div
                        className={`h-full bg-gradient-to-r ${barCls} rounded-full`}
                        style={{ width: `${Math.max(4, Math.round((cat.count / maxCatVal) * 100))}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Eco3DSurface>
      </div>

      {/* Regional Performance Table */}
      {(data?.regionPerformance?.length || 0) > 0 && (
        <div className="eco-glass-card rounded-2xl overflow-hidden border-t-4 border-t-[#6D442B]">
          <div className="p-3.5 sm:p-4 bg-[#1E1916] text-white flex items-center justify-between">
            <h3 className="text-base sm:text-lg font-black text-white tracking-tight">Viloyatlar Bo‘yicha Samaradorlik</h3>
            <span className="text-[11px] font-bold text-[#FCD34D]">{data?.regionPerformance.length} hudud</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="sticky top-0 z-10 bg-[#2C2420] text-[#D6CEC5] uppercase text-[10px] font-black border-b border-[#8B5A3C]/40">
                <tr>
                  <th className="py-3 px-4 sm:px-5">Viloyat</th>
                  <th className="py-3 px-4 text-center">Maktablar</th>
                  <th className="py-3 px-4 text-center">O&apos;quvchilar</th>
                  <th className="py-3 px-4 text-center">Hal Etilgan / Jami</th>
                  <th className="py-3 px-4 sm:px-5 text-right">EcoCoin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#6D442B]/15">
                {data?.regionPerformance.map(r => (
                  <tr key={r.region} className="hover:bg-[#FAF5EE] transition-colors">
                    <td className="py-3 px-4 sm:px-5 font-bold text-[#1C1917]">{r.region}</td>
                    <td className="py-3 px-4 text-center text-[#5C554E] font-semibold">{r.schools}</td>
                    <td className="py-3 px-4 text-center text-[#5C554E] font-semibold">{r.students}</td>
                    <td className="py-3 px-4 text-center text-[#2D6A42] font-bold">
                      {r.resolved} / {r.reports}
                    </td>
                    <td className="py-3 px-4 sm:px-5 text-right font-mono font-black text-[#B84233]">
                      {r.coins.toLocaleString()} ECO
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
