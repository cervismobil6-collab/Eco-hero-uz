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
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
} from '../components/common/Eco3DPrimitives';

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
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 space-y-3.5 pb-24">
      {/* Page Header — Charcoal Hero */}
      <Eco3DSurface variant="charcoal" className="p-3 sm:p-4 text-white">
        <div className="pointer-events-none absolute -right-14 -top-14 w-52 h-52 rounded-full bg-[#B84233]/20 blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3 max-w-2xl">
            <div className="eco-photo-frame w-12 h-12 sm:w-14 sm:h-14 rounded-xl shrink-0">
              <img
                src={ecoMedalPodiumImg}
                alt="EcoHero Reyting"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-0.5 min-w-0">
              <EcoMetaLine
                items={[
                  isStudentOnly
                    ? 'O‘quvchi Musobaqalari'
                    : isAmbassadorOnly
                    ? 'Eco Elchilar Reytingi'
                    : 'EcoHero Musobaqalar',
                  'Jonli Reyting',
                ]}
                className="text-[#FFD166]"
              />
              <h1 className="font-display text-lg sm:text-2xl font-black text-white tracking-tight">
                {isStudentOnly
                  ? 'Maktab va Tuman O‘quvchilar Reytingi'
                  : isAmbassadorOnly
                  ? `${user.district || 'Tuman'} Eco Elchilar Reytingi`
                  : 'ECO Reyting & Rolga Mos Musobaqalar'}
              </h1>
              <p className="text-[11px] sm:text-xs text-[#D5C8BA] leading-snug">
                {isStudentOnly
                  ? 'Faqat o‘z maktabingiz va tumaningizdagi o‘quvchilar o‘rtasidagi jonli natijalar.'
                  : isAmbassadorOnly
                  ? 'Tumandagi Eco Elchilarning tasdiqlangan ekologik faolliklari bo‘yicha reytingi.'
                  : 'Tasdiqlangan ekologik faoliyatlar asosida shakllanadigan rolga mos jonli jadval.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setShowFormulaModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl eco-btn-brown text-xs font-bold cursor-pointer transition-all"
            >
              <Info className="w-3.5 h-3.5 text-[#FFD166]" />
              <span>Ball Formulasi</span>
            </button>
            {isPrivilegedChampionshipRole && (
              <button
                onClick={() => {
                  setActiveTab('admin');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl eco-btn-crimson text-xs cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Kabinetda Chempionat</span>
              </button>
            )}
          </div>
        </div>

        {/* Period Switcher + Role-Gated Tier Switcher */}
        <div className="mt-3 pt-3 border-t border-[#8B5A3C]/35 flex flex-wrap items-center justify-between gap-2 relative z-10">
          {allowedTierTabs.length > 1 ? (
            <div className="flex flex-wrap gap-2">
              {allowedTierTabs.map((t, idx) => {
                const activeCls =
                  idx % 3 === 0
                    ? 'eco-btn-neon'
                    : idx % 3 === 1
                    ? 'eco-btn-crimson'
                    : 'eco-btn-brown';
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTier(t.id);
                      setPage(1);
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      tier === t.id
                        ? activeCls
                        : 'bg-white/10 border border-white/18 text-white hover:bg-white/18'
                    }`}
                  >
                    <t.icon className="w-4 h-4" />
                    <span>{t.label}</span>
                    {t.restricted && <Lock className="w-3 h-3 text-[#FFD166]" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[40px] rounded-xl bg-[#2D6A42] border border-[#6EE7B7]/35 text-xs font-bold text-white">
              <Sparkles className="w-3.5 h-3.5 text-[#FFD166]" />
              <span>
                {isStudentOnly
                  ? `${user.schoolName || 'Maktabingiz'} · ${user.district || 'Tumaningiz'}`
                  : `${user.district || 'Tumaningiz'} Eco Elchilari`}
              </span>
            </div>
          )}

          {/* Period Switcher */}
          <div className="flex items-center gap-1 bg-[#14110F]/75 border border-[#8B5A3C]/35 p-1 rounded-xl">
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
                    ? 'bg-[#B84233] text-white shadow-sm'
                    : 'text-[#D5C8BA] hover:text-white'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>
      </Eco3DSurface>

      {/* STRICT STUDENT VIEW: ONLY 2 Compact Cards + Personal Monthly Goal Panel */}
      {isStudentOnly && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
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
            <div className="p-8 rounded-3xl eco-glass-card border-[#D6A83E]/45 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#FAF3E3] border border-[#D6A83E]/45 text-[#D6A83E] flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-[#26352A] uppercase">Ruxsat Cheklangan (403)</h2>
              <p className="text-xs text-[#73776C] max-w-lg mx-auto">{forbiddenMsg}</p>
            </div>
          )}

          {/* Compact Overview Card for Quick Inspection */}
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

          {/* Illuminated 3D Top 3 Podium — Terracotta #1, Crisp White #2, Charcoal #3 */}
          {top3.length >= 1 && (
            <Eco3DSurface variant="brown" className="p-3 sm:p-4 text-white">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(255,209,102,0.16),transparent_70%)]" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end pt-2 relative z-10">
                {top3[1] && (() => {
                  const avatar2 = getPodiumAvatar(top3[1]);
                  const title2 = getItemTitle(top3[1]);
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="order-2 md:order-1 relative rounded-2xl bg-white eco-pressable border-2 border-[#2D6A42] p-3.5 text-center space-y-2 shadow-lg text-[#1C1917]"
                    >
                      <div className="relative mx-auto w-13 h-13">
                        {avatar2 ? (
                          <img
                            src={avatar2}
                            alt={title2}
                            referrerPolicy="no-referrer"
                            className="w-13 h-13 rounded-xl object-cover border-2 border-[#2D6A42] shadow-md bg-[#EDE3D5]"
                          />
                        ) : (
                          <div className="w-13 h-13 rounded-xl bg-[#2D6A42] border-2 border-[#2D6A42] flex items-center justify-center text-white font-black text-lg">
                            {title2.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-[#1E1916] text-white text-[10px] font-black font-mono border border-white/25">
                          #2
                        </span>
                      </div>
                      <div className="pt-0.5">
                        <div className="font-display font-extrabold text-[#1C1917] text-sm truncate">{title2}</div>
                        <div className="text-[11px] text-[#5C554E] truncate">{getItemSub(top3[1])}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#6D442B]/20">
                        <div className="text-[9.5px] uppercase tracking-wider text-[#5C554E] font-bold">Ball / EcoCoin</div>
                        <div className="text-lg font-black font-mono text-[#2D6A42] tabular-nums">
                          <AnimatedMetricNumber value={Number(getScoreValue(top3[1]))} />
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
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="order-1 md:order-2 relative rounded-2xl bg-gradient-to-br from-[#9E3329] to-[#B84233] border-2 border-[#FFD166] p-4 text-center space-y-2.5 md:-translate-y-2 shadow-[0_14px_30px_-10px_rgba(28,25,23,0.48)] text-white"
                    >
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1E1916]/65 border border-[#FFD166]/65 text-[#FFD166] text-[10px] font-black uppercase tracking-wider">
                        <Crown className="w-3 h-3 text-[#FFD166]" />
                        <span>1-O&apos;rin Chempioni</span>
                      </div>
                      <div className="relative mx-auto w-16 h-16">
                        {avatar1 ? (
                          <img
                            src={avatar1}
                            alt={title1}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-2xl object-cover border-2 border-[#FFD166] shadow-lg bg-[#1E1916]"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-2xl bg-[#1E1916] border-2 border-[#FFD166] flex items-center justify-center text-[#FFD166]">
                            <Trophy className="w-7 h-7" />
                          </div>
                        )}
                        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#FFD166] text-[#1C1917] text-[11px] font-black font-mono shadow">
                          #1
                        </span>
                      </div>
                      <div className="pt-0.5">
                        <div className="font-display font-black text-white text-base truncate">{title1}</div>
                        <div className="text-[11px] text-[#FFE8DF] font-semibold truncate">{getItemSub(top3[0])}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#1E1916]/55 border border-white/18">
                        <div className="text-[9.5px] uppercase tracking-wider text-[#EFE5DA] font-bold">Umumiy Ball</div>
                        <div className="text-xl font-black font-mono text-[#FFD166] tabular-nums">
                          <AnimatedMetricNumber value={Number(getScoreValue(top3[0]))} suffix=" ECO" />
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
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="order-3 relative rounded-2xl bg-[#1E1916] border-2 border-[#8B5A3C] p-3.5 text-center space-y-2 shadow-lg text-white"
                    >
                      <div className="relative mx-auto w-13 h-13">
                        {avatar3 ? (
                          <img
                            src={avatar3}
                            alt={title3}
                            referrerPolicy="no-referrer"
                            className="w-13 h-13 rounded-xl object-cover border-2 border-[#8B5A3C] shadow-md bg-[#2C2420]"
                          />
                        ) : (
                          <div className="w-13 h-13 rounded-xl bg-[#6D442B] border-2 border-[#C69C72] flex items-center justify-center text-white font-black text-lg">
                            {title3.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-[#6D442B] text-white text-[10px] font-black font-mono">
                          #3
                        </span>
                      </div>
                      <div className="pt-0.5">
                        <div className="font-display font-extrabold text-white text-sm truncate">{title3}</div>
                        <div className="text-[11px] text-[#D5C8BA] truncate">{getItemSub(top3[2])}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/8 border border-white/15">
                        <div className="text-[9.5px] uppercase tracking-wider text-[#C7B7A6] font-bold">Ball / EcoCoin</div>
                        <div className="text-lg font-black font-mono text-[#6EE7B7] tabular-nums">
                          <AnimatedMetricNumber value={Number(getScoreValue(top3[2]))} />
                        </div>
                      </div>
                    </motion.div>
                  );
                })()}
              </div>
            </Eco3DSurface>
          )}

          {/* Filter and Search Bar */}
          <div className="p-4 rounded-2xl eco-glass-card flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#73776C]" />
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
                  <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Barcha viloyatlar</option>
                  {UZBEKISTAN_REGIONS.map(reg => (
                    <option key={reg} value={reg} className="bg-[#F5F1E7] text-[#26352A]">{reg}</option>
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
                  <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Barcha tumanlar</option>
                  {availableDistricts.map(dist => (
                    <option key={dist} value={dist} className="bg-[#F5F1E7] text-[#26352A]">{dist}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Main Leaderboard Table */}
          {!forbiddenMsg && (
            <div className="rounded-3xl eco-glass-card overflow-hidden">
              <div className="px-6 py-4 bg-[#1E1916] text-white border-b border-[#8B5A3C]/35 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#6EE7B7]" />
                  <h3 className="font-display font-extrabold text-sm text-white uppercase">
                    {allowedTierTabs.find(t => t.id === tier)?.label} Reytingi ({period})
                  </h3>
                </div>
                <span className="text-xs text-[#FFD166] font-mono tabular-nums font-bold">
                  Jami: {total} ta natija
                </span>
              </div>

              <div>
                {loading && items.length === 0 ? (
                  <div className="p-12 text-center text-xs text-[#73776C] font-bold uppercase">
                    Reyting ma&apos;lumotlari yuklanmoqda...
                  </div>
                ) : items.length === 0 ? (
                  <div className="p-12 text-center text-xs text-[#73776C] font-bold uppercase">
                    Tanlangan filtrlar bo‘yicha natijalar topilmadi
                  </div>
                ) : (
                  <>
                    <div className="md:hidden divide-y divide-[#8B6545]/15">
                      {items.map((item, idx) => {
                        const rank = item.rank || (page - 1) * 15 + idx + 1;
                        const isSelf =
                          (item.uid && item.uid === user.uid) ||
                          (item.id && item.id === user.schoolId);
                        return (
                          <div
                            key={item.id || item.uid || idx}
                            className={`p-4 space-y-2 text-xs ${isSelf ? 'bg-[#EAF3EC]' : ''}`}
                          >
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-black text-xs shrink-0 tabular-nums ${
                                    rank === 1
                                      ? 'bg-[#D6A83E] text-[#26352A]'
                                      : rank === 2
                                      ? 'bg-[#CBD5E1] text-[#26352A]'
                                      : rank === 3
                                      ? 'bg-[#B58A60] text-[#F5F1E7]'
                                      : 'bg-[#E8DCC5] text-[#26352A]'
                                  }`}
                                >
                                  {rank}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-bold text-[#26352A] truncate flex items-center gap-1.5">
                                    <span className="truncate">{getItemTitle(item)}</span>
                                    {isSelf && (
                                      <span className="text-[10px] font-bold text-[#3F7950] shrink-0">(Siz)</span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-[#73776C] truncate">
                                    {item.region || '-'}
                                    {item.district ? ` · ${item.district}` : ''}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="font-black font-mono text-[#8B6545] tabular-nums">
                                  {Number(getScoreValue(item)).toLocaleString()} ECO
                                </div>
                                {tier === 'ambassador' && (
                                  <button
                                    onClick={() => setSelectedCertificateAmbassador(item)}
                                    className="mt-1 min-h-[36px] px-2.5 py-1 rounded-lg bg-[#3F7950]/12 text-[#3F7950] border border-[#3F7950]/35 text-[10px] font-bold cursor-pointer"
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
                        <thead className="sticky top-0 z-10 bg-[#E8DCC5]/92 backdrop-blur-xl text-[#26352A] font-semibold border-b border-[#8B6545]/18">
                          <tr>
                            <th className="py-4 px-4 w-14 text-center">#</th>
                            <th className="py-4 px-4">Ishtirokchi / Hudud</th>
                            <th className="py-4 px-4">Viloyat / Tuman</th>
                            <th className="py-4 px-4 text-center">Faollik Ko&apos;rsatkichlari</th>
                            <th className="py-4 px-4 text-right">Ball / EcoCoin</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#8B6545]/15 font-medium">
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
                                className={`hover:bg-[#E8DCC5]/45 transition-colors ${
                                  isSelf ? 'bg-[#EAF3EC]' : ''
                                }`}
                              >
                                <td className="py-4 px-4 text-center font-bold font-mono text-[#26352A] tabular-nums">
                                  {rank}
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center gap-3">
                                    {rowAvatar ? (
                                      <img
                                        src={rowAvatar}
                                        alt={rowTitle}
                                        referrerPolicy="no-referrer"
                                        className="w-8 h-8 rounded-xl object-cover border border-[#8B6545]/30 bg-[#E8DCC5] shrink-0"
                                      />
                                    ) : (
                                      <div className="w-8 h-8 rounded-xl bg-[#E8DCC5] border border-[#8B6545]/25 flex items-center justify-center text-[#3F7950] font-black text-xs shrink-0">
                                        {rowTitle.charAt(0).toUpperCase()}
                                      </div>
                                    )}
                                    <div>
                                      <div className="font-bold text-[#26352A] flex items-center gap-2">
                                        <span>{rowTitle}</span>
                                        {isSelf && (
                                          <span className="px-2 py-0.5 rounded bg-[#3F7950]/15 text-[#3F7950] text-[10px] font-bold">
                                            Siz
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[11px] text-[#73776C]">{getItemSub(item)}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-[#26352A]">
                                  <div>{item.region || '-'}</div>
                                  <div className="text-[11px] text-[#73776C]">{item.district || ''}</div>
                                </td>
                                <td className="py-4 px-4 text-center text-[#73776C] tabular-nums">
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
                                    <span className="font-black font-mono text-[#8B6545] text-sm tabular-nums">
                                      {Number(getScoreValue(item)).toLocaleString()} ECO
                                    </span>
                                    {tier === 'ambassador' && (
                                      <button
                                        onClick={() => setSelectedCertificateAmbassador(item)}
                                        className="min-h-[38px] px-2.5 py-1 rounded-lg bg-[#3F7950]/12 text-[#3F7950] border border-[#3F7950]/35 text-[10px] font-bold hover:bg-[#3F7950] hover:text-[#F5F1E7] cursor-pointer transition-colors"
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
                <div className="px-6 py-4 border-t border-[#8B6545]/18 flex items-center justify-between text-xs text-[#73776C]">
                  <span className="tabular-nums">
                    Sahifa {page} / {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      disabled={page <= 1}
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      className="min-h-[44px] px-3.5 py-1.5 rounded-lg eco-btn-cream text-[#26352A] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Oldingi
                    </button>
                    <button
                      disabled={page >= totalPages}
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      className="min-h-[44px] px-3.5 py-1.5 rounded-lg eco-btn-cream text-[#26352A] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26352A]/55 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-3xl eco-glass-modal border-2 border-[#D6A83E]/60 p-8 space-y-5 text-center text-[#26352A]"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#FAF3E3] border border-[#D6A83E]/45 text-[#D6A83E] flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-black uppercase tracking-widest text-[#3F7950]">
                  Rasmiy Eko-Elchi Sertifikati
                </div>
                <h3 className="text-2xl font-black text-[#26352A]">{selectedCertificateAmbassador.name || getItemTitle(selectedCertificateAmbassador)}</h3>
                <p className="text-xs text-[#73776C]">{selectedCertificateAmbassador.subtitle || getItemSub(selectedCertificateAmbassador)}</p>
              </div>
              <div className="p-4 rounded-2xl eco-well space-y-1 text-xs tabular-nums">
                <div className="font-bold text-[#8B6545]">Tasdiqlangan Eko-Elchi</div>
                <div className="font-mono text-[#26352A]">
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26352A]/55 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-xl rounded-3xl eco-glass-modal p-6 sm:p-8 space-y-6 text-[#26352A]"
            >
              <div className="flex items-center justify-between border-b border-[#8B6545]/18 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF3EC] text-[#3F7950] flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-[#26352A]">Ball Formulasi & Qoidalar</h3>
                    <p className="text-xs text-[#73776C]">Super Admin sozlamalariga ulangan joriy mezonlar</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowFormulaModal(false)}
                  aria-label="Yopish"
                  className="min-h-[44px] min-w-[44px] rounded-lg eco-well text-[#73776C] hover:text-[#26352A] flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs tabular-nums">
                <div className="p-3 rounded-xl eco-well flex justify-between">
                  <span className="text-[#26352A]">Tasdiqlangan muammo</span>
                  <span className="font-mono font-bold text-[#3F7950]">+{rewardSettings.problemVerified} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-well flex justify-between">
                  <span className="text-[#26352A]">Hal etilgan muammo</span>
                  <span className="font-mono font-bold text-[#3F7950]">+{rewardSettings.problemResolved} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-well flex justify-between">
                  <span className="text-[#26352A]">Daraxt ekish videosi</span>
                  <span className="font-mono font-bold text-[#3F7950]">+{rewardSettings.treePlanting} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-well flex justify-between">
                  <span className="text-[#26352A]">Chiqindi saralash</span>
                  <span className="font-mono font-bold text-[#3F7950]">+{rewardSettings.wasteSorting} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-well flex justify-between">
                  <span className="text-[#26352A]">Kunlik Eko-Viktorina</span>
                  <span className="font-mono font-bold text-[#8B6545]">+{rewardSettings.dailyQuiz} ECO</span>
                </div>
                <div className="p-3 rounded-xl eco-well flex justify-between">
                  <span className="text-[#26352A]">Elchi topshirig‘i</span>
                  <span className="font-mono font-bold text-[#8B6545]">+{rewardSettings.ambassadorTaskBonus} ECO</span>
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
