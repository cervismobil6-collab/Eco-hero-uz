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
import { AnimatedMetricNumber, Eco3DSurface, EcoMetaLine } from '../common/Eco3DPrimitives';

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
      {/* Frosted Glass Header Banner */}
      <Eco3DSurface variant="vivid" className="rounded-3xl p-4 sm:p-5 text-white space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#6EE7B7]">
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
            <p className="text-xs text-[#CBD5CE]">
              Ballar dublikatsiyasiz haqiqiy faollik asosida hisoblanadi: kirgan o‘quvchilar, faol a’zolar, testlar, XP, missiyalar, hisobotlar va tadbirlar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {stageSchedule && (
              <div className="px-3 py-2 rounded-xl eco-well text-xs font-mono tabular-nums">
                <div className="text-[10px] text-[#CBD5CE] uppercase">{stageSchedule.cycleLabel}</div>
                <div className="font-black text-[#6EE7B7]">
                  <Clock className="w-3.5 h-3.5 inline mr-1" />
                  {stageSchedule.daysRemaining} kun qoldi
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => loadData(false)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl eco-well hover:border-[#6EE7B7]/60 text-xs font-bold text-[#6EE7B7] inline-flex items-center gap-1.5 cursor-pointer"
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
                  className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all ${
                    active
                      ? 'eco-btn-neon'
                      : 'eco-glass-subtle text-[#CBD5CE] hover:border-[#6EE7B7]/50 hover:text-white'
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
        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/15">
          {roleScope === 'school_admin' && (
            <button
              type="button"
              onClick={() => setSubTab('my_school')}
              className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer ${
                subTab === 'my_school'
                  ? 'eco-btn-neon'
                  : 'eco-glass-subtle text-[#CBD5CE] hover:text-white'
              }`}
            >
              1-Bosqich: Maktabim
            </button>
          )}
          <button
            type="button"
            onClick={() => setSubTab('schools')}
            className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer ${
              subTab === 'schools'
                ? 'eco-btn-neon'
                : 'eco-glass-subtle text-[#CBD5CE] hover:text-white'
            }`}
          >
            {activeLevel === 'district' ? '2-Bosqich: Tuman Maktablari' : 'Maktablar Reytingi'}
          </button>
          {(roleScope === 'regional_coordinator' || roleScope === 'super_admin') && districtsStanding.length > 0 && (
            <button
              type="button"
              onClick={() => setSubTab('districts')}
              className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold cursor-pointer ${
                subTab === 'districts'
                  ? 'eco-btn-neon'
                  : 'eco-glass-subtle text-[#CBD5CE] hover:text-white'
              }`}
            >
              3-Bosqich: Tumanlar Reytingi
            </button>
          )}
          <button
            type="button"
            onClick={() => setSubTab('awards')}
            className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              subTab === 'awards'
                ? 'bg-[#D6A83E] text-[#1C1917] font-black shadow-sm'
                : 'eco-glass-subtle text-[#FFD166] border-[#FFD166]/40 hover:border-[#FFD166]'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Maktab Sardorlarini Taqdirlash</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black tabular-nums">
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </Eco3DSurface>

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
                className="p-3 rounded-2xl eco-well text-white space-y-1"
              >
                <div className="flex items-center gap-1.5 text-[10px] text-[#CBD5CE] font-semibold truncate">
                  <m.icon className="w-3 h-3 text-[#6EE7B7] shrink-0" />
                  <span className="truncate">{m.label}</span>
                </div>
                <div className="text-base font-black text-[#6EE7B7]">
                  <AnimatedMetricNumber value={Number(m.val)} />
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
                  <Eco3DSurface
                    key={s.id}
                    variant="card"
                    interactiveTilt
                    className={`p-4 rounded-2xl text-white space-y-2.5 ${
                      idx === 0
                        ? '!border-[#FFD166]/70 shadow-[0_8px_24px_rgba(255,209,102,0.18)]'
                        : idx === 1
                        ? '!border-[#6EE7B7]/50'
                        : '!border-[#B58A60]/55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[#FFD166] font-mono tabular-nums text-xs font-black">
                        <Crown className="w-3.5 h-3.5 text-[#FFD166]" /> #{s.rank} O‘RIN
                      </span>
                      <span className="font-mono font-black text-[#6EE7B7] text-sm tabular-nums">
                        {Number(s.realScore ?? s.points ?? 0).toLocaleString()} ball
                      </span>
                    </div>
                    <div>
                      <div className="font-black text-sm text-white truncate">{s.name}</div>
                      <EcoMetaLine
                        items={[s.district, `Sardor: ${s.captainName || 'Tayinlanmagan'}`]}
                        className="text-[11px] text-[#CBD5CE] mt-0.5"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-white/15 text-center text-[10px]">
                      <div className="p-1.5 rounded-lg eco-well">
                        <div className="text-[#CBD5CE]">Faol</div>
                        <div className="font-mono tabular-nums font-bold text-white">{s.activeUsersCount ?? s.studentsCount ?? 0}</div>
                      </div>
                      <div className="p-1.5 rounded-lg eco-well">
                        <div className="text-[#CBD5CE]">Test/Missiya</div>
                        <div className="font-mono tabular-nums font-bold text-[#6EE7B7]">
                          {(s.completedTestsCount || 0) + (s.completedMissionsCount || 0)}
                        </div>
                      </div>
                      <div className="p-1.5 rounded-lg eco-well">
                        <div className="text-[#CBD5CE]">Hisobot</div>
                        <div className="font-mono tabular-nums font-bold text-[#F5D08A]">
                          {s.verifiedReportsCount ?? s.resolvedReports ?? 0}
                        </div>
                      </div>
                    </div>

                    {roleScope !== 'school_admin' && (
                      <div className="pt-1">
                        {existingAward ? (
                          <div className="px-3 py-2 min-h-[44px] rounded-xl eco-well text-[11px] font-bold flex items-center justify-between">
                            <span className={existingAward.status === 'approved' ? 'text-[#6EE7B7]' : 'text-[#FFD166]'}>
                              {existingAward.status === 'approved' ? 'Taqdirlangan ✓' : 'Super Admin kutilmoqda'}
                            </span>
                            <span className="font-mono tabular-nums text-[#FFD166]">+{existingAward.bonusCoins} ECO</span>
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
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl eco-btn-neon text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5" />
                            <span>Sardorni Taqdirlashga Taklif</span>
                          </button>
                        )}
                      </div>
                    )}
                  </Eco3DSurface>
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
          <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl text-white space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-black text-white flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[#FFD166]" />
                  <span>G‘olib Maktab Sardorlarini Taqdirlash & Tasdiqlash</span>
                </h3>
                <p className="text-xs text-[#CBD5CE]">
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
                  className="px-4 py-2 min-h-[44px] rounded-xl eco-btn-neon text-xs shrink-0 cursor-pointer"
                >
                  + Yangi Taqdirlash Taklifi
                </button>
              )}
            </div>

            {awards.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#CBD5CE] eco-well rounded-2xl">
                Hozircha maktab sardori taqdirlash yozuvlari mavjud emas.
              </div>
            ) : (
              <div className="space-y-2.5">
                {awards.map(aw => (
                  <div
                    key={aw.id}
                    className="p-3.5 sm:p-4 rounded-2xl eco-well flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-lg bg-[#6D442B]/55 border border-[#FFD166]/45 text-[#FFD166] font-mono tabular-nums font-black">
                          #{aw.rank}
                        </span>
                        <span className="font-black text-white text-sm">{aw.schoolName}</span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase ${
                            aw.status === 'approved'
                              ? 'bg-[#2D6A42]/45 border border-[#6EE7B7]/35 text-[#6EE7B7]'
                              : aw.status === 'rejected'
                              ? 'bg-[#B84233]/40 border border-[#E06A59]/45 text-[#FCA5A5]'
                              : 'bg-[#6D442B]/50 border border-[#FFD166]/40 text-[#FFD166]'
                          }`}
                        >
                          {aw.status === 'approved'
                            ? 'Tasdiqlangan ✓'
                            : aw.status === 'rejected'
                            ? 'Rad etilgan'
                            : 'Super Admin kutilmoqda'}
                        </span>
                      </div>
                      <div className="text-[#CBD5CE]">
                        Maktab Sardori: <b className="text-white">{aw.captainName}</b> · {aw.district}, {aw.region}
                      </div>
                      <div className="text-[#CBD5CE]">
                        Mukofot: <b className="text-white">{aw.prizeTitle}</b> ·{' '}
                        <span className="font-mono tabular-nums text-[#6EE7B7] font-bold">+{aw.bonusCoins} ECO</span> ·{' '}
                        <span className="font-mono tabular-nums text-[#F5D08A] font-bold">+{aw.bonusXp} XP</span> · Nishon:{' '}
                        <b className="text-white">{aw.badgeTitle}</b>
                      </div>
                      <div className="text-[11px] text-[#CBD5CE] font-mono">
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
                            className="px-3.5 py-2 min-h-[44px] rounded-xl eco-btn-neon inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{reviewingId === aw.id ? 'Saqlanmoqda...' : 'Tasdiqlash & Coin'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={reviewingId === aw.id}
                            onClick={() => handleReview(aw.id, 'reject')}
                            className="px-3 py-2 min-h-[44px] rounded-xl bg-[#B84233]/35 border border-[#E06A59]/45 text-[#FCA5A5] hover:bg-[#B84233] hover:text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
                          className="px-3.5 py-2 min-h-[44px] rounded-xl eco-glass-subtle border-[#6EE7B7]/40 text-[#6EE7B7] hover:bg-[#2D6A42] hover:text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
          </Eco3DSurface>
        </div>
      )}

      {/* Proposal Modal */}
      {proposeTarget && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleProposeSubmit}
            className="w-full max-w-md rounded-3xl eco-glass-modal p-5 sm:p-6 text-white space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-[#FFD166]" />
                <h3 className="font-display text-base font-black text-white">Maktab Sardorini Taqdirlashga Taklif</h3>
              </div>
              <button
                type="button"
                onClick={() => setProposeTarget(null)}
                className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl eco-glass-subtle text-xs font-bold text-[#CBD5CE] hover:text-white cursor-pointer"
              >
                Yopish
              </button>
            </div>

            <div className="p-3.5 rounded-2xl eco-well space-y-1 text-xs">
              <div className="font-black text-[#6EE7B7]">
                #{proposeTarget.rank}-o‘rin · {proposeTarget.name}
              </div>
              <EcoMetaLine
                items={[`Sardor: ${proposeTarget.captainName || 'Maktab Sardori'}`, proposeTarget.district]}
                className="text-[#CBD5CE]"
              />
              <div className="text-[#FFD166] font-mono tabular-nums font-bold">
                Haqiqiy ball: {Number(proposeTarget.realScore ?? proposeTarget.points ?? 0).toLocaleString()}
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#CBD5CE]">Mukofot nomi</label>
                <input
                  type="text"
                  required
                  value={prizeTitle}
                  onChange={e => setPrizeTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input focus:outline-none focus:border-[#6EE7B7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="font-bold text-[#CBD5CE]">Bonus EcoCoin</label>
                  <input
                    type="number"
                    min={50}
                    max={25000}
                    required
                    value={bonusCoins}
                    onChange={e => setBonusCoins(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-xl eco-glass-input font-mono tabular-nums font-bold text-[#6EE7B7] focus:outline-none focus:border-[#6EE7B7]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#CBD5CE]">Bonus XP</label>
                  <input
                    type="number"
                    min={50}
                    max={25000}
                    required
                    value={bonusXp}
                    onChange={e => setBonusXp(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-xl eco-glass-input font-mono tabular-nums font-bold text-[#F5D08A] focus:outline-none focus:border-[#6EE7B7]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#CBD5CE]">Faxriy Nishon nomi</label>
                <input
                  type="text"
                  required
                  value={badgeTitle}
                  onChange={e => setBadgeTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input focus:outline-none focus:border-[#6EE7B7]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#CBD5CE]">Izoh (ixtiyoriy)</label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Super Admin ko‘rib chiqishi uchun izoh..."
                  className="w-full px-3.5 py-2.5 rounded-xl eco-glass-input resize-none focus:outline-none focus:border-[#6EE7B7]"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setProposeTarget(null)}
                className="flex-1 py-2.5 min-h-[44px] rounded-xl eco-glass-subtle text-[#CBD5CE] hover:text-white text-xs font-bold cursor-pointer"
              >
                Bekor
              </button>
              <button
                type="submit"
                disabled={proposing}
                className="flex-1 py-2.5 min-h-[44px] rounded-xl eco-btn-neon text-xs cursor-pointer disabled:opacity-50"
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
