import React, { useMemo, useState } from 'react';
import {
  Trophy,
  Building2,
  GraduationCap,
  Globe,
  Gift,
  Award,
  CheckCircle2,
  QrCode,
  Search,
} from 'lucide-react';
import {
  MonthlyAwardRecord,
  RegionalDistrictSummary,
  RosterStudentEntry,
  School,
} from '../../../types/eco';
import { VoucherVerifierPanel } from '../../shop/VoucherVerifierPanel';
import { CoordinatorChampionshipPanel } from '../../championship/CoordinatorChampionshipPanel';
import { ECO_PHOTOS } from '../../../utils/ecoPhotos';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
  EcoSectionHeader,
} from '../../common/Eco3DPrimitives';

interface RegionalChampionshipSectionProps {
  region: string;
  districts: RegionalDistrictSummary[];
  schools: School[];
  students: RosterStudentEntry[];
  monthlyAwards: MonthlyAwardRecord[];
  globalSearchQuery: string;
  onAwardChampionship: (payload: {
    region?: string;
    periodType: 'monthly' | 'yearly';
    category: 'district' | 'school' | 'student';
    targetId?: string;
    targetName: string;
    district?: string;
    rank: number;
    bonusCoins: number;
    prizeTitle: string;
  }) => Promise<{ success: boolean; award?: any; error?: string }>;
}

