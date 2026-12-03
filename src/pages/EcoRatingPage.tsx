import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  School as SchoolIcon,
  User,
  Search,
  ShieldCheck,
  Award,
  Info,
  BarChart3,
  Target,
  Crown,
  Lock,
  MapPin,
  Globe,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../context/EcoContext';
import { UZBEKISTAN_REGIONS, UZBEKISTAN_DISTRICTS } from '../data/mockData';
import {
  DistrictLeaderboardDetailsResponse,
  LeaderboardPeriod,
  LeaderboardTier,
} from '../types/eco';
import { StudentCabinetRatingsPanel } from '../components/ratings/StudentCabinetRatingsPanel';
import { CompactRatingCard, CompactRatingEntry } from '../components/ratings/CompactRatingCard';
import ecoMedalPodiumImg from '../assets/images/eco_medal_podium_3d_1796305334451.jpg';

export const EcoRatingPage: React.FC = () => {
  const {
    user,
    rewardSettings,
    fetchLeaderboard,
    fetchDistrictLeaderboardDetails,
    setActiveTab,
    liveSyncVersion,
    ratingIntent,
    clearRatingIntent,
  } = useEco();

  const role = user.role;
  const isStudentOnly = role === 'student';
  const isAmbassadorOnly = role === 'ambassador';
  const isSchoolAdmin = role === 'school_admin';
  const isDistrictCoord = role === 'district_coordinator';
  const isRegionalCoord = role === 'regional_coordinator';
  const isPrivilegedChampionshipRole = ['school_admin', 'district_coordinator', 'regional_coordinator', 'super_admin'].includes(role);

  const allowedTierTabs = useMemo(() => {
    const allTabs: { id: LeaderboardTier; label: string; icon: React.ComponentType<any>; restricted?: boolean }[] = [
      { id: 'school', label: 'Maktablar', icon: SchoolIcon },
      { id: 'student', label: "O'quvchilar", icon: User },
      { id: 'district', label: 'Tumanlar', icon: MapPin },
      { id: 'regional', label: 'Viloyatlar', icon: Globe },
      { id: 'ambassador', label: 'Eko-Elchilar', icon: Award, restricted: true },
      { id: 'district_leaders', label: 'Tuman Koordinatorlari', icon: ShieldCheck, restricted: true },
    ];
    if (isStudentOnly) {
      return allTabs.filter(t => t.id === 'student');
    }
    if (isAmbassadorOnly) {
      return allTabs.filter(t => t.id === 'ambassador');
    }
    if (isSchoolAdmin) {
      return allTabs.filter(t => t.id === 'student' || t.id === 'school');
    }
    if (isDistrictCoord) {
      return allTabs.filter(t => ['school', 'student', 'ambassador', 'district_leaders'].includes(t.id));
    }
    if (isRegionalCoord) {
      return allTabs.filter(t => ['district', 'school', 'student', 'ambassador'].includes(t.id));
    }
    if (role === 'sponsor' || role === 'moderator') {
      return allTabs.filter(t => ['school', 'student', 'district', 'regional'].includes(t.id));
    }
    return allTabs;
  }, [isStudentOnly, isAmbassadorOnly, isSchoolAdmin, isDistrictCoord, isRegionalCoord, role]);

  const defaultTier: LeaderboardTier = isStudentOnly
    ? 'student'
    : isAmbassadorOnly
    ? 'ambassador'
    : allowedTierTabs[0]?.id || 'school';

  const [tier, setTier] = useState<LeaderboardTier>(() => {
    const req = ratingIntent?.tier;
    if (req && allowedTierTabs.some(t => t.id === req)) return req;
    return defaultTier;
  });
  const [period, setPeriod] = useState<LeaderboardPeriod>('monthly');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>(() =>
    (isStudentOnly || isAmbassadorOnly || isSchoolAdmin || isDistrictCoord || isRegionalCoord || ratingIntent?.filterToMyDistrict) && user.region
      ? user.region
      : 'all'
  );
  const [selectedDistrict, setSelectedDistrict] = useState<string>(() =>
    (isStudentOnly || isAmbassadorOnly || isSchoolAdmin || isDistrictCoord || ratingIntent?.filterToMyDistrict) && user.district
      ? user.district
      : 'all'
  );
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [forbiddenMsg, setForbiddenMsg] = useState<string | null>(null);
  const [districtAmbDetails, setDistrictAmbDetails] = useState<DistrictLeaderboardDetailsResponse | null>(null);
  const [districtAmbLoading, setDistrictAmbLoading] = useState(false);

  // Student Dual Compact Cards state (My School students + My District students)
  const [schoolStudentsItems, setSchoolStudentsItems] = useState<any[]>([]);
  const [schoolStudentsTotal, setSchoolStudentsTotal] = useState(0);
  const [schoolStudentsMe, setSchoolStudentsMe] = useState<any>(null);
  const [districtStudentsItems, setDistrictStudentsItems] = useState<any[]>([]);
  const [districtStudentsTotal, setDistrictStudentsTotal] = useState(0);
  const [districtStudentsMe, setDistrictStudentsMe] = useState<any>(null);
  const [studentCardsLoading, setStudentCardsLoading] = useState(false);

  // Ambassador Compact Card state
  const [ambCompactItems, setAmbCompactItems] = useState<any[]>([]);
  const [ambCompactTotal, setAmbCompactTotal] = useState(0);
  const [ambCompactMe, setAmbCompactMe] = useState<any>(null);

  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const [selectedCertificateAmbassador, setSelectedCertificateAmbassador] = useState<any>(null);

  // Keep tier and territorial filters locked to user role
  useEffect(() => {
    if (!allowedTierTabs.some(t => t.id === tier)) {
      setTier(allowedTierTabs[0]?.id || 'student');
      setPage(1);
    }
    if ((isStudentOnly || isAmbassadorOnly || isSchoolAdmin || isDistrictCoord) && user.region && user.district) {
      setSelectedRegion(user.region);
      setSelectedDistrict(user.district);
    } else if (isRegionalCoord && user.region) {
      setSelectedRegion(user.region);
    }
  }, [allowedTierTabs, tier, isStudentOnly, isAmbassadorOnly, isSchoolAdmin, isDistrictCoord, isRegionalCoord, user.region, user.district]);

  useEffect(() => {
    if (!ratingIntent) return;
    if (allowedTierTabs.some(t => t.id === ratingIntent.tier)) {
      setTier(ratingIntent.tier);
    }
    setPage(1);
    if (ratingIntent.filterToMyDistrict) {
      if (user.region) setSelectedRegion(user.region);
      if (user.district) setSelectedDistrict(user.district);
    }
    clearRatingIntent();
  }, [ratingIntent, allowedTierTabs, user.region, user.district, clearRatingIntent]);

  // Student-only dual compact leaderboards fetch
  useEffect(() => {
    if (!isStudentOnly || !user?.uid) return;
    let active = true;
    setStudentCardsLoading(true);
    Promise.all([
      fetchLeaderboard('student', {
        period,
        scope: 'school',
        region: user.region || undefined,
        district: user.district || undefined,
        limit: 80,
      }),
      fetchLeaderboard('student', {
        period,
        scope: 'district',
        region: user.region || undefined,
        district: user.district || undefined,
        limit: 80,
      }),
    ])
      .then(([schoolRes, districtRes]) => {
        if (!active) return;
        setSchoolStudentsItems(schoolRes.items || []);
        setSchoolStudentsTotal(schoolRes.total || 0);
        setSchoolStudentsMe(schoolRes.myRankEntry || null);

        setDistrictStudentsItems(districtRes.items || []);
        setDistrictStudentsTotal(districtRes.total || 0);
        setDistrictStudentsMe(districtRes.myRankEntry || null);
      })
      .finally(() => {
        if (active) setStudentCardsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isStudentOnly, user?.uid, user?.region, user?.district, user?.schoolId, period, fetchLeaderboard, liveSyncVersion]);

  // Ambassador district details & compact leaderboard fetch
  useEffect(() => {
    if (tier !== 'ambassador' || !user?.uid) return;
    let active = true;
    setDistrictAmbLoading(true);
    const regionParam = isAmbassadorOnly || isDistrictCoord ? user.region : selectedRegion !== 'all' ? selectedRegion : user.region;
    const districtParam = isAmbassadorOnly || isDistrictCoord ? user.district : selectedDistrict !== 'all' ? selectedDistrict : user.district;

    Promise.all([
      fetchDistrictLeaderboardDetails({
        region: regionParam || undefined,
        district: districtParam || undefined,
      }),
      fetchLeaderboard('ambassador', {
        period,
        region: regionParam || undefined,
        district: districtParam || undefined,
        limit: 80,
      }),
    ])
      .then(([detailsRes, lbRes]) => {
        if (!active) return;
        setDistrictAmbDetails(detailsRes);
        setAmbCompactItems(lbRes.items || []);
        setAmbCompactTotal(lbRes.total || 0);
        setAmbCompactMe(lbRes.myRankEntry || null);
      })
      .finally(() => {
        if (active) setDistrictAmbLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    tier,
    user?.uid,
    user?.region,
    user?.district,
    isAmbassadorOnly,
    isDistrictCoord,
    selectedRegion,
    selectedDistrict,
    period,
    fetchDistrictLeaderboardDetails,
    fetchLeaderboard,
    liveSyncVersion,
  ]);

  const availableDistricts = useMemo(() => {
    if (selectedRegion === 'all' || !UZBEKISTAN_DISTRICTS[selectedRegion]) return [];
    return UZBEKISTAN_DISTRICTS[selectedRegion];
  }, [selectedRegion]);

  // Standard leaderboard fetch for school_admin / coordinators / super_admin / moderator / sponsor
  useEffect(() => {
    if (isStudentOnly || isAmbassadorOnly) return;
    let mounted = true;
    setLoading(true);
    setForbiddenMsg(null);
    const effectiveScope = isSchoolAdmin && tier === 'student' ? 'school' : undefined;
    fetchLeaderboard(tier, {
      period,
      scope: effectiveScope,
      region: selectedRegion !== 'all' ? selectedRegion : undefined,
      district: selectedDistrict !== 'all' ? selectedDistrict : undefined,
      search: searchQuery.trim() || undefined,
      page,
      limit: 15,
    })
      .then(res => {
        if (!mounted) return;
        if (res.forbidden) {
          setForbiddenMsg(res.error || "Ushbu maxsus reyting faqat vakolatli a'zolar va administratorlar uchun ochiq.");
          setItems([]);
          setTotal(0);
          setTotalPages(1);
        } else {
          setItems(res.items || []);
          setTotal(res.total || 0);
          setTotalPages(res.totalPages || 1);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [
    isStudentOnly,
    isAmbassadorOnly,
    isSchoolAdmin,
    tier,
    period,
    selectedRegion,
    selectedDistrict,
    searchQuery,
    page,
    fetchLeaderboard,
    liveSyncVersion,
  ]);

  const top3 = useMemo(() => (page === 1 && !forbiddenMsg ? items.slice(0, 3) : []), [items, page, forbiddenMsg]);

  const getScoreValue = (item: any) => {
    return item.score ?? item.realScore ?? item.totalCoins ?? item.ecoCoins ?? item.awardedCoins ?? 0;
  };

  const getItemTitle = (item: any) => {
    return item.name || item.fullName || item.district || item.region || 'Ishtirokchi';
  };

  const getItemSub = (item: any) => {
    if (tier === 'district') return item.region || "O'zbekiston";
    if (tier === 'regional') return `${item.schoolsCount || 0} maktab · ${item.studentsCount || 0} o‘quvchi`;
    return item.schoolName || item.region || 'Maktab';
  };

  const getPodiumAvatar = (item: any): string | null => {
    if (item?.avatarUrl && !String(item.avatarUrl).includes('dicebear.com')) return item.avatarUrl;
    return null;
  };

  const toCompactEntries = (list: any[], subtitleMode: 'school' | 'district' | 'ambassador'): CompactRatingEntry[] =>
    list.map((it, idx) => {
      const rank = it.rank || idx + 1;
      const isMe =
        Boolean(it.isMe) ||
        (it.uid && it.uid === user.uid) ||
        (it.id && user.schoolId && it.id === user.schoolId);
      const activities =
        subtitleMode === 'ambassador'
          ? Number(it.verifiedActivitiesCount || 0) + Number(it.tasksCompletedCount || 0)
          : Number(it.reportsCount || 0) + Number(it.treesPlanted || 0);
      return {
        id: String(it.uid || it.id || idx),
        rank,
        name: it.fullName || it.name || 'Ishtirokchi',
        subtitle:
          subtitleMode === 'school'
            ? it.grade || it.schoolName || 'Maktab o‘quvchisi'
            : subtitleMode === 'ambassador'
            ? it.schoolName || it.district || 'Eko-Elchi'
            : `${it.schoolName || 'Maktab'}${it.grade ? ` · ${it.grade}` : ''}`,
        score: Number(it.score ?? it.realScore ?? it.ecoCoins ?? 0),
        xp: Number(it.ecoXP || 0),
        activitiesCount: activities,
        avatarUrl: it.avatarUrl,
        isMe,
      };
    });

  const schoolStudentsCompact = useMemo(
    () => toCompactEntries(schoolStudentsItems, 'school'),
    [schoolStudentsItems, user.uid]
  );
  const districtStudentsCompact = useMemo(
    () => toCompactEntries(districtStudentsItems, 'district'),
    [districtStudentsItems, user.uid]
  );
  const schoolStudentsMyCompact = useMemo(() => {
    if (!schoolStudentsMe) return schoolStudentsCompact.find(e => e.isMe) || null;
    return toCompactEntries([schoolStudentsMe], 'school')[0] || null;
  }, [schoolStudentsMe, schoolStudentsCompact]);
  const districtStudentsMyCompact = useMemo(() => {
    if (!districtStudentsMe) return districtStudentsCompact.find(e => e.isMe) || null;
    return toCompactEntries([districtStudentsMe], 'district')[0] || null;
  }, [districtStudentsMe, districtStudentsCompact]);

  const ambassadorCompactList = useMemo(() => {
    const raw =
      districtAmbDetails?.ambassadorRatings && districtAmbDetails.ambassadorRatings.length > 0
        ? districtAmbDetails.ambassadorRatings
        : ambCompactItems;
    return toCompactEntries(raw, 'ambassador');
  }, [districtAmbDetails, ambCompactItems, user.uid]);

  const ambassadorMyCompact = useMemo(() => {
    if (districtAmbDetails?.myAmbassadorRating) {
      return toCompactEntries([districtAmbDetails.myAmbassadorRating], 'ambassador')[0] || null;
    }
    if (ambCompactMe) return toCompactEntries([ambCompactMe], 'ambassador')[0] || null;
    return ambassadorCompactList.find(e => e.isMe) || null;
  }, [districtAmbDetails, ambCompactMe, ambassadorCompactList]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 pb-24">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-3xl p-4 sm:p-6 eco-glass-vivid">
        <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#00F5A0]/14 blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 max-w-2xl">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border border-amber-400/45 shadow-[0_0_24px_rgba(245,158,11,0.28)] shrink-0 bg-[#041B12]">
              <img
                src={ecoMedalPodiumImg}
                alt="EcoHero Reyting"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-[#00F5A0] font-mono text-[11px] font-bold tracking-wider uppercase">
                <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>
                  {isStudentOnly
                    ? 'O‘quvchi Musobaqalari · Maktab & Tuman'
                    : isAmbassadorOnly
                    ? 'Eco Elchilar Reytingi · Tuman Kesimi'
                    : 'EcoHero Musobaqalar · Jonli Reyting'}
                </span>
              </div>
              <h1 className="font-display text-xl sm:text-3xl font-black text-white tracking-tight">
                {isStudentOnly
                  ? 'Maktab va Tuman O‘quvchilar Reytingi'
                  : isAmbassadorOnly
                  ? `${user.district || 'Tuman'} Eco Elchilar Reytingi`
                  : 'ECO Reyting & Rolga Mos Musobaqalar'}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/75 leading-snug">
                {isStudentOnly
                  ? 'Faqat o‘z maktabingiz va tumaningizdagi o‘quvchilar o‘rtasidagi jonli natijalar.'
                  : isAmbassadorOnly
                  ? 'Tumandagi Eco Elchilarning tasdiqlangan ekologik faolliklari bo‘yicha reytingi.'
                  : 'Tasdiqlangan ekologik faoliyatlar asosida shakllanadigan rolga mos jonli jadval.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setShowFormulaModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-subtle hover:border-emerald-400/45 text-white text-xs font-bold cursor-pointer transition-all"
            >
              <Info className="w-4 h-4 text-[#00F5A0]" />
              <span>Ball Formulasi</span>
            </button>
            {isPrivilegedChampionshipRole && (
              <button
                onClick={() => {
                  setActiveTab('admin');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl eco-btn-neon text-xs cursor-pointer"
              >
                <Crown className="w-4 h-4" />
                <span>Kabinetda Chempionat</span>
              </button>
            )}
          </div>
        </div>

        {/* Period Switcher + Role-Gated Tier Switcher */}
        <div className="mt-4 pt-4 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-2 relative z-10">
          {allowedTierTabs.length > 1 ? (
            <div className="flex flex-wrap gap-2">
              {allowedTierTabs.map(t => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTier(t.id);
                    setPage(1);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    tier === t.id
                      ? 'eco-btn-neon'
                      : 'eco-glass-subtle text-emerald-100/80 hover:text-white hover:border-emerald-400/40'
                  }`}
                >
                  <t.icon className="w-4 h-4" />
                  <span>{t.label}</span>
                  {t.restricted && <Lock className="w-3 h-3 text-amber-400" />}
                </button>
              ))}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[40px] rounded-xl eco-glass-subtle border-[#00F5A0]/30 text-xs font-bold text-[#00F5A0]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isStudentOnly
                  ? `${user.schoolName || 'Maktabingiz'} · ${user.district || 'Tumaningiz'}`
                  : `${user.district || 'Tumaningiz'} Eco Elchilari`}
              </span>
            </div>
          )}

          {/* Period Switcher */}
          <div className="flex items-center gap-1 eco-glass-subtle p-1 rounded-xl">
            {([
              { id: 'monthly', label: 'Oylik' },
              { id: 'quarterly', label: 'Choraklik' },
              { id: 'yearly', label: 'Yillik' },
            ] as const).map(tf => (
              <button
                key={tf.id}
                onClick={() => {
                  setPeriod(tf.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  period === tf.id
                    ? 'bg-[#00F5A0] text-[#03150D]'
                    : 'text-emerald-100/70 hover:text-white'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* STRICT STUDENT VIEW: ONLY 2 Compact Dark/Neon Cards + Personal Monthly Goal Panel */}
      {isStudentOnly && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CompactRatingCard
              title="Maktabimdagi o‘quvchilar reytingi"
              subtitle={user.schoolName || 'Sizning maktabingiz'}
              badgeLabel="Maktab TOP-5"
              accentIcon={<SchoolIcon className="w-3.5 h-3.5" />}
              entries={schoolStudentsCompact}
              myEntry={schoolStudentsMyCompact}
              totalCount={schoolStudentsTotal}
              loading={studentCardsLoading}
              emptyText="Maktabingiz o‘quvchilari ro‘yxati shakllanmoqda."
              scoreUnit="ECO"
            />
            <CompactRatingCard
              title="Tumanimdagi o‘quvchilar reytingi"
              subtitle={`${user.district || 'Sizning tumaningiz'} · ${user.region || ''}`}
              badgeLabel="Tuman TOP-5"
              accentIcon={<MapPin className="w-3.5 h-3.5" />}
              entries={districtStudentsCompact}
              myEntry={districtStudentsMyCompact}
              totalCount={districtStudentsTotal}
              loading={studentCardsLoading}
              emptyText="Tumaningiz o‘quvchilari ro‘yxati shakllanmoqda."
              scoreUnit="ECO"
            />
          </div>

          {user?.uid && <StudentCabinetRatingsPanel />}
        </div>
      )}

      {/* STRICT AMBASSADOR VIEW: ONLY Own District Eco-Elchilar Compact Card */}
      {isAmbassadorOnly && (
        <div className="space-y-4">
          <CompactRatingCard
            title={`${districtAmbDetails?.district || user.district || 'Tuman'} · Eco Elchilar Reytingi`}
            subtitle={`Tasdiqlangan faoliyatlar & topshiriqlar · Oy yakuniga ${districtAmbDetails?.daysRemainingInMonth ?? '—'} kun qoldi`}
            badgeLabel="Tuman Eco Elchilari"
            accentIcon={<Award className="w-3.5 h-3.5" />}
            entries={ambassadorCompactList}
            myEntry={ambassadorMyCompact}
            totalCount={districtAmbDetails?.totalAmbassadorsInDistrict || ambCompactTotal || ambassadorCompactList.length}
            loading={districtAmbLoading}
            emptyText={`${user.district || 'Tumaningiz'} bo'yicha hozircha Eco Elchilar reytingi shakllanmoqda.`}
            scoreUnit="ball"
            maxPreview={6}
            onActionClick={entry => setSelectedCertificateAmbassador(entry)}
            actionLabel="Sertifikat"
          />
        </div>
      )}

      {/* SCHOOL ADMIN / COORDINATORS / SUPER ADMIN / MODERATOR / SPONSOR VIEW */}
      {!isStudentOnly && !isAmbassadorOnly && (
        <>
          {/* Permission-Gated Banner if 403 */}
          {forbiddenMsg && (
            <div className="p-8 rounded-3xl eco-glass-card border-amber-500/35 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-white uppercase">Ruxsat Cheklangan (403)</h2>
              <p className="text-xs text-emerald-100/75 max-w-lg mx-auto">{forbiddenMsg}</p>
            </div>
          )}

          {/* Compact Dark/Neon Overview Card for Quick Inspection */}
          {!forbiddenMsg && (
            <CompactRatingCard
              title={`${allowedTierTabs.find(t => t.id === tier)?.label || 'Reyting'} — Tezkor TOP-5`}
              subtitle={
                isSchoolAdmin
                  ? `${user.schoolName || ''} · ${user.district || ''}`
                  : isDistrictCoord
                  ? `${user.district || ''} tumani kesimi`
                  : isRegionalCoord
                  ? `${user.region || ''} viloyati kesimi`
                  : 'Platforma bo‘yicha jonli reyting'
              }
              badgeLabel="Jonli TOP-5"
              entries={items.map((it, i) => ({
                id: String(it.uid || it.id || i),
                rank: it.rank || (page - 1) * 15 + i + 1,
                name: getItemTitle(it),
                subtitle: getItemSub(it),
                score: Number(getScoreValue(it)),
                xp: Number(it.ecoXP || 0),
                isMe: Boolean((it.uid && it.uid === user.uid) || (it.id && it.id === user.schoolId)),
              }))}
              totalCount={total}
              loading={loading}
              scoreUnit="ECO"
            />
          )}

          {/* Illuminated Top 3 Podium */}
          {top3.length >= 1 && (
            <div className="relative rounded-3xl p-4 sm:p-6 eco-glass-vivid overflow-hidden">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgba(0,245,160,0.18),transparent_70%)]" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end pt-3 relative z-10">
                {top3[1] && (() => {
                  const avatar2 = getPodiumAvatar(top3[1]);
                  const title2 = getItemTitle(top3[1]);
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="order-2 md:order-1 relative rounded-2xl eco-glass-vivid eco-pressable border-emerald-400/35 p-5 text-center space-y-2.5"
                    >
                      <div className="relative mx-auto w-16 h-16">
                        {avatar2 ? (
                          <img
                            src={avatar2}
                            alt={title2}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-300 shadow-lg bg-[#041B12]"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-2xl eco-glass-subtle border-2 border-emerald-300 flex items-center justify-center text-emerald-300 font-black text-xl">
                            {title2.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-emerald-300 text-[#03150D] text-[11px] font-black font-mono">
                          #2
                        </span>
                      </div>
                      <div className="pt-1">
                        <div className="font-display font-extrabold text-white text-base truncate">{title2}</div>
                        <div className="text-xs text-emerald-100/70 truncate">{getItemSub(top3[1])}</div>
                      </div>
                      <div className="p-3 rounded-2xl eco-glass-subtle">
                        <div className="text-[10px] uppercase tracking-wider text-emerald-100/70 font-bold">Ball / EcoCoin</div>
                        <div className="text-xl font-black font-mono text-white tabular-nums">
                          {Number(getScoreValue(top3[1])).toLocaleString()}
                        </div>
                      </div>
                    </motion.div>
                  );
                })()}

                {top3[0] && (() => {
                  const avatar1 = getPodiumAvatar(top3[0]);
                  const title1 = getItemTitle(top3[0]);
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="order-1 md:order-2 relative rounded-3xl eco-glass-vivid border-2 border-amber-400/75 p-7 text-center space-y-3.5 md:-translate-y-4 shadow-[0_18px_45px_-12px_rgba(245,158,11,0.38)]"
                    >
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                        <Crown className="w-3.5 h-3.5 text-amber-300" />
                        <span>1-O&apos;rin Chempioni</span>
                      </div>
                      <div className="relative mx-auto w-20 h-20">
                        {avatar1 ? (
                          <img
                            src={avatar1}
                            alt={title1}
                            referrerPolicy="no-referrer"
                            className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-400 shadow-xl bg-[#041B12]"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-2xl eco-glass-subtle border-2 border-amber-400 flex items-center justify-center text-amber-300">
                            <Trophy className="w-9 h-9" />
                          </div>
                        )}
                        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-amber-400 text-[#03150D] text-xs font-black font-mono shadow">
                          #1
                        </span>
                      </div>
                      <div className="pt-1">
                        <div className="font-display font-black text-white text-lg truncate">{title1}</div>
                        <div className="text-xs text-[#00F5A0] truncate">{getItemSub(top3[0])}</div>
                      </div>
                      <div className="p-3.5 rounded-2xl eco-glass-subtle border-amber-400/35">
                        <div className="text-[10px] uppercase tracking-wider text-amber-300 font-bold">Umumiy Ball</div>
                        <div className="text-2xl font-black font-mono text-amber-400 tabular-nums">
                          {Number(getScoreValue(top3[0])).toLocaleString()} ECO
                        </div>
                      </div>
                    </motion.div>
                  );
                })()}

                {top3[2] && (() => {
                  const avatar3 = getPodiumAvatar(top3[2]);
                  const title3 = getItemTitle(top3[2]);
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="order-3 relative rounded-3xl eco-glass-card border-amber-500/35 p-6 text-center space-y-3"
                    >
                      <div className="relative mx-auto w-16 h-16">
                        {avatar3 ? (
                          <img
                            src={avatar3}
                            alt={title3}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-500 shadow-lg bg-[#041B12]"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-2xl eco-glass-subtle border-2 border-amber-500 flex items-center justify-center text-amber-400 font-black text-xl">
                            {title3.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-amber-600 text-white text-[11px] font-black font-mono">
                          #3
                        </span>
                      </div>
                      <div className="pt-1">
                        <div className="font-display font-extrabold text-white text-base truncate">{title3}</div>
                        <div className="text-xs text-emerald-100/70 truncate">{getItemSub(top3[2])}</div>
                      </div>
                      <div className="p-3 rounded-2xl eco-glass-subtle border-amber-500/20">
                        <div className="text-[10px] uppercase tracking-wider text-emerald-100/70 font-bold">Ball / EcoCoin</div>
                        <div className="text-xl font-black font-mono text-amber-400 tabular-nums">
                          {Number(getScoreValue(top3[2])).toLocaleString()}
                        </div>
                      </div>
                    </motion.div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* Filter and Search Bar */}
          <div className="p-4 rounded-2xl eco-glass-card flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Qidiruv (nom, maktab, hudud)..."
                  className="w-full min-h-[44px] pl-8 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none"
                />
              </div>

              {!isSchoolAdmin && !isDistrictCoord && !isRegionalCoord && (
                <select
                  value={selectedRegion}
                  onChange={e => {
                    setSelectedRegion(e.target.value);
                    setSelectedDistrict('all');
                    setPage(1);
                  }}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none"
                >
                  <option value="all" className="bg-[#041B12] text-white">Barcha viloyatlar</option>
                  {UZBEKISTAN_REGIONS.map(reg => (
                    <option key={reg} value={reg} className="bg-[#041B12] text-white">{reg}</option>
                  ))}
                </select>
              )}

              {!isSchoolAdmin && !isDistrictCoord && availableDistricts.length > 0 && (
                <select
                  value={selectedDistrict}
                  onChange={e => {
                    setSelectedDistrict(e.target.value);
                    setPage(1);
                  }}
                  className="min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none"
                >
                  <option value="all" className="bg-[#041B12] text-white">Barcha tumanlar</option>
                  {availableDistricts.map(dist => (
                    <option key={dist} value={dist} className="bg-[#041B12] text-white">{dist}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Main Leaderboard Table */}
          {!forbiddenMsg && (
            <div className="rounded-3xl eco-glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-emerald-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#00F5A0]" />
                  <h3 className="font-display font-extrabold text-sm text-white uppercase">
                    {allowedTierTabs.find(t => t.id === tier)?.label} Reytingi ({period})
                  </h3>
                </div>
                <span className="text-xs text-emerald-100/75 font-mono tabular-nums">
                  Jami: {total} ta natija
                </span>
              </div>

              <div>
                {loading && items.length === 0 ? (
                  <div className="p-12 text-center text-xs text-emerald-100/70 font-bold uppercase">
                    Reyting ma&apos;lumotlari yuklanmoqda...
                  </div>
                ) : items.length === 0 ? (
                  <div className="p-12 text-center text-xs text-emerald-100/70 font-bold uppercase">
                    Tanlangan filtrlar bo‘yicha natijalar topilmadi
                  </div>
                ) : (
                  <>
                    <div className="md:hidden divide-y divide-emerald-500/15">
                      {items.map((item, idx) => {
                        const rank = item.rank || (page - 1) * 15 + idx + 1;
                        const isSelf =
                          (item.uid && item.uid === user.uid) ||
                          (item.id && item.id === user.schoolId);
                        return (
                          <div
                            key={item.id || item.uid || idx}
                            className={`p-4 space-y-2 text-xs ${isSelf ? 'bg-emerald-500/15' : ''}`}
                          >
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-black text-xs shrink-0 tabular-nums ${
                                    rank === 1
                                      ? 'bg-amber-400 text-[#03150D]'
                                      : rank === 2
                                      ? 'bg-emerald-300 text-[#03150D]'
                                      : rank === 3
                                      ? 'bg-amber-600 text-white'
                                      : 'eco-glass-subtle text-emerald-100/85'
                                  }`}
                                >
                                  {rank}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-bold text-white truncate flex items-center gap-1.5">
                                    <span className="truncate">{getItemTitle(item)}</span>
                                    {isSelf && (
                                      <span className="text-[10px] font-bold text-[#00F5A0] shrink-0">(Siz)</span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-emerald-100/70 truncate">
                                    {item.region || '-'}
                                    {item.district ? ` · ${item.district}` : ''}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="font-black font-mono text-amber-400 tabular-nums">
                                  {Number(getScoreValue(item)).toLocaleString()} ECO
                                </div>
                                {tier === 'ambassador' && (
                                  <button
                                    onClick={() => setSelectedCertificateAmbassador(item)}
                                    className="mt-1 min-h-[36px] px-2.5 py-1 rounded-lg bg-emerald-500/15 text-[#00F5A0] border border-emerald-500/35 text-[10px] font-bold cursor-pointer"
                                  >
                                    Sertifikat
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="sticky top-0 z-10 bg-[#041B12]/95 backdrop-blur-md text-emerald-100/75 font-semibold border-b border-emerald-500/20">
                          <tr>
                            <th className="py-4 px-4 w-14 text-center">#</th>
                            <th className="py-4 px-4">Ishtirokchi / Hudud</th>
                            <th className="py-4 px-4">Viloyat / Tuman</th>
                            <th className="py-4 px-4 text-center">Faollik Ko&apos;rsatkichlari</th>
                            <th className="py-4 px-4 text-right">Ball / EcoCoin</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-500/15 font-medium">
                          {items.map((item, idx) => {
                            const rank = item.rank || (page - 1) * 15 + idx + 1;
                            const isSelf =
                              (item.uid && item.uid === user.uid) ||
                              (item.id && item.id === user.schoolId);
                            const rowAvatar = getPodiumAvatar(item);
                            const rowTitle = getItemTitle(item);
                            return (
                              <tr
                                key={item.id || item.uid || idx}
                                className={`hover:bg-emerald-500/[0.08] transition-colors ${
                                  isSelf ? 'bg-emerald-500/15' : ''
                                }`}
                              >
                                <td className="py-4 px-4 text-center font-bold font-mono text-emerald-100/85 tabular-nums">
                                  {rank}
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-3">
                                    {rowAvatar ? (
                                      <img
                                        src={rowAvatar}
                                        alt={rowTitle}
                                        referrerPolicy="no-referrer"
                                        className="w-8 h-8 rounded-xl object-cover border border-emerald-500/35 bg-[#041B12] shrink-0"
                                      />
                                    ) : (
                                      <div className="w-8 h-8 rounded-xl eco-glass-subtle border border-emerald-500/35 flex items-center justify-center text-[#00F5A0] font-black text-xs shrink-0">
                                        {rowTitle.charAt(0).toUpperCase()}
                                      </div>
                                    )}
                                    <div>
                                      <div className="font-bold text-white flex items-center gap-2">
                                        <span>{rowTitle}</span>
                                        {isSelf && (
                                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[#00F5A0] text-[10px] font-bold">
                                            Siz
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[11px] text-emerald-100/70">{getItemSub(item)}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-emerald-100/85">
                                  <div>{item.region || '-'}</div>
                                  <div className="text-[11px] text-emerald-100/65">{item.district || ''}</div>
                                </td>
                                <td className="py-4 px-4 text-center text-emerald-100/85 tabular-nums">
                                  {tier === 'school' && (
                                    <span>
                                      {item.registeredStudentsCount || item.studentsCount || 0} o‘quvchi · {item.treesPlanted || 0} daraxt
                                    </span>
                                  )}
                                  {tier === 'student' && (
                                    <span>
                                      {item.reportsCount || 0} hisobot · {item.treesPlanted || 0} daraxt
                                    </span>
                                  )}
                                  {tier === 'ambassador' && (
                                    <span>
                                      {item.tasksCompletedCount || 0} vazifa · {item.mediaCount || 0} media
                                    </span>
                                  )}
                                  {(tier === 'district' || tier === 'regional' || tier === 'district_leaders') && (
                                    <span>
                                      {item.schoolsCount || item.schoolsCount === 0 ? `${item.schoolsCount} maktab · ` : ''}
                                      {item.resolvedCount || item.reportsResolved || 0} hal etilgan
                                    </span>
                                  )}
                                </td>
                                <td className="py-4 px-4 text-right">
                                  <div className="flex items-center justify-end gap-3">
                                    <span className="font-black font-mono text-amber-400 text-sm tabular-nums">
                                      {Number(getScoreValue(item)).toLocaleString()} ECO
                                    </span>
                                    {tier === 'ambassador' && (
                                      <button
                                        onClick={() => setSelectedCertificateAmbassador(item)}
                                        className="min-h-[38px] px-2.5 py-1 rounded-lg bg-emerald-500/15 text-[#00F5A0] border border-emerald-500/35 text-[10px] font-bold hover:bg-[#00F5A0] hover:text-[#03150D] cursor-pointer transition-colors"
                                      >
                                        Sertifikat
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>

              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-emerald-500/20 flex items-center justify-between text-xs text-emerald-100/75">
                  <span className="tabular-nums">
                    Sahifa {page} / {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      disabled={page <= 1}
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      className="min-h-[44px] px-3.5 py-1.5 rounded-lg eco-glass-subtle text-white disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Oldingi
                    </button>
                    <button
                      disabled={page >= totalPages}
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      className="min-h-[44px] px-3.5 py-1.5 rounded-lg eco-glass-subtle text-white disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                    >
                      Keyingi <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Ambassador Certificate Modal */}
      <AnimatePresence>
        {selectedCertificateAmbassador && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-3xl eco-glass-panel border-2 border-amber-400/50 p-8 space-y-5 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-black uppercase tracking-widest text-[#00F5A0]">
                  Rasmiy Eko-Elchi Sertifikati
                </div>
                <h3 className="text-2xl font-black text-white">{selectedCertificateAmbassador.name || getItemTitle(selectedCertificateAmbassador)}</h3>
                <p className="text-xs text-emerald-100/75">{selectedCertificateAmbassador.subtitle || getItemSub(selectedCertificateAmbassador)}</p>
              </div>
              <div className="p-4 rounded-2xl eco-glass-subtle space-y-1 text-xs tabular-nums">
                <div className="font-bold text-amber-300">Tasdiqlangan Eko-Elchi</div>
                <div className="font-mono text-emerald-100/75">
                  Ball: {Number(selectedCertificateAmbassador.score ?? getScoreValue(selectedCertificateAmbassador)).toLocaleString()} ECO
                </div>
              </div>
              <button
                onClick={() => setSelectedCertificateAmbassador(null)}
                className="w-full min-h-[44px] py-3 rounded-xl eco-btn-neon text-xs cursor-pointer"
              >
                Yopish
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Formula Modal Driven by Dynamic rewardSettings */}
      <AnimatePresence>
        {showFormulaModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-xl rounded-3xl eco-glass-panel p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-[#00F5A0] flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white">Ball Formulasi & Qoidalar</h3>
                    <p className="text-xs text-emerald-100/70">Super Admin sozlamalariga ulangan joriy mezonlar</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowFormulaModal(false)}
                  aria-label="Yopish"
                  className="min-h-[44px] min-w-[44px] rounded-lg eco-glass-subtle text-emerald-100/75 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs tabular-nums">
                <div className="p-3 rounded-xl eco-glass-subtle flex justify-between">
                  <span className="text-emerald-100/85">Tasdiqlangan muammo</span>
                  <span className="font-mono font-bold text-[#00F5A0]">+{rewardSettings.problemVerified} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-glass-subtle flex justify-between">
                  <span className="text-emerald-100/85">Hal etilgan muammo</span>
                  <span className="font-mono font-bold text-[#00F5A0]">+{rewardSettings.problemResolved} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-glass-subtle flex justify-between">
                  <span className="text-emerald-100/85">Daraxt ekish videosi</span>
                  <span className="font-mono font-bold text-[#00F5A0]">+{rewardSettings.treePlanting} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-glass-subtle flex justify-between">
                  <span className="text-emerald-100/85">Chiqindi saralash</span>
                  <span className="font-mono font-bold text-[#00F5A0]">+{rewardSettings.wasteSorting} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-glass-subtle flex justify-between">
                  <span className="text-emerald-100/85">Kunlik Eko-Viktorina</span>
                  <span className="font-mono font-bold text-amber-400">+{rewardSettings.dailyQuiz} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-glass-subtle flex justify-between">
                  <span className="text-emerald-100/85">Elchi topshirig‘i</span>
                  <span className="font-mono font-bold text-amber-400">+{rewardSettings.ambassadorTaskBonus} ECO</span>
                </div>
              </div>

              <button
                onClick={() => setShowFormulaModal(false)}
                className="w-full min-h-[44px] py-3 rounded-xl eco-btn-neon text-xs cursor-pointer"
              >
                Tushundim
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
