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
      color: 'text-[#3F7950]',
    },
    {
      label: 'Hal Etilgan Muammolar',
      num: totals?.reportsResolved ?? 0,
      suffix: ` / ${totals?.reportsTotal ?? 0}`,
      displayOverride: null as string | null,
      icon: CheckCircle2,
      color: 'text-[#54AFA0]',
    },
    {
      label: 'Tasdiqlangan Medialar',
      num: totals?.mediaApproved ?? 0,
      suffix: '',
      displayOverride: null as string | null,
      icon: Camera,
      color: 'text-[#69A96B]',
    },
    {
      label: 'Jami EcoCoin Aylanma',
      num: totals?.totalEcoCoins ?? 0,
      suffix: ' ECO',
      displayOverride: null as string | null,
      icon: Coins,
      color: 'text-[#D6A83E]',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 pb-24 space-y-3.5 text-[#26352A]">
      {/* 3D Analytics Hero */}
      <Eco3DSurface variant="vivid" className="relative overflow-hidden rounded-2xl p-3 sm:p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3 max-w-2xl">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl eco-photo-frame shrink-0">
              <img
                src={ECO_PHOTOS.riverSensor}
                alt="Eco Impact Analitika"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-0.5 min-w-0">
              <EcoMetaLine
                items={[data?.scopeLabel || 'Haqiqiy Ekologik Statistika', 'Real-time Baza', `${totals?.schools ?? 0} maktab`]}
                className="text-[#3F7950]"
              />
              <h1 className="font-display text-lg sm:text-2xl font-black tracking-tight text-[#26352A]">
                Eco <span className="text-[#3F7950]">Impact</span> Analitika
              </h1>
              <p className="text-[11px] sm:text-xs text-[#73776C] leading-snug">
                Barcha ko‘rsatkichlar foydalanuvchi rolingiz va vakolat doirangizga mos ravishda yagona bazadan real vaqtda hisoblanadi.
              </p>
            </div>
          </div>
        </div>
      </Eco3DSurface>

      {/* Filters */}
      <div className="p-3.5 sm:p-4 eco-glass-card rounded-2xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#73776C]">
          <ShieldCheck className="w-4 h-4 text-[#3F7950]" />
          <span>Ko‘rish doirasi: <b className="text-[#26352A]">{data?.scopeLabel || user.region}</b></span>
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
                className="px-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs font-bold outline-none"
              >
                <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Barcha viloyatlar</option>
                {UZBEKISTAN_REGIONS.map(r => (
                  <option key={r} value={r} className="bg-[#F5F1E7] text-[#26352A]">{r}</option>
                ))}
              </select>
              {availableDistricts.length > 0 && (
                <select
                  value={districtFilter}
                  onChange={e => setDistrictFilter(e.target.value)}
                  className="px-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs font-bold outline-none"
                >
                  <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Barcha tumanlar</option>
                  {availableDistricts.map(d => (
                    <option key={d} value={d} className="bg-[#F5F1E7] text-[#26352A]">{d}</option>
                  ))}
                </select>
              )}
            </>
          )}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs font-bold outline-none"
          >
            <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Barcha muammo toifalari</option>
            <option value="waste" className="bg-[#F5F1E7] text-[#26352A]">Chiqindilar</option>
            <option value="water" className="bg-[#F5F1E7] text-[#26352A]">Suv ifloslanishi</option>
            <option value="deforestation" className="bg-[#F5F1E7] text-[#26352A]">Daraxt kesilishi</option>
            <option value="air" className="bg-[#F5F1E7] text-[#26352A]">Havo ifloslanishi</option>
            <option value="greening_needed" className="bg-[#F5F1E7] text-[#26352A]">Ko&apos;kalamzorlashtirish</option>
            <option value="electrical_hazard" className="bg-[#F5F1E7] text-[#26352A]">Elektr xavfi</option>
            <option value="chemical_hazard" className="bg-[#F5F1E7] text-[#26352A]">Kimyoviy xavf</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {statCards.map((stat, idx) => (
          <Eco3DSurface
            key={idx}
            variant="card"
            interactiveTilt
            className="p-3 sm:p-3.5 rounded-xl space-y-1.5"
          >
            <div className={`w-8 h-8 rounded-lg eco-well ${stat.color} flex items-center justify-center`}>
              <stat.icon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10.5px] font-bold text-[#73776C] uppercase tracking-wider">{stat.label}</div>
              <div className="text-lg sm:text-xl font-black text-[#26352A] mt-0.5">
                {loading ? '...' : <AnimatedMetricNumber value={stat.num} suffix={stat.suffix} />}
              </div>
            </div>
          </Eco3DSurface>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Monthly Trend */}
        <Eco3DSurface variant="panel" className="lg:col-span-7 rounded-2xl p-3 sm:p-4 space-y-3">
          <EcoSectionHeader
            eyebrow="Dinamik grafik"
            title="Oylik Faollik Dinamikasi"
            subtitle="Yuborilgan va hal etilgan hisobotlar"
            icon={<BarChart3 className="w-4 h-4" />}
          />

          {monthlySeries.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-xs text-[#73776C] eco-well rounded-xl">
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
                      className="w-3 bg-[#69A96B]/45 rounded-t-md"
                    />
                    <div
                      title={`Hal etilgan: ${m.resolved}`}
                      style={{ height: `${Math.max(8, Math.round((m.resolved / maxSeriesVal) * 100))}%` }}
                      className="w-3 bg-[#3F7950] rounded-t-md shadow-sm"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-[#73776C] uppercase">{m.label}</span>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 pt-2 text-xs tabular-nums">
            <div className="p-3 rounded-xl eco-well">
              <div className="text-[#73776C]">Maktablar</div>
              <div className="font-black text-base text-[#26352A] flex items-center gap-1.5 mt-0.5">
                <SchoolIcon className="w-4 h-4 text-[#3F7950]" /> <AnimatedMetricNumber value={totals?.schools ?? 0} />
              </div>
            </div>
            <div className="p-3 rounded-xl eco-well">
              <div className="text-[#73776C]">O&apos;quvchilar</div>
              <div className="font-black text-base text-[#26352A] flex items-center gap-1.5 mt-0.5">
                <Users className="w-4 h-4 text-[#54AFA0]" /> <AnimatedMetricNumber value={totals?.students ?? 0} />
              </div>
            </div>
            <div className="p-3 rounded-xl eco-well">
              <div className="text-[#73776C]">Eko-Elchilar</div>
              <div className="font-black text-base text-[#26352A] flex items-center gap-1.5 mt-0.5">
                <Trash2 className="w-4 h-4 text-[#D6A83E]" /> <AnimatedMetricNumber value={totals?.ambassadors ?? 0} />
              </div>
            </div>
          </div>
        </Eco3DSurface>

        {/* Category Breakdown */}
        <Eco3DSurface variant="panel" className="lg:col-span-5 rounded-2xl p-3 sm:p-4 space-y-3">
          <EcoSectionHeader
            eyebrow="Statistik kesim"
            title="Muammo Toifalari Kesimi"
            icon={<Globe className="w-5 h-5" />}
          />
          <div className="space-y-3">
            {categoryBreakdown.length === 0 ? (
              <div className="text-xs text-[#73776C] py-8 text-center eco-well rounded-2xl">Ma&apos;lumot topilmadi</div>
            ) : (
              categoryBreakdown.map(cat => (
                <div key={cat.category} className="space-y-1.5 p-2.5 rounded-xl eco-well">
                  <div className="flex justify-between text-xs font-bold tabular-nums text-[#26352A]">
                    <span>{cat.label}</span>
                    <span className="text-[#3F7950]">{cat.count} ta</span>
                  </div>
                  <div className="w-full h-2 bg-[#E8DCC5] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#3F7950] to-[#69A96B] rounded-full"
                      style={{ width: `${Math.max(4, Math.round((cat.count / maxCatVal) * 100))}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Eco3DSurface>
      </div>

      {/* Regional Performance Table */}
      {(data?.regionPerformance?.length || 0) > 0 && (
        <div className="eco-glass-card rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#3F7950]/15">
            <h3 className="text-base sm:text-lg font-black text-[#26352A] tracking-tight">Viloyatlar Bo‘yicha Samaradorlik</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="sticky top-0 z-10 bg-[#E8DCC5]/90 backdrop-blur-xl text-[#73776C] uppercase text-[10px] font-black border-b border-[#3F7950]/15">
                <tr>
                  <th className="py-3 px-4 sm:px-5">Viloyat</th>
                  <th className="py-3 px-4 text-center">Maktablar</th>
                  <th className="py-3 px-4 text-center">O&apos;quvchilar</th>
                  <th className="py-3 px-4 text-center">Hal Etilgan / Jami</th>
                  <th className="py-3 px-4 sm:px-5 text-right">EcoCoin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3F7950]/12">
                {data?.regionPerformance.map(r => (
                  <tr key={r.region} className="hover:bg-[#EAF3EC]/60 transition-colors">
                    <td className="py-3 px-4 sm:px-5 font-bold text-[#26352A]">{r.region}</td>
                    <td className="py-3 px-4 text-center text-[#73776C]">{r.schools}</td>
                    <td className="py-3 px-4 text-center text-[#73776C]">{r.students}</td>
                    <td className="py-3 px-4 text-center text-[#3F7950] font-bold">
                      {r.resolved} / {r.reports}
                    </td>
                    <td className="py-3 px-4 sm:px-5 text-right font-mono font-black text-[#8B6545]">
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
