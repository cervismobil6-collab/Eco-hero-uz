import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Trophy,
  Crown,
  ShieldCheck,
  Users,
  BookOpen,
  Zap,
  Target,
  CheckCircle2,
  XCircle,
  Send,
  RefreshCw,
  Award,
  Clock,
  Globe,
  MapPin,
  School as SchoolIcon,
  Gift,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import {
  ChampionshipLiveResponse,
  ChampionshipSchoolEntry,
  CompetitionLevel,
  SchoolCaptainAwardRecord,
} from '../../types/eco';
import { CompactRatingCard, CompactRatingEntry } from '../ratings/CompactRatingCard';

interface CoordinatorChampionshipPanelProps {
  roleScope: 'school_admin' | 'district_coordinator' | 'regional_coordinator' | 'super_admin';
  region?: string;
  district?: string;
  schoolId?: string;
  compact?: boolean;
}

export const CoordinatorChampionshipPanel: React.FC<CoordinatorChampionshipPanelProps> = ({
  roleScope,
  region,
  district,
  schoolId,
  compact = false,
}) => {
  const {
    user,
    fetchChampionshipLive,
    fetchCaptainAwards,
    proposeCaptainAward,
    reviewCaptainAward,
    notifyCaptainAward,
    liveSyncVersion,
    showNotification,
  } = useEco();

  const allowedLevels: { id: CompetitionLevel; label: string; sub: string; icon: React.ComponentType<any> }[] = useMemo(() => {
    if (roleScope === 'school_admin') {
      return [
        { id: 'district', label: 'Tuman Maktablari', sub: '1 oyda 1 marta', icon: SchoolIcon },
      ];
    }
    if (roleScope === 'district_coordinator') {
      return [
        { id: 'district', label: 'Tuman Bosqichi', sub: 'Maktablar bellashuvi', icon: MapPin },
      ];
    }
    if (roleScope === 'regional_coordinator') {
      return [
        { id: 'regional', label: 'Viloyat Bosqichi', sub: 'Tumanlar & Maktablar', icon: Globe },
        { id: 'district', label: 'Tuman Bosqichi', sub: 'Hududiy kesim', icon: MapPin },
      ];
    }
    return [
      { id: 'district', label: 'Tuman Bosqichi', sub: '1 oyda 1 marta', icon: MapPin },
      { id: 'regional', label: 'Viloyat Bosqichi', sub: '3 oyda 1 marta', icon: Globe },
      { id: 'national', label: 'Respublika Bosqichi', sub: 'Milliy final', icon: Trophy },
    ];
  }, [roleScope]);

  const [activeLevel, setActiveLevel] = useState<CompetitionLevel>(allowedLevels[0]?.id || 'district');
  const [liveData, setLiveData] = useState<ChampionshipLiveResponse | null>(null);
  const [awards, setAwards] = useState<SchoolCaptainAwardRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState<'schools' | 'districts' | 'my_school' | 'awards'>(
    roleScope === 'school_admin' ? 'my_school' : 'schools'
  );

  // Proposal form state
  const [proposeTarget, setProposeTarget] = useState<ChampionshipSchoolEntry | null>(null);
  const [prizeTitle, setPrizeTitle] = useState('Maktab Sardori Chempionlik Mukofoti');
  const [bonusCoins, setBonusCoins] = useState('1000');
  const [bonusXp, setBonusXp] = useState('500');
  const [badgeTitle, setBadgeTitle] = useState('Oltin Maktab Sardori');
  const [note, setNote] = useState('');
  const [proposing, setProposing] = useState(false);

  // Super Admin Review / Notify loading IDs
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [notifyingId, setNotifyingId] = useState<string | null>(null);

  const effectiveRegion = region || user.region || undefined;
  const effectiveDistrict = district || user.district || undefined;

  useEffect(() => {
    if (!allowedLevels.some(l => l.id === activeLevel)) {
      setActiveLevel(allowedLevels[0]?.id || 'district');
    }
  }, [allowedLevels, activeLevel]);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [champRes, awardsRes] = await Promise.all([
        fetchChampionshipLive({
          level: activeLevel,
          entity: 'schools',
          region: activeLevel === 'national' ? undefined : effectiveRegion,
          district: activeLevel === 'district' && roleScope !== 'regional_coordinator' ? effectiveDistrict : undefined,
        }),
        fetchCaptainAwards({
          region: roleScope === 'super_admin' ? undefined : effectiveRegion,
          district: roleScope === 'district_coordinator' || roleScope === 'school_admin' ? effectiveDistrict : undefined,
          schoolId: roleScope === 'school_admin' ? schoolId || user.schoolId : undefined,
        }),
      ]);
      if (champRes) setLiveData(champRes);
      if (awardsRes.success) {
        setAwards(awardsRes.awards || []);
      } else if (champRes?.captainAwards) {
        setAwards(champRes.captainAwards);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [
    activeLevel,
    effectiveRegion,
    effectiveDistrict,
    roleScope,
    schoolId,
    user.schoolId,
    fetchChampionshipLive,
    fetchCaptainAwards,
  ]);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  useEffect(() => {
    if (liveSyncVersion > 0) loadData(true);
  }, [liveSyncVersion, loadData]);

  const schoolsList = liveData?.schools || [];
  const top3Schools = schoolsList.slice(0, 3);
  const districtsStanding = liveData?.districtsStanding || [];
  const mySchoolSummary = liveData?.mySchoolSummary || schoolsList.find(s => s.isMine || s.id === (schoolId || user.schoolId)) || null;
  const mySchoolStudents = liveData?.mySchoolStudents || [];

  const compactSchoolEntries: CompactRatingEntry[] = useMemo(
    () =>
      schoolsList.map(s => ({
        id: s.id,
        rank: s.rank,
        name: s.name,
        subtitle: `${s.district} · Sardor: ${s.captainName || 'Tayinlanmagan'}`,
        score: Number(s.realScore ?? s.points ?? 0),
        xp: Number(s.totalXp || 0),
        activitiesCount:
          Number(s.completedTestsCount || 0) +
          Number(s.completedMissionsCount || 0) +
          Number(s.verifiedReportsCount || 0) +
          Number(s.ecoEventsCount || 0),
        isMe: Boolean(s.isMine || s.id === (schoolId || user.schoolId)),
      })),
    [schoolsList, schoolId, user.schoolId]
  );

  const compactDistrictEntries: CompactRatingEntry[] = useMemo(
    () =>
      districtsStanding.map(d => ({
        id: d.district,
        rank: d.rank,
        name: d.district,
        subtitle: `${d.schoolsCount} maktab · ${d.activeUsersCount} faol · Top: ${d.topSchoolName || '—'}`,
        score: Number(d.points || 0),
        xp: Number(d.totalXp || 0),
        activitiesCount:
          Number(d.completedTestsCount || 0) +
          Number(d.completedMissionsCount || 0) +
          Number(d.verifiedReportsCount || 0),
        isMe: Boolean(d.isMine),
      })),
    [districtsStanding]
  );

  const compactMySchoolEntries: CompactRatingEntry[] = useMemo(
    () =>
      mySchoolStudents.map(st => ({
        id: st.uid,
        rank: st.rank,
        name: st.fullName,
        subtitle: st.grade || 'O‘quvchi',
        score: Number(st.realScore || 0),
        xp: Number(st.ecoXP || 0),
        activitiesCount: st.testsCount + st.missionsCount + st.verifiedReportsCount + st.ecoEventsCount,
        isMe: st.uid === user.uid,
      })),
    [mySchoolStudents, user.uid]
  );

  const handleProposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposeTarget || proposing) return;
    setProposing(true);
    try {
      const stageForProposal: 'school' | 'district' | 'regional' | 'national' =
        activeLevel === 'national' ? 'national' : activeLevel === 'regional' ? 'regional' : 'district';
      const res = await proposeCaptainAward({
        stage: stageForProposal,
        schoolId: proposeTarget.id,
        rank: proposeTarget.rank,
        prizeTitle: prizeTitle.trim() || 'Maktab Sardori Chempionlik Mukofoti',
        bonusCoins: Math.max(50, Math.min(25000, Number(bonusCoins) || 500)),
        bonusXp: Math.max(50, Math.min(25000, Number(bonusXp) || 250)),
        badgeTitle: badgeTitle.trim() || 'Oltin Maktab Sardori',
        note: note.trim() || undefined,
      });
      if (res.success) {
        setProposeTarget(null);
        setNote('');
        await loadData(true);
      }
    } finally {
      setProposing(false);
    }
  };

  const handleReview = async (awardId: string, action: 'approve' | 'reject') => {
    if (reviewingId) return;
    setReviewingId(awardId);
    try {
      const res = await reviewCaptainAward(awardId, {
        action,
        reviewNote:
          action === 'approve'
            ? 'Super Admin tomonidan tasdiqlandi va EcoCoin/XP berildi'
            : 'Super Admin tomonidan rad etildi',
      });
      if (res.success) {
        await loadData(true);
      }
    } finally {
      setReviewingId(null);
    }
  };

  const handleNotify = async (awardId: string) => {
    if (notifyingId) return;
    setNotifyingId(awardId);
    try {
      const res = await notifyCaptainAward(awardId);
      if (res.success) {
        await loadData(true);
      }
    } finally {
      setNotifyingId(null);
    }
  };

  const stageSchedule = liveData?.eligibility?.stageSchedule?.[activeLevel];
  const pendingCount = awards.filter(a => a.status === 'pending_super_admin').length;

  return (
    <div className="space-y-4">
      {/* Dark Green / Neon Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#072419] via-[#051811] to-[#040D0A] border border-emerald-500/30 p-4 sm:p-5 text-white shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#00F5A0]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Anti-Cheat 3 Bosqichli Maktablar Chempionati</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-black text-white">
              {roleScope === 'super_admin'
                ? 'Respublika Chempionati & Maktab Sardorlarini Taqdirlash'
                : roleScope === 'regional_coordinator'
                ? `${effectiveRegion || 'Viloyat'} Chempionati & Reyting`
                : roleScope === 'district_coordinator'
                ? `${effectiveDistrict || 'Tuman'} Maktablari Chempionati`
                : `${mySchoolSummary?.name || user.schoolName || 'Maktabim'} Chempionat Natijalari`}
            </h2>
            <p className="text-xs text-emerald-100/70">
              Ballar dublikatsiyasiz haqiqiy faollik asosida hisoblanadi: kirgan o‘quvchilar, faol a’zolar, testlar, XP, missiyalar, hisobotlar va tadbirlar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {stageSchedule && (
              <div className="px-3 py-2 rounded-xl bg-[#040D0A] border border-emerald-500/25 text-xs font-mono tabular-nums">
                <div className="text-[10px] text-emerald-300/70 uppercase">{stageSchedule.cycleLabel}</div>
                <div className="font-black text-[#00F5A0]">
                  <Clock className="w-3.5 h-3.5 inline mr-1" />
                  {stageSchedule.daysRemaining} kun qoldi
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => loadData(false)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#040D0A] border border-emerald-500/30 hover:border-[#00F5A0] text-xs font-bold text-[#00F5A0] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Yangilash</span>
            </button>
          </div>
        </div>

        {/* Stage Switcher */}
        {allowedLevels.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {allowedLevels.map(st => {
              const Icon = st.icon;
              const active = activeLevel === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveLevel(st.id)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#00F5A0] to-[#10B981] text-[#04110B] border-b-[3px] border-emerald-700'
                      : 'bg-[#040D0A]/80 border border-emerald-500/20 text-emerald-100/80 hover:border-[#00F5A0]/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-emerald-500/15">
          {roleScope === 'school_admin' && (
            <button
              type="button"
              onClick={() => setSubTab('my_school')}
              className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold cursor-pointer ${
                subTab === 'my_school'
                  ? 'bg-[#00F5A0] text-[#040D0A] font-black'
                  : 'bg-[#040D0A] text-emerald-200 border border-emerald-500/20'
              }`}
            >
              1-Bosqich: Maktabim
            </button>
          )}
          <button
            type="button"
            onClick={() => setSubTab('schools')}
            className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold cursor-pointer ${
              subTab === 'schools'
                ? 'bg-[#00F5A0] text-[#040D0A] font-black'
                : 'bg-[#040D0A] text-emerald-200 border border-emerald-500/20'
            }`}
          >
            {activeLevel === 'district' ? '2-Bosqich: Tuman Maktablari' : 'Maktablar Reytingi'}
          </button>
          {(roleScope === 'regional_coordinator' || roleScope === 'super_admin') && districtsStanding.length > 0 && (
            <button
              type="button"
              onClick={() => setSubTab('districts')}
              className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold cursor-pointer ${
                subTab === 'districts'
                  ? 'bg-[#00F5A0] text-[#040D0A] font-black'
                  : 'bg-[#040D0A] text-emerald-200 border border-emerald-500/20'
              }`}
            >
              3-Bosqich: Tumanlar Reytingi
            </button>
          )}
          <button
            type="button"
            onClick={() => setSubTab('awards')}
            className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              subTab === 'awards'
                ? 'bg-amber-400 text-[#040D0A] font-black'
                : 'bg-[#040D0A] text-amber-300 border border-amber-400/30'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Maktab Sardorlarini Taqdirlash</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Real Anti-Cheat Metrics Strip (for Own School or Stage Summary) */}
      {(mySchoolSummary || schoolsList[0]) && !compact && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {(() => {
            const target = mySchoolSummary || schoolsList[0];
            return [
              { label: 'Kirgan o‘quvchilar', val: target?.loggedInStudentsCount ?? target?.studentsCount ?? 0, icon: Users },
              { label: 'Faol foydalanuvchi', val: target?.activeUsersCount ?? 0, icon: Sparkles },
              { label: 'Ishlangan testlar', val: target?.completedTestsCount ?? 0, icon: BookOpen },
              { label: 'Umumiy XP', val: target?.totalXp ?? 0, icon: Zap },
              { label: 'Missiyalar', val: target?.completedMissionsCount ?? 0, icon: Target },
              { label: 'Tasdiqlangan hisobot', val: target?.verifiedReportsCount ?? target?.resolvedReports ?? 0, icon: ShieldCheck },
              { label: 'Eko tadbirlar', val: target?.ecoEventsCount ?? 0, icon: Calendar },
            ].map((m, idx) => (
              <div
                key={idx}
                className="p-3 rounded-2xl bg-[#061812] border border-emerald-500/25 text-white space-y-1"
              >
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-200/70 font-semibold truncate">
                  <m.icon className="w-3 h-3 text-[#00F5A0] shrink-0" />
                  <span className="truncate">{m.label}</span>
                </div>
                <div className="text-base font-black font-mono tabular-nums text-[#00F5A0]">
                  {Number(m.val).toLocaleString()}
                </div>
              </div>
            ));
          })()}
        </div>
      )}

      {/* SUBTAB 1: MY SCHOOL (STAGE 1) */}
      {subTab === 'my_school' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CompactRatingCard
            title={`${mySchoolSummary?.name || user.schoolName || 'Maktabim'} — O‘quvchilar Reytingi`}
            subtitle="Dublikatsiyasiz tasdiqlangan test, missiya, hisobot va XP ballari"
            badgeLabel="1-Bosqich: Maktab"
            entries={compactMySchoolEntries}
            totalCount={compactMySchoolEntries.length}
            loading={loading}
            scoreUnit="ball"
            emptyText="Maktabingizda hali faollik balli to‘planmagan."
          />
          <CompactRatingCard
            title={`${effectiveDistrict || 'Tuman'} Maktablari Reytingi`}
            subtitle="O‘z maktabingizning tuman bo‘yicha joriy o‘rni"
            badgeLabel="2-Bosqich: Tuman"
            entries={compactSchoolEntries}
            myEntry={compactSchoolEntries.find(e => e.isMe) || null}
            totalCount={compactSchoolEntries.length}
            loading={loading}
            scoreUnit="ball"
          />
        </div>
      )}

      {/* SUBTAB 2: SCHOOLS RANKING + TOP-3 PODIUM */}
      {subTab === 'schools' && (
        <div className="space-y-4">
          {top3Schools.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {top3Schools.map((s, idx) => {
                const existingAward = awards.find(
                  a => a.schoolId === s.id && a.status !== 'rejected'
                );
                return (
                  <div
                    key={s.id}
                    className={`p-4 rounded-2xl bg-[#061812] border text-white space-y-2.5 ${
                      idx === 0
                        ? 'border-amber-400/60 shadow-[0_0_24px_rgba(251,191,36,0.14)]'
                        : idx === 1
                        ? 'border-slate-300/40'
                        : 'border-amber-600/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-400/15 text-amber-300 font-mono text-xs font-black">
                        <Crown className="w-3.5 h-3.5" /> #{s.rank} O‘RIN
                      </span>
                      <span className="font-mono font-black text-[#00F5A0] text-sm tabular-nums">
                        {Number(s.realScore ?? s.points ?? 0).toLocaleString()} ball
                      </span>
                    </div>
                    <div>
                      <div className="font-black text-sm truncate">{s.name}</div>
                      <div className="text-[11px] text-emerald-100/65 truncate">
                        {s.district} · Sardor: {s.captainName || 'Tayinlanmagan'}
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-emerald-500/15 text-center text-[10px]">
                      <div className="p-1.5 rounded-lg bg-[#040D0A]">
                        <div className="text-emerald-200/60">Faol</div>
                        <div className="font-mono font-bold text-white">{s.activeUsersCount ?? s.studentsCount ?? 0}</div>
                      </div>
                      <div className="p-1.5 rounded-lg bg-[#040D0A]">
                        <div className="text-emerald-200/60">Test/Missiya</div>
                        <div className="font-mono font-bold text-[#00F5A0]">
                          {(s.completedTestsCount || 0) + (s.completedMissionsCount || 0)}
                        </div>
                      </div>
                      <div className="p-1.5 rounded-lg bg-[#040D0A]">
                        <div className="text-emerald-200/60">Hisobot</div>
                        <div className="font-mono font-bold text-amber-300">
                          {s.verifiedReportsCount ?? s.resolvedReports ?? 0}
                        </div>
                      </div>
                    </div>

                    {roleScope !== 'school_admin' && (
                      <div className="pt-1">
                        {existingAward ? (
                          <div className="px-3 py-1.5 rounded-xl bg-[#040D0A] border border-emerald-500/25 text-[11px] font-bold flex items-center justify-between">
                            <span className={existingAward.status === 'approved' ? 'text-[#00F5A0]' : 'text-amber-300'}>
                              {existingAward.status === 'approved' ? 'Taqdirlangan ✓' : 'Super Admin kutilmoqda'}
                            </span>
                            <span className="font-mono text-amber-300">+{existingAward.bonusCoins} ECO</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setProposeTarget(s);
                              setPrizeTitle(`${s.rank}-o‘rin Maktab Sardori Mukofoti`);
                              setBonusCoins(s.rank === 1 ? '1500' : s.rank === 2 ? '1000' : '700');
                              setBonusXp(s.rank === 1 ? '800' : s.rank === 2 ? '500' : '350');
                            }}
                            className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#10B981] text-[#040D0A] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5" />
                            <span>Sardorni Taqdirlashga Taklif</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <CompactRatingCard
            title="Maktablarning Haqiqiy Chempionat Reytingi"
            subtitle="Har bir o‘quvchi harakati bir marta hisoblangan haqiqiy ballar"
            badgeLabel={`${activeLevel === 'district' ? 'Tuman' : activeLevel === 'regional' ? 'Viloyat' : 'Respublika'} jadvali`}
            entries={compactSchoolEntries}
            myEntry={compactSchoolEntries.find(e => e.isMe) || null}
            totalCount={compactSchoolEntries.length}
            loading={loading}
            scoreUnit="ball"
            maxPreview={6}
            onActionClick={
              roleScope !== 'school_admin'
                ? entry => {
                    const found = schoolsList.find(sc => sc.id === entry.id);
                    if (found) setProposeTarget(found);
                  }
                : undefined
            }
            actionLabel="Taqdirlash"
          />
        </div>
      )}

      {/* SUBTAB 3: DISTRICTS STANDING (STAGE 3) */}
      {subTab === 'districts' && (
        <CompactRatingCard
          title="Tumanlararo Chempionat Reytingi"
          subtitle="Viloyat tumanlarining umumiy tasdiqlangan ekologik ko‘rsatkichlari"
          badgeLabel="Tumanlar reytingi"
          entries={compactDistrictEntries}
          myEntry={compactDistrictEntries.find(e => e.isMe) || null}
          totalCount={compactDistrictEntries.length}
          loading={loading}
          scoreUnit="ball"
          maxPreview={8}
        />
      )}

      {/* SUBTAB 4: SCHOOL CAPTAIN AWARDS MANAGEMENT */}
      {subTab === 'awards' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-3xl bg-[#061812] border border-emerald-500/30 text-white space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-400" />
                  <span>G‘olib Maktab Sardorlarini Taqdirlash & Tasdiqlash</span>
                </h3>
                <p className="text-xs text-emerald-100/70">
                  Koordinatorlar TOP-1/2/3 g‘olib maktab sardorlarini taqdirlashga taklif qiladi, yakuniy tasdiq va EcoCoin/XP berish faqat Super Admin tomonidan amalga oshiriladi.
                </p>
              </div>
              {roleScope !== 'school_admin' && top3Schools.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const firstPendingFree = top3Schools.find(
                      s => !awards.some(a => a.schoolId === s.id && a.status !== 'rejected')
                    ) || top3Schools[0];
                    if (firstPendingFree) {
                      setProposeTarget(firstPendingFree);
                    } else {
                      showNotification('Barcha TOP-3 maktablar uchun taklif yuborilgan', 'info');
                    }
                  }}
                  className="px-4 py-2 min-h-[40px] rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#10B981] text-[#040D0A] text-xs font-black shrink-0 cursor-pointer"
                >
                  + Yangi Taqdirlash Taklifi
                </button>
              )}
            </div>

            {awards.length === 0 ? (
              <div className="py-10 text-center text-xs text-emerald-100/60 bg-[#040D0A] rounded-2xl border border-emerald-500/15">
                Hozircha maktab sardori taqdirlash yozuvlari mavjud emas.
              </div>
            ) : (
              <div className="space-y-2.5">
                {awards.map(aw => (
                  <div
                    key={aw.id}
                    className="p-3.5 sm:p-4 rounded-2xl bg-[#040D0A] border border-emerald-500/20 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-lg bg-amber-400/15 text-amber-300 font-mono font-black">
                          #{aw.rank}
                        </span>
                        <span className="font-black text-white text-sm">{aw.schoolName}</span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase ${
                            aw.status === 'approved'
                              ? 'bg-[#00F5A0]/20 text-[#00F5A0]'
                              : aw.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {aw.status === 'approved'
                            ? 'Tasdiqlangan ✓'
                            : aw.status === 'rejected'
                            ? 'Rad etilgan'
                            : 'Super Admin kutilmoqda'}
                        </span>
                      </div>
                      <div className="text-emerald-100/80">
                        Maktab Sardori: <b>{aw.captainName}</b> · {aw.district}, {aw.region}
                      </div>
                      <div className="text-emerald-100/65">
                        Mukofot: <b className="text-white">{aw.prizeTitle}</b> ·{' '}
                        <span className="font-mono text-[#00F5A0] font-bold">+{aw.bonusCoins} ECO</span> ·{' '}
                        <span className="font-mono text-amber-300 font-bold">+{aw.bonusXp} XP</span> · Nishon:{' '}
                        <b>{aw.badgeTitle}</b>
                      </div>
                      <div className="text-[11px] text-emerald-100/50 font-mono">
                        Taklif qildi: {aw.proposedByName} · Kod: {aw.promoCode}
                        {aw.reviewedByName ? ` · Qaror: ${aw.reviewedByName}` : ''}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {roleScope === 'super_admin' && aw.status === 'pending_super_admin' && (
                        <>
                          <button
                            type="button"
                            disabled={reviewingId === aw.id}
                            onClick={() => handleReview(aw.id, 'approve')}
                            className="px-3.5 py-2 min-h-[38px] rounded-xl bg-[#00F5A0] hover:brightness-105 text-[#040D0A] font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{reviewingId === aw.id ? 'Saqlanmoqda...' : 'Tasdiqlash & Coin'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={reviewingId === aw.id}
                            onClick={() => handleReview(aw.id, 'reject')}
                            className="px-3 py-2 min-h-[38px] rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 hover:bg-rose-500 hover:text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Rad etish</span>
                          </button>
                        </>
                      )}

                      {roleScope !== 'school_admin' && aw.status === 'approved' && (
                        <button
                          type="button"
                          disabled={notifyingId === aw.id}
                          onClick={() => handleNotify(aw.id)}
                          className="px-3.5 py-2 min-h-[38px] rounded-xl bg-[#09281D] border border-[#00F5A0]/40 text-[#00F5A0] hover:bg-[#00F5A0] hover:text-[#040D0A] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{notifyingId === aw.id ? 'Yuborilmoqda...' : 'Sardorga tabrik yuborish'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Proposal Modal */}
      {proposeTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleProposeSubmit}
            className="w-full max-w-md rounded-3xl bg-[#061812] border border-[#00F5A0]/40 p-5 sm:p-6 text-white space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-black">Maktab Sardorini Taqdirlashga Taklif</h3>
              </div>
              <button
                type="button"
                onClick={() => setProposeTarget(null)}
                className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                Yopish
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#040D0A] border border-emerald-500/20 space-y-1 text-xs">
              <div className="font-black text-[#00F5A0]">
                #{proposeTarget.rank}-o‘rin · {proposeTarget.name}
              </div>
              <div className="text-emerald-100/75">
                Sardor: <b>{proposeTarget.captainName || 'Maktab Sardori'}</b> · {proposeTarget.district}
              </div>
              <div className="text-amber-300 font-mono font-bold">
                Haqiqiy ball: {Number(proposeTarget.realScore ?? proposeTarget.points ?? 0).toLocaleString()}
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-emerald-100">Mukofot nomi</label>
                <input
                  type="text"
                  required
                  value={prizeTitle}
                  onChange={e => setPrizeTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#040D0A] border border-emerald-500/25 text-white focus:outline-none focus:border-[#00F5A0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="font-bold text-emerald-100">Bonus EcoCoin</label>
                  <input
                    type="number"
                    min={50}
                    max={25000}
                    required
                    value={bonusCoins}
                    onChange={e => setBonusCoins(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#040D0A] border border-emerald-500/25 font-mono font-bold text-[#00F5A0] focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-emerald-100">Bonus XP</label>
                  <input
                    type="number"
                    min={50}
                    max={25000}
                    required
                    value={bonusXp}
                    onChange={e => setBonusXp(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[42px] rounded-xl bg-[#040D0A] border border-emerald-500/25 font-mono font-bold text-amber-300 focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-emerald-100">Faxriy Nishon nomi</label>
                <input
                  type="text"
                  required
                  value={badgeTitle}
                  onChange={e => setBadgeTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#040D0A] border border-emerald-500/25 text-white focus:outline-none focus:border-[#00F5A0]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-emerald-100">Izoh (ixtiyoriy)</label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Super Admin ko‘rib chiqishi uchun izoh..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#040D0A] border border-emerald-500/25 text-white resize-none focus:outline-none focus:border-[#00F5A0]"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setProposeTarget(null)}
                className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-[#040D0A] border border-emerald-500/20 text-xs font-bold cursor-pointer"
              >
                Bekor
              </button>
              <button
                type="submit"
                disabled={proposing}
                className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#10B981] text-[#040D0A] text-xs font-black cursor-pointer disabled:opacity-50"
              >
                {proposing ? 'Yuborilmoqda...' : 'Super Adminga Yuborish'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
