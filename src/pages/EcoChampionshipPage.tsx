import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Trophy,
  Award,
  Medal,
  Search,
  Building2,
  Globe,
  MapPin,
  Clock,
  Zap,
  Lock,
  ShieldCheck,
  Users,
  Trees,
  CheckCircle2,
  RefreshCw,
  Crown,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../context/EcoContext';
import {
  CompetitionLevel,
  ChampionshipLiveResponse,
  ChampionshipSchoolEntry,
  ChampionshipStudentEntry,
} from '../types/eco';
import { resolveMediaUrl } from '../utils/api';
import { useLiveCountdown } from '../utils/countdown';
import homeChampionshipCupImg from '../assets/images/home_championship_cup_1795602397115.jpg';
import ecoMedalPodiumImg from '../assets/images/eco_medal_podium_3d_1796305334451.jpg';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
} from '../components/common/Eco3DPrimitives';

const getInitials = (name: string) =>
  String(name || 'E')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'E';

export const EcoChampionshipPage: React.FC = () => {
  const {
    user,
    schools,
    liveMetrics,
    monthlyAwards,
    championshipMeta,
    liveSyncVersion,
    fetchChampionshipLive,
    triggerHaptic,
    setActiveTab,
  } = useEco();

  const [activeLevel, setActiveLevel] = useState<CompetitionLevel>('district');
  const [activeEntity, setActiveEntity] = useState<'schools' | 'students'>('schools');
  const [searchQuery, setSearchQuery] = useState('');

  const registeredRegion = (user.region || 'Toshkent shahri').trim();
  const registeredDistrict = (user.district || '').trim();
  const registeredSchoolName =
    user.schoolName && user.schoolName !== 'Maktab kiritilmagan'
      ? user.schoolName
      : "Maktab biriktirilmagan";

  const [liveData, setLiveData] = useState<ChampionshipLiveResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showArchiveModal, setShowArchiveModal] = useState<boolean>(false);

  const canAccessChampionship = ['school_admin', 'district_coordinator', 'regional_coordinator', 'super_admin'].includes(user.role);

  const loadChampionship = useCallback(async (silent = false) => {
    if (!canAccessChampionship) {
      setLoading(false);
      return;
    }
    if (!silent) setLoading(true);
    try {
      const data = await fetchChampionshipLive({
        level: activeLevel,
        entity: activeEntity,
        region: activeLevel === 'national' ? undefined : registeredRegion,
        district: activeLevel === 'district' ? registeredDistrict || undefined : undefined,
      });
      if (data) {
        setLiveData(data);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [canAccessChampionship, activeLevel, activeEntity, registeredRegion, registeredDistrict, fetchChampionshipLive]);

  useEffect(() => {
    loadChampionship(false);
  }, [loadChampionship]);

  useEffect(() => {
    if (liveSyncVersion > 0 && canAccessChampionship) {
      loadChampionship(true);
    }
  }, [liveSyncVersion, canAccessChampionship, loadChampionship]);

  const eligibility = liveData?.eligibility || championshipMeta;
  const stageSchedule = eligibility?.stageSchedule || {
    district: { cycleLabel: '1 oyda 1 marta', periodKey: 'Oylik', daysRemaining: 0, hoursRemaining: 0, minutesRemaining: 0, secondsRemaining: 0 },
    regional: { cycleLabel: '3 oyda 1 marta', periodKey: 'Choraklik', daysRemaining: 0, hoursRemaining: 0, minutesRemaining: 0, secondsRemaining: 0 },
    national: { cycleLabel: '3 oyda 1 marta', periodKey: 'Choraklik', daysRemaining: 0, hoursRemaining: 0, minutesRemaining: 0, secondsRemaining: 0 },
  };
  const currentStageSchedule = stageSchedule[activeLevel];
  const stageCountdown = useLiveCountdown({
    endsAt: currentStageSchedule.endsAt,
    serverNow: liveData?.serverNow || currentStageSchedule.serverNow,
    fallbackDays: currentStageSchedule.daysRemaining,
    fallbackHours: currentStageSchedule.hoursRemaining,
    fallbackMinutes: currentStageSchedule.minutesRemaining,
    fallbackSeconds: currentStageSchedule.secondsRemaining,
    onExpire: () => loadChampionship(true),
  });
  const isRegionalLocked = activeLevel === 'regional' && Boolean(liveData?.locked || (eligibility && !eligibility.regionalUnlocked));

  const filteredSchools: ChampionshipSchoolEntry[] = useMemo(() => {
    const list = liveData?.schools || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q)
    );
  }, [liveData, searchQuery]);

  const filteredStudents: ChampionshipStudentEntry[] = useMemo(() => {
    const list = liveData?.students || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.schoolName.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q)
    );
  }, [liveData, searchQuery]);

  const activeItems = activeEntity === 'schools' ? filteredSchools : filteredStudents;
  const top3 = activeItems.slice(0, 3);
  const restItems = activeItems.slice(3, 25);

  const myOwnSchoolEntry = useMemo(() => {
    if (activeEntity !== 'schools') return null;
    return filteredSchools.find((s) => s.isMine || (user.schoolId && s.id === user.schoolId)) || null;
  }, [activeEntity, filteredSchools, user.schoolId]);

  const myOwnStudentEntry = useMemo(() => {
    if (activeEntity !== 'students') return null;
    return filteredStudents.find((s) => s.isMe || s.uid === user.uid) || null;
  }, [activeEntity, filteredStudents, user.uid]);

  const totalSchoolsDisplay = liveData?.totals?.schoolsCount ?? schools.length;
  const totalStudentsDisplay = liveData?.totals?.studentsCount ?? liveMetrics.totalUsers;
  const recentWinners = liveData?.recentWinners?.length ? liveData.recentWinners : monthlyAwards;

  const podiumOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3;

  if (!canAccessChampionship) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 pb-24">
        <div className="rounded-3xl eco-glass-panel p-6 sm:p-8 text-center text-white space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#6D442B]/55 border border-[#FFD166]/45 text-[#FFD166] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="font-display text-xl font-black text-white">
            Chempionat bo‘limi koordinatorlar kabinetiga ko‘chirildi
          </h2>
          <p className="text-xs sm:text-sm text-[#CBD5CE] leading-relaxed">
            Maktablararo 3 bosqichli chempionat faqat maktab sardori, tuman va viloyat koordinatorlari kabinetida boshqariladi. Siz o‘z reytingingizni Musobaqalar bo‘limida kuzatishingiz mumkin.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('rating')}
            className="px-6 py-3 min-h-[44px] rounded-xl eco-btn-neon text-xs cursor-pointer"
          >
            Musobaqalar bo‘limiga o‘tish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="tv-container mx-auto px-3 sm:px-5 py-3 sm:py-4 space-y-3.5 pb-24 md:pb-8 text-white eco-perf-section">
      {/* 1. Premium Nature Arena Header */}
      <Eco3DSurface variant="charcoal" className="p-3 sm:p-4 text-white">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 max-w-2xl">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-[#8B5A3C]/60 overflow-hidden shrink-0">
              <img
                src={homeChampionshipCupImg}
                alt="Chempionat Kubogi"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-0.5 min-w-0">
              <EcoMetaLine items={['EcoHero Milliy Chempionati', 'Jonli']} className="text-[#E06A59]" />
              <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-balance text-white">
                3 Bosqichli <span className="text-[#6EE7B7]">Ekologik Liga</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-[#CBD5CE] leading-snug">
                Tuman <span className="text-[#6EE7B7] font-semibold">oylik</span>, Viloyat va Respublika{' '}
                <span className="text-[#FCD34D] font-semibold">3 oylik</span> bosqich. Viloyatga faqat TOP-3 g&apos;oliblar chiqadi.
              </p>
            </div>
          </div>

          {/* Live Stage Countdown + Real Totals */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 shrink-0">
            <div className="col-span-2 sm:col-span-1 p-2 sm:p-2.5 rounded-xl bg-[#B84233]/85 border border-[#E06A59]/45 text-center text-white">
              <div className="flex items-center justify-center gap-1 text-[10px] text-white/90">
                <Clock className="w-3 h-3 text-white" />
                <span>Tugashiga</span>
              </div>
              <div className="text-xs sm:text-sm font-extrabold font-mono tabular-nums text-white mt-0.5 whitespace-nowrap">
                {stageCountdown.days}k {String(stageCountdown.hours).padStart(2, '0')}s{' '}
                {String(stageCountdown.minutes).padStart(2, '0')}d{' '}
                <span className="text-[#FCD34D]">{String(stageCountdown.seconds).padStart(2, '0')}</span>
              </div>
              <div className="text-[9.5px] text-white/80 mt-0.5">{currentStageSchedule.cycleLabel}</div>
            </div>
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#2D6A42]/85 border border-[#6EE7B7]/35 text-center text-white">
              <div className="text-[10px] text-white/85">Maktablar</div>
              <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-white mt-0.5">
                <AnimatedMetricNumber value={totalSchoolsDisplay} />
              </div>
              {typeof liveData?.totals?.allPlatformSchools === 'number' &&
                liveData.totals.allPlatformSchools > totalSchoolsDisplay && (
                  <div className="text-[9.5px] text-white/80 tabular-nums mt-0.5">
                    Jami: {liveData.totals.allPlatformSchools.toLocaleString()}
                  </div>
                )}
            </div>
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#6D442B]/85 border border-[#B58A60]/45 text-center text-white">
              <div className="text-[10px] text-white/85">Qatnashchilar</div>
              <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#FCD34D] mt-0.5">
                <AnimatedMetricNumber value={totalStudentsDisplay} />
              </div>
              {typeof liveData?.totals?.allPlatformUsers === 'number' &&
                liveData.totals.allPlatformUsers > totalStudentsDisplay && (
                  <div className="text-[9.5px] text-white/80 tabular-nums mt-0.5">
                    Jami: {liveData.totals.allPlatformUsers.toLocaleString()}
                  </div>
                )}
            </div>
          </div>
        </div>
      </Eco3DSurface>

      {/* 2. Interactive 3-Stage Selector with Schedule Cadence */}
      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          {
            id: 'district' as CompetitionLevel,
            label: 'Tuman bosqichi',
            cycle: '1 oyda 1 marta',
            icon: MapPin,
            locked: false,
            activeClass: 'eco-btn-neon border-[#2D6A42]',
          },
          {
            id: 'regional' as CompetitionLevel,
            label: 'Viloyat bosqichi',
            cycle: '3 oyda 1 marta',
            icon: Building2,
            locked: Boolean(eligibility && !eligibility.regionalUnlocked),
            activeClass: 'eco-btn-crimson border-[#B84233]',
          },
          {
            id: 'national' as CompetitionLevel,
            label: 'Respublika',
            cycle: '3 oyda 1 marta',
            icon: Globe,
            locked: false,
            activeClass: 'eco-btn-brown border-[#6D442B]',
          },
        ].map((stage) => {
          const Icon = stage.icon;
          const isActive = activeLevel === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setActiveLevel(stage.id);
              }}
              className={`min-h-[50px] p-2 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                isActive
                  ? stage.activeClass
                  : 'eco-glass-card text-white hover:border-[#6EE7B7]/45'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-[#6EE7B7]'}`} />
                {stage.locked && (
                  <Lock className={`w-3 h-3 shrink-0 ${isActive ? 'text-white' : 'text-[#E06A59]'}`} />
                )}
              </div>
              <div>
                <div className="text-[11px] sm:text-xs font-extrabold leading-tight truncate">{stage.label}</div>
                <div className={`text-[9.5px] font-semibold mt-0.5 truncate ${isActive ? 'text-white/85' : 'text-[#CBD5CE]'}`}>
                  {stage.cycle}
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* 3. Main Content: Filters + Live Podium & Leaderboard */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Registered School Territory & Rules Panel */}
        <aside className="lg:col-span-4 space-y-3">
          <Eco3DSurface variant="card" className="p-3 sm:p-4 space-y-3 text-white">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/15">
              <h2 className="text-xs sm:text-sm font-extrabold text-white">Sizning maktabingiz hududi</h2>
              <button
                type="button"
                onClick={() => loadChampionship(false)}
                className="min-h-[34px] px-2.5 py-1 rounded-lg eco-glass-subtle text-[11px] font-semibold text-[#6EE7B7] flex items-center gap-1.5 hover:border-[#6EE7B7]/45 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                <span>Yangilash</span>
              </button>
            </div>

            <div className="p-2.5 rounded-xl eco-well space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#6EE7B7]">
                <Building2 className="w-3.5 h-3.5 shrink-0 text-[#6EE7B7]" />
                <span className="truncate">{registeredSchoolName}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-white">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#6EE7B7]" />
                <span className="truncate">
                  {registeredRegion}
                  {registeredDistrict ? ` · ${registeredDistrict}` : ''}
                </span>
              </div>
              <p className="text-[11px] text-[#CBD5CE] leading-snug">
                Siz avtomatik ravishda ro&apos;yxatdan o&apos;tgan maktabingiz va tumaningiz nomidan qatnashasiz.
              </p>
            </div>

            {/* Stage Eligibility & Schedule Info */}
            <div className="p-2.5 rounded-xl eco-well space-y-1.5 text-xs">
              <div className="flex items-center justify-between font-bold text-[#6EE7B7]">
                <span>Bosqich tartibi</span>
                <span className="font-mono text-[10.5px] text-[#FFD166]">{currentStageSchedule.cycleLabel}</span>
              </div>
              <p className="text-[11px] text-[#CBD5CE] leading-snug">
                {activeLevel === 'district'
                  ? "Har oyda 1 marta o'tkaziladi. Tuman bo'yicha 1, 2 va 3-o'rin olgan maktab va o'quvchilar Viloyat bosqichiga chiqadi."
                  : activeLevel === 'regional'
                  ? "3 oyda 1 marta o'tkaziladi. Faqat tuman bosqichida TOP-3 o'rinni egallagan g'oliblar uchun ochiq."
                  : "3 oyda 1 marta o'tkaziladi. O'zbekiston bo'ylab barcha hududlarning umumiy jonli natijalari."}
              </p>
              {eligibility && (
                <div className="pt-1.5 border-t border-white/15 flex items-center justify-between text-[11px]">
                  <span className="text-[#CBD5CE]">Tumandagi o'rningiz:</span>
                  <span className="font-mono font-bold text-[#6EE7B7] tabular-nums">
                    {eligibility.callerDistrictRank ? `#${eligibility.callerDistrictRank}` : 'Hali aniqlanmagan'}
                  </span>
                </div>
              )}
            </div>
          </Eco3DSurface>

          {/* Real Past Winners Archive Callout */}
          <Eco3DSurface variant="brown" className="p-3 sm:p-3.5 space-y-2.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl border border-white/25 overflow-hidden shrink-0">
                <img
                  src={ecoMedalPodiumImg}
                  alt="G'oliblar arxivi"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold text-white">G'oliblar arxivi</h3>
                <p className="text-[11px] text-[#CBD5CE] tabular-nums">
                  {recentWinners.length > 0
                    ? `${recentWinners.length} ta rasmiy taqdirlash qayd etilgan`
                    : "Hozircha arxiv yozuvlari yo'q"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowArchiveModal(true)}
              className="w-full min-h-[38px] px-3.5 py-2 rounded-xl eco-btn-charcoal text-xs transition-all cursor-pointer"
            >
              Arxivni ko'rish
            </button>
          </Eco3DSurface>
        </aside>

        {/* Right Live Rankings Board */}
        <div className="lg:col-span-8 space-y-4">
          {/* Sub-Tabs + Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2 rounded-xl bg-black/35 backdrop-blur-md border border-white/15 shadow-md">
            <div className="grid grid-cols-2 p-1 rounded-xl bg-black/35 border border-white/10">
              {[
                { id: 'schools' as const, label: 'Maktablar', activeCls: 'eco-btn-neon' },
                { id: 'students' as const, label: "O'quvchilar", activeCls: 'eco-btn-crimson' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveEntity(tab.id);
                  }}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    activeEntity === tab.id
                      ? tab.activeCls
                      : 'text-[#CBD5CE] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#FFD166]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ism yoki maktab qidirish..."
                className="w-full min-h-[40px] pl-10 pr-4 py-2 rounded-xl eco-glass-input text-xs sm:text-sm outline-none focus:border-[#6EE7B7]"
              />
            </div>
          </div>

          {/* Regional Top-3 Qualification Gate */}
          {isRegionalLocked ? (
            <div className="p-6 sm:p-10 rounded-3xl eco-glass-panel border-[#FFD166]/40 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#6D442B]/55 border border-[#FFD166]/45 text-[#FFD166] flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-lg sm:text-xl font-extrabold text-white">
                  Viloyat bosqichi yopiq
                </h3>
                <p className="text-xs sm:text-sm text-[#CBD5CE] leading-relaxed">
                  {liveData?.lockReason ||
                    "Viloyat bosqichi faqat Tuman bosqichida 1, 2 yoki 3-o'rin olgan g'olib o'quvchilar va TOP-3 maktablar uchun ochiladi."}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveLevel('district')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl eco-btn-neon text-xs cursor-pointer"
                >
                  Tuman bosqichida qatnashish
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('missions')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl eco-btn-brown text-xs cursor-pointer"
                >
                  Missiya bajarib ball yig'ish
                </button>
              </div>
            </div>
          ) : loading && activeItems.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-36 rounded-2xl eco-glass-card eco-skeleton"
                />
              ))}
            </div>
          ) : activeItems.length === 0 ? (
            <div className="p-10 rounded-3xl eco-glass-card text-center space-y-2">
              <Trophy className="w-10 h-10 text-[#6EE7B7]/60 mx-auto" />
              <h4 className="text-base font-extrabold text-white">
                Ushbu hududda hali natijalar yo'q
              </h4>
              <p className="text-xs text-[#CBD5CE] max-w-sm mx-auto">
                O'quvchilar ro'yxatdan o'tishi yoki missiya/muammo yuborishi bilan jonli reyting shu yerda paydo bo'ladi.
              </p>
            </div>
          ) : (
            <>
              {/* TOP 3 VIVID PODIUM */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3.5 items-end">
                {podiumOrder.map((entry) => {
                  const isSchool = activeEntity === 'schools';
                  const schoolItem = isSchool ? (entry as ChampionshipSchoolEntry) : null;
                  const studentItem = !isSchool ? (entry as ChampionshipStudentEntry) : null;
                  const rank = entry.rank;
                  const isFirst = rank === 1;
                  const isMine = isSchool ? schoolItem?.isMine : studentItem?.isMe;
                  const title = isSchool ? schoolItem!.name : studentItem!.name;
                  const sub = isSchool
                    ? `${schoolItem!.district} · ${schoolItem!.studentsCount} o'quvchi`
                    : `${studentItem!.schoolName}${studentItem!.grade ? ` · ${studentItem!.grade}` : ''}`;
                  const pts = entry.points;

                  const podiumTheme =
                    rank === 1
                      ? 'bg-gradient-to-b from-[#9E3329]/88 to-[#7D241C]/88 backdrop-blur-md border-[#FCD34D]/65 text-white shadow-lg shadow-[#9E3329]/25'
                      : rank === 2
                      ? 'bg-gradient-to-b from-[#245536]/85 to-[#1D442B]/85 backdrop-blur-md border-[#6EE7B7]/45 text-white shadow-md'
                      : 'bg-gradient-to-b from-[#3A2B22]/85 to-[#261D17]/85 backdrop-blur-md border-[#B58A60]/55 text-white shadow-md';

                  const medalColor =
                    rank === 1
                      ? 'bg-[#FCD34D] text-[#1C1917]'
                      : rank === 2
                      ? 'bg-white text-[#245536]'
                      : 'bg-[#8B5A3C] text-white';

                  return (
                    <motion.div
                      key={isSchool ? schoolItem!.id : studentItem!.uid}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`rounded-xl sm:rounded-2xl ${podiumTheme} border p-2 sm:p-3 text-center flex flex-col items-center justify-between gap-1.5 ${
                        isFirst ? 'min-h-[150px] sm:min-h-[175px]' : 'min-h-[132px] sm:min-h-[152px]'
                      } ${isMine ? 'ring-2 ring-[#FCD34D]' : ''}`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg ${medalColor} font-black text-[11px] flex items-center justify-center shadow-sm`}>
                          {rank === 1 ? <Crown className="w-3.5 h-3.5" /> : `#${rank}`}
                        </div>

                        {isSchool ? (
                          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white">
                            <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                        ) : studentItem?.avatarUrl ? (
                          <img
                            src={resolveMediaUrl(studentItem.avatarUrl)}
                            referrerPolicy="no-referrer"
                            alt={title}
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-white/30"
                          />
                        ) : (
                          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-xs font-extrabold text-white">
                            {getInitials(title)}
                          </div>
                        )}
                      </div>

                      <div className="w-full space-y-0.5 min-w-0">
                        <div className="text-[11px] sm:text-xs font-extrabold text-white line-clamp-2 leading-tight">
                          {title}
                        </div>
                        <div className="text-[9.5px] text-white/80 truncate">{sub}</div>
                      </div>

                      <div className="w-full pt-1 border-t border-white/15">
                        <div className="text-xs sm:text-sm font-black font-mono tabular-nums text-[#FCD34D]">
                          {pts.toLocaleString()}
                        </div>
                        <div className="text-[9px] text-white/80 font-semibold">Viloyatga yo'llanma</div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* STUDENT-RANKING STYLE LIVE LIST */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-white bg-black/35 backdrop-blur-md px-3 py-2 rounded-xl border border-white/15">
                  <span className="font-bold">Jonli jadval · {activeItems.length} ta ishtirokchi</span>
                  <span className="text-[#CBD5CE]">Ballar EcoCoin + faollikdan hisoblanadi</span>
                </div>

                <div className="space-y-2">
                  <AnimatePresence mode="popLayout">
                    {(restItems.length > 0 ? restItems : activeItems).map((entry) => {
                      const isSchool = activeEntity === 'schools';
                      const schoolItem = isSchool ? (entry as ChampionshipSchoolEntry) : null;
                      const studentItem = !isSchool ? (entry as ChampionshipStudentEntry) : null;
                      const isMine = isSchool ? schoolItem?.isMine : studentItem?.isMe;
                      const keyId = isSchool ? schoolItem!.id : studentItem!.uid;
                      const name = isSchool ? schoolItem!.name : studentItem!.name;
                      const subtitle = isSchool
                        ? `${schoolItem!.district} · ${schoolItem!.studentsCount} o'quvchi · ${schoolItem!.treesPlanted} daraxt`
                        : `${studentItem!.schoolName}${studentItem!.grade ? ` · ${studentItem!.grade}` : ''} · ${studentItem!.district}`;

                      return (
                        <motion.div
                          key={keyId}
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className={`p-3 sm:p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                            isMine
                              ? 'eco-glass-panel border-[#6EE7B7]/55'
                              : 'eco-glass-card hover:border-[#6EE7B7]/40'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className={`w-9 h-9 rounded-xl font-black font-mono tabular-nums text-xs flex items-center justify-center shrink-0 ${
                                entry.rank <= 3
                                  ? 'bg-[#D6A83E] text-[#1C1917]'
                                  : isMine
                                  ? 'bg-[#2D6A42] text-white'
                                  : 'eco-well text-[#6EE7B7]'
                              }`}
                            >
                              #{entry.rank}
                            </div>

                            {isSchool ? (
                              <div className="w-10 h-10 rounded-xl bg-[#2D6A42]/45 border border-[#6EE7B7]/35 flex items-center justify-center text-[#6EE7B7] shrink-0">
                                <Building2 className="w-5 h-5" />
                              </div>
                            ) : studentItem?.avatarUrl ? (
                              <img
                                src={resolveMediaUrl(studentItem.avatarUrl)}
                                referrerPolicy="no-referrer"
                                alt={name}
                                className="w-10 h-10 rounded-xl object-cover border border-[#6EE7B7]/35 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-xl bg-[#2D6A42]/45 border border-[#6EE7B7]/35 flex items-center justify-center text-xs font-extrabold text-[#6EE7B7] shrink-0">
                                {getInitials(name)}
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs sm:text-sm font-bold text-white truncate">
                                  {name}
                                </span>
                                {isMine && (
                                  <span className="text-[10px] font-bold text-[#6EE7B7] shrink-0">· Siz</span>
                                )}
                              </div>
                              <div className="text-[11px] text-[#CBD5CE] truncate">
                                {subtitle}
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-sm sm:text-base font-black font-mono tabular-nums text-[#6EE7B7]">
                              {entry.points.toLocaleString()}
                            </div>
                            <div className="text-[10px] text-[#CBD5CE]">
                              {entry.rank <= 3 ? "Yo'llanma" : 'Ball'}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Pinned Own School / Own Rank Strip */}
                {((activeEntity === 'schools' && myOwnSchoolEntry && myOwnSchoolEntry.rank > 3) ||
                  (activeEntity === 'students' && myOwnStudentEntry && myOwnStudentEntry.rank > 3)) && (
                  <Eco3DSurface variant="green" className="p-3.5 rounded-2xl text-white flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckCircle2 className="w-5 h-5 text-[#6EE7B7] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#6EE7B7]">
                          {activeEntity === 'schools' ? "Sizning maktabingiz o'rni" : "Sizning joriy o'rningiz"}
                        </div>
                        <div className="text-sm font-extrabold truncate text-white">
                          #{activeEntity === 'schools' ? myOwnSchoolEntry!.rank : myOwnStudentEntry!.rank} ·{' '}
                          {activeEntity === 'schools' ? myOwnSchoolEntry!.name : myOwnStudentEntry!.name}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono tabular-nums">
                      <div className="text-sm font-black text-[#FCD34D]">
                        {(activeEntity === 'schools' ? myOwnSchoolEntry!.points : myOwnStudentEntry!.points).toLocaleString()}
                      </div>
                      <div className="text-[10px] text-white/80">Ball</div>
                    </div>
                  </Eco3DSurface>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Real Archive Modal */}
      {showArchiveModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl eco-glass-modal p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto text-white">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#FFD166]" />
                <h3 className="text-base font-extrabold text-white">G'oliblar arxivi</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl eco-glass-subtle text-[#CBD5CE] hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Yopish"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {recentWinners.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <Trophy className="w-10 h-10 text-[#F5D08A]/55 mx-auto" />
                <p className="text-sm font-bold text-white">Hali taqdirlash arxivi shakllanmagan</p>
                <p className="text-xs text-[#CBD5CE]">
                  Oy yakunida koordinatorlar tomonidan TOP-3 g'oliblar tasdiqlanganda bu yerda avtomatik ko'rinadi.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentWinners.map((rec: any) => (
                  <div
                    key={rec.id}
                    className="p-3.5 rounded-2xl eco-well space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#6EE7B7]">{rec.periodLabel || rec.monthKey || 'Mavsum'}</span>
                      <span className="text-[#CBD5CE]">{rec.district || rec.region}</span>
                    </div>
                    <div className="space-y-1">
                      {(rec.topSchools || rec.winners || []).map((w: any, i: number) => (
                        <div key={i} className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-white truncate">
                            #{w.rank || i + 1} · {w.name || w.fullName}
                          </span>
                          <span className="font-mono font-bold text-[#FFD166] tabular-nums shrink-0">
                            +{(w.bonusCoins || 0).toLocaleString()} EC
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