export const RegionalChampionshipSection: React.FC<RegionalChampionshipSectionProps> = ({
  region,
  districts,
  schools,
  students,
  monthlyAwards,
  globalSearchQuery,
  onAwardChampionship,
}) => {
  const [periodType, setPeriodType] = useState<'monthly' | 'yearly'>('monthly');
  const [activeTab, setActiveTab] = useState<'anti_cheat' | 'districts' | 'schools' | 'students' | 'awards'>('anti_cheat');
  const [search, setSearch] = useState('');
  const [awardModalTarget, setAwardModalTarget] = useState<{
    category: 'district' | 'school' | 'student';
    targetId?: string;
    targetName: string;
    district?: string;
    rank: number;
  } | null>(null);
  const [prizeTitle, setPrizeTitle] = useState("Viloyat Chempionati G'olibi");
  const [bonusCoins, setBonusCoins] = useState('1500');
  const [awarding, setAwarding] = useState(false);

  const q = (search || globalSearchQuery).trim().toLowerCase();

  // Compute scored rankings for monthly vs yearly
  const rankedDistricts = useMemo(() => {
    const mult = periodType === 'yearly' ? 1.15 : 1;
    return [...districts]
      .map(d => {
        const score = Math.round(
          ((d.resolvedReports * 35 + d.treesPlanted * 12 + Math.round(d.totalCoins / 10)) * mult)
        );
        return { ...d, champScore: score };
      })
      .filter(d => !q || d.district.toLowerCase().includes(q) || (d.coordinator?.fullName || '').toLowerCase().includes(q))
      .sort((a, b) => b.champScore - a.champScore);
  }, [districts, periodType, q]);

  const rankedSchools = useMemo(() => {
    return [...schools]
      .map(s => {
        const baseScore = (s.totalCoins || 0) + (s.treesPlanted || 0) * 20 + (s.cleanupsCompleted || 0) * 40;
        const score = periodType === 'yearly' ? Math.round(baseScore * 1.1) : baseScore;
        return { ...s, champScore: score };
      })
      .filter(
        s =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.district.toLowerCase().includes(q) ||
          (s.ambassadorName || '').toLowerCase().includes(q)
      )
      .sort((a, b) => b.champScore - a.champScore);
  }, [schools, periodType, q]);

  const rankedStudents = useMemo(() => {
    return [...students]
      .map(st => {
        const base =
          (st.ecoCoins || 0) + (st.reportsCount || 0) * 50 + (st.treesPlanted || 0) * 25;
        const score = periodType === 'yearly' ? (st.totalCoinsEarned || base) : base;
        return { ...st, champScore: score };
      })
      .filter(
        st =>
          !q ||
          st.fullName.toLowerCase().includes(q) ||
          st.schoolName.toLowerCase().includes(q) ||
          st.district.toLowerCase().includes(q)
      )
      .sort((a, b) => b.champScore - a.champScore);
  }, [students, periodType, q]);

  const regionalAwardHistory = useMemo(() => {
    return monthlyAwards.filter(
      a => !region || a.region?.toLowerCase() === region.toLowerCase()
    );
  }, [monthlyAwards, region]);

  const handleConfirmAward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardModalTarget || awarding) return;
    setAwarding(true);
    try {
      const res = await onAwardChampionship({
        region,
        periodType,
        category: awardModalTarget.category,
        targetId: awardModalTarget.targetId,
        targetName: awardModalTarget.targetName,
        district: awardModalTarget.district,
        rank: awardModalTarget.rank,
        bonusCoins: Math.max(50, Math.min(20000, Number(bonusCoins) || 500)),
        prizeTitle: prizeTitle.trim() || "Viloyat Chempionati G'olibi",
      });
      if (res.success) {
        setAwardModalTarget(null);
      }
    } finally {
      setAwarding(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 3D Championship Header */}
      <Eco3DSurface tone="vivid" className="text-white p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl eco-photo-frame shrink-0 overflow-hidden">
            <img
              src={ECO_PHOTOS.trophyCrest}
              alt={`${region} Chempionati`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-1 min-w-0">
            <EcoMetaLine
              items={[
                { label: region, accent: true },
                { label: 'Viloyat Ekologik Chempionati' },
              ]}
            />
            <h2 className="text-lg sm:text-2xl font-black tracking-tight text-white truncate">
              Tumanlar, Maktablar va O‘quvchilar Bellashuvi
            </h2>
            <p className="text-xs text-emerald-100/80 max-w-2xl">
              Oylik va yillik ko‘rsatkichlar bo‘yicha yetakchilarni aniqlang, rasmiy g‘oliblarni taqdirlang va sovrin vaucherlarini boshqaring.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 eco-well p-1 rounded-xl shrink-0 self-start lg:self-center">
          {(['monthly', 'yearly'] as const).map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriodType(p)}
              className={`px-4 py-2 min-h-[44px] rounded-lg text-xs font-black transition-all cursor-pointer ${
                periodType === p
                  ? 'eco-btn-neon eco-pressable'
                  : 'text-emerald-100/80 hover:text-white'
              }`}
            >
              {p === 'monthly' ? 'Oylik Natija' : 'Yillik Natija'}
            </button>
          ))}
        </div>
      </Eco3DSurface>

      {/* Sub-Navigation + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'anti_cheat' as const, label: 'Real Chempionat & Sardorlar', icon: Trophy },
            { id: 'districts' as const, label: 'Tumanlar Reytingi', icon: Globe },
            { id: 'schools' as const, label: 'Maktablar Reytingi', icon: Building2 },
            { id: 'students' as const, label: 'O‘quvchilar Reytingi', icon: GraduationCap },
            { id: 'awards' as const, label: 'G‘oliblar & Sovg‘alar', icon: Gift },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2.5 min-h-[44px] rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'eco-btn-neon'
                  : 'eco-glass-subtle text-emerald-100/75 hover:text-white'
              }`}
            >
              <t.icon className="w-4 h-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-emerald-300/70 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Reytingdan qidirish..."
            className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl eco-glass-input text-xs font-semibold outline-none"
          />
        </div>
      </div>

      {/* ANTI-CHEAT REAL REGIONAL CHAMPIONSHIP & SCHOOL CAPTAIN AWARDS */}
      {activeTab === 'anti_cheat' && (
        <CoordinatorChampionshipPanel
          roleScope="regional_coordinator"
          region={region}
        />
      )}

      {/* DISTRICTS LEADERBOARD */}
      {activeTab === 'districts' && (
        <div className="space-y-4">
          {rankedDistricts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {rankedDistricts.slice(0, 3).map((d, idx) => (
                <Eco3DSurface
                  key={d.district}
                  tone={idx === 0 ? 'vivid' : 'card'}
                  interactiveTilt
                  className={`p-4 space-y-2.5 ${idx === 0 ? '!border-amber-400/45' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black font-mono tabular-nums text-amber-300">#{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setAwardModalTarget({
                          category: 'district',
                          targetName: d.district,
                          district: d.district,
                          rank: idx + 1,
                        })
                      }
                      className="px-3 py-1.5 min-h-[44px] rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-[#00F5A0] text-[11px] font-black hover:bg-[#00F5A0] hover:text-[#03150D] transition-colors cursor-pointer"
                    >
                      Taqdirlash
                    </button>
                  </div>
                  <div>
                    <div className="text-base font-black text-white">{d.district}</div>
                    <div className="text-xs text-emerald-100/70">
                      Koordinator: {d.coordinator?.fullName || 'Tayinlanmagan'}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl eco-well text-center">
                    <div>
                      <div className="text-[10px] text-emerald-100/60">Ball</div>
                      <div className="text-xs font-black font-mono tabular-nums text-[#00F5A0]">
                        <AnimatedMetricNumber value={d.champScore} />
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-emerald-100/60">Maktab</div>
                      <div className="text-xs font-black font-mono tabular-nums text-white">
                        <AnimatedMetricNumber value={d.schoolsCount} />
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-emerald-100/60">Hal etildi</div>
                      <div className="text-xs font-black font-mono tabular-nums text-sky-300">
                        <AnimatedMetricNumber value={d.resolvedReports} />
                      </div>
                    </div>
                  </div>
                </Eco3DSurface>
              ))}
            </div>
          )}

          <Eco3DSurface tone="card" className="p-4 sm:p-5 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead className="sticky top-0 bg-[#041B12]/95 backdrop-blur-md text-emerald-100/75 border-b border-emerald-500/20">
                <tr className="text-[11px] font-bold uppercase">
                  <th className="py-2.5 pr-3">O‘rin</th>
                  <th className="py-2.5 px-3">Tuman / Shahar</th>
                  <th className="py-2.5 px-3">Koordinator</th>
                  <th className="py-2.5 px-3 text-right">Maktablar</th>
                  <th className="py-2.5 px-3 text-right">Hal etilgan</th>
                  <th className="py-2.5 px-3 text-right">EcoCoin</th>
                  <th className="py-2.5 pl-3 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10 text-xs text-emerald-100/85">
                {rankedDistricts.map((d, idx) => (
                  <tr key={d.district} className={idx < 3 ? 'bg-amber-500/5' : ''}>
                    <td className="py-3 pr-3 font-black font-mono tabular-nums text-amber-300">#{idx + 1}</td>
                    <td className="py-3 px-3 font-bold text-white">{d.district}</td>
                    <td className="py-3 px-3 text-emerald-100/75">
                      {d.coordinator?.fullName || 'Tayinlanmagan'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-white">{d.schoolsCount}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-sky-300 font-bold">
                      {d.resolvedReports}/{d.totalReports}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-black text-[#00F5A0]">
                      {d.totalCoins.toLocaleString()}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setAwardModalTarget({
                            category: 'district',
                            targetName: d.district,
                            district: d.district,
                            rank: idx + 1,
                          })
                        }
                        className="px-3 py-2 min-h-[44px] rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[#00F5A0] text-[11px] font-bold hover:bg-[#00F5A0] hover:text-[#03150D] transition-colors cursor-pointer"
                      >
                        Sovrin berish
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Eco3DSurface>
        </div>
      )}

      {/* SCHOOLS LEADERBOARD */}
      {activeTab === 'schools' && (
        <Eco3DSurface tone="card" className="p-4 sm:p-5 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead className="sticky top-0 bg-[#041B12]/95 backdrop-blur-md text-emerald-100/75 border-b border-emerald-500/20">
              <tr className="text-[11px] font-bold uppercase">
                <th className="py-2.5 pr-3">O‘rin</th>
                <th className="py-2.5 px-3">Maktab</th>
                <th className="py-2.5 px-3">Tuman</th>
                <th className="py-2.5 px-3">Sardor / Mas&apos;ul</th>
                <th className="py-2.5 px-3 text-right">Daraxtlar</th>
                <th className="py-2.5 px-3 text-right">Ball ({periodType === 'monthly' ? 'Oylik' : 'Yillik'})</th>
                <th className="py-2.5 pl-3 text-right">Taqdirlash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10 text-xs text-emerald-100/85">
              {rankedSchools.slice(0, 40).map((sc, idx) => (
                <tr key={sc.id} className={idx < 3 ? 'bg-emerald-500/5' : ''}>
                  <td className="py-3 pr-3 font-black font-mono tabular-nums text-amber-300">#{idx + 1}</td>
                  <td className="py-3 px-3 font-bold text-white">{sc.name}</td>
                  <td className="py-3 px-3 text-emerald-100/75">{sc.district}</td>
                  <td className="py-3 px-3 text-emerald-100/65">{sc.ambassadorName || '—'}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-white">{sc.treesPlanted || 0}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-black text-[#00F5A0]">
                    {sc.champScore.toLocaleString()}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setAwardModalTarget({
                          category: 'school',
                          targetId: sc.id,
                          targetName: sc.name,
                          district: sc.district,
                          rank: idx + 1,
                        })
                      }
                      className="px-3 py-2 min-h-[44px] rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[#00F5A0] text-[11px] font-bold hover:bg-[#00F5A0] hover:text-[#03150D] transition-colors cursor-pointer"
                    >
                      Taqdirlash
                    </button>
                  </td>
                </tr>
              ))}
              {rankedSchools.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-emerald-100/60">
                    Maktablar topilmadi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Eco3DSurface>
      )}

      {/* STUDENTS LEADERBOARD */}
      {activeTab === 'students' && (
        <Eco3DSurface tone="card" className="p-4 sm:p-5 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead className="sticky top-0 bg-[#041B12]/95 backdrop-blur-md text-emerald-100/75 border-b border-emerald-500/20">
              <tr className="text-[11px] font-bold uppercase">
                <th className="py-2.5 pr-3">O‘rin</th>
                <th className="py-2.5 px-3">O‘quvchi</th>
                <th className="py-2.5 px-3">Maktab & Tuman</th>
                <th className="py-2.5 px-3 text-right">Hisobotlar</th>
                <th className="py-2.5 px-3 text-right">EcoCoin</th>
                <th className="py-2.5 pl-3 text-right">Taqdirlash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10 text-xs text-emerald-100/85">
              {rankedStudents.slice(0, 40).map((st, idx) => (
                <tr key={st.uid} className={idx < 3 ? 'bg-emerald-500/5' : ''}>
                  <td className="py-3 pr-3 font-black font-mono tabular-nums text-amber-300">#{idx + 1}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={
                          st.avatarUrl && !st.avatarUrl.includes('dicebear.com')
                            ? st.avatarUrl
                            : ECO_PHOTOS.defaultAvatar
                        }
                        alt={st.fullName}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover border border-emerald-400/40 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-white">{st.fullName}</div>
                        <div className="text-[11px] text-emerald-100/65">{st.grade || 'Eco Qahramon'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-emerald-100/90">{st.schoolName}</div>
                    <div className="text-[11px] text-emerald-100/65">{st.district}</div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-white">{st.reportsCount || 0}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-black text-[#00F5A0]">
                    {st.ecoCoins.toLocaleString()}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setAwardModalTarget({
                          category: 'student',
                          targetId: st.uid,
                          targetName: st.fullName,
                          district: st.district,
                          rank: idx + 1,
                        })
                      }
                      className="px-3 py-2 min-h-[44px] rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[#00F5A0] text-[11px] font-bold hover:bg-[#00F5A0] hover:text-[#03150D] transition-colors cursor-pointer"
                    >
                      Sovg‘a berish
                    </button>
                  </td>
                </tr>
              ))}
              {rankedStudents.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-emerald-100/60">
                    O‘quvchilar topilmadi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Eco3DSurface>
      )}

      {/* AWARDS & VOUCHER VERIFIER */}
      {activeTab === 'awards' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3">
            <EcoSectionHeader
              eyebrow="Arxiv"
              title="Taqdirlangan G‘oliblar Tarixi"
              icon={Award}
              action={
                <span className="text-xs font-mono tabular-nums text-emerald-100/70">
                  {regionalAwardHistory.length} ta
                </span>
              }
            />

            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {regionalAwardHistory.map(aw => (
                <div
                  key={aw.id}
                  className="p-3.5 rounded-xl eco-well space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#00F5A0]">{aw.periodLabel}</span>
                    <span className="text-[11px] font-mono tabular-nums text-emerald-100/65">
                      {new Date(aw.awardedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-100/75">
                    {aw.district} · Taqdirladi: {aw.awardedByName}
                  </div>
                  {aw.topSchools?.map(ts => (
                    <div
                      key={`${aw.id}-${ts.id}`}
                      className="flex items-center justify-between text-xs pt-1 border-t border-emerald-500/15"
                    >
                      <span className="font-bold text-white">#{ts.rank} {ts.name}</span>
                      <span className="font-mono tabular-nums font-black text-amber-300">
                        +{ts.bonusCoins} ECO {ts.promoCode ? `· ${ts.promoCode}` : ''}
                      </span>
                    </div>
                  ))}
                  {aw.topAmbassadors?.map(ta => (
                    <div
                      key={`${aw.id}-${ta.id}`}
                      className="flex items-center justify-between text-xs pt-1 border-t border-emerald-500/15"
                    >
                      <span className="font-bold text-white">#{ta.rank} {ta.fullName}</span>
                      <span className="font-mono tabular-nums font-black text-amber-300">
                        +{ta.bonusCoins} ECO {ta.promoCode ? `· ${ta.promoCode}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
              {regionalAwardHistory.length === 0 && (
                <div className="py-10 text-center text-xs text-emerald-100/65">
                  Hozircha taqdirlangan g‘oliblar mavjud emas. Reyting jadvallaridan g‘oliblarni tanlab taqdirlang.
                </div>
              )}
            </div>
          </Eco3DSurface>

          <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3">
            <EcoSectionHeader
              eyebrow="QR Tekshiruv"
              title="Sovg‘a Vaucherlarini Tekshirish"
              icon={QrCode}
            />
            <VoucherVerifierPanel />
          </Eco3DSurface>
        </div>
      )}

      {/* AWARD MODAL */}
      {awardModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <Eco3DSurface tone="panel" className="w-full max-w-md p-5 shadow-2xl">
            <form onSubmit={handleConfirmAward} className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-300" />
                  <h3 className="text-base font-black text-white">G‘olibni Taqdirlash</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAwardModalTarget(null)}
                  className="min-h-[44px] px-3 rounded-xl text-xs font-bold text-emerald-100/75 hover:text-white cursor-pointer"
                >
                  Yopish
                </button>
              </div>

              <div className="p-3.5 rounded-2xl eco-well space-y-1">
                <div className="text-xs font-black text-[#00F5A0]">
                  #{awardModalTarget.rank}-o‘rin · {awardModalTarget.targetName}
                </div>
                <div className="text-[11px] text-emerald-100/70">
                  {awardModalTarget.district || region} · {periodType === 'monthly' ? 'Oylik Chempionat' : 'Yillik Chempionat'}
                </div>
              </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-emerald-100/85">Sovrin / Nominatsiya nomi</label>
                <input
                  type="text"
                  required
                  value={prizeTitle}
                  onChange={e => setPrizeTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input text-xs font-semibold outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-emerald-100/85">Mukofot EcoCoin miqdori</label>
                <input
                  type="number"
                  min={50}
                  max={20000}
                  required
                  value={bonusCoins}
                  onChange={e => setBonusCoins(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input text-xs font-mono tabular-nums font-bold outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setAwardModalTarget(null)}
                className="flex-1 py-2.5 min-h-[44px] rounded-xl eco-glass-subtle text-emerald-100/85 hover:text-white text-xs font-bold cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={awarding}
                className="flex-1 py-2.5 min-h-[44px] rounded-xl eco-btn-neon eco-pressable text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{awarding ? 'Saqlanmoqda...' : 'Tasdiqlash & Promo Kod'}</span>
              </button>
            </div>
          </form>
          </Eco3DSurface>
        </div>
      )}
    </div>
  );
};
