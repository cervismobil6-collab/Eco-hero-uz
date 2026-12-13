import React, { useState, useEffect } from 'react';
import {
  Leaf,
  MapPin,
  Sparkles,
  Coins,
  ShoppingBag,
  Trophy,
  School as SchoolIcon,
  Sun,
  Moon,
  ShieldAlert,
  Menu,
  X,
  UserCheck,
  Globe,
  Radio,
  Bell,
  LogIn,
  ChevronDown,
  Users,
  Lock,
  BarChart3,
  Video,
  Award,
  Target,
  Flame,
  ChevronRight,
  BookOpen,
  Activity,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../../context/EcoContext';
import { UserRole } from '../../types/eco';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { computeUserStreakState } from '../../utils/streak';
import { resolveMediaUrl } from '../../utils/api';
import realisticAvatarImg from '../../assets/images/profile_avatar_realistic_1795605008121.webp';
import ecoCoin3dImg from '../../assets/images/eco_coin_3d_badge_1796305334814.webp';

export const Navbar: React.FC = () => {
  const {
    user,
    isSuperAdmin,
    switchRole,
    openRoleRequestModal,
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
    openAuthModal,
    openProfileSettings,
    openRoleSwitcher,
    logoutUser,
    notifications,
    markNotificationRead,
    serverDateKey,
    openDailyStreakModal,
    siteSettings,
    t,
    resolveSiteImage,
    language,
    setLanguage,
  } = useEco();

  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [coinPopping, setCoinPopping] = useState(false);
  const prevCoinsRef = React.useRef(user.ecoCoins);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (user.ecoCoins !== prevCoinsRef.current) {
      prevCoinsRef.current = user.ecoCoins;
      setCoinPopping(true);
      const timer = window.setTimeout(() => setCoinPopping(false), 650);
      return () => window.clearTimeout(timer);
    }
  }, [user.ecoCoins]);

  const unreadNotifs = notifications.filter(n => !n.read).length;
  const streakState = computeUserStreakState(
    {
      lastStreakClaimDate: user.lastStreakClaimDate,
      storedStreakDays: user.streakDays ?? user.activityStats?.streakDays ?? 0,
    },
    serverDateKey
  );

  const canViewChampionship = ['school_admin', 'district_coordinator', 'regional_coordinator', 'super_admin'].includes(user.role);

  const customLogoRaw = resolveSiteImage('logoUrl', '/icon-192.png');
  const hasCustomLogo = Boolean(customLogoRaw && customLogoRaw !== '/icon-192.png');
  const customLogoUrl = hasCustomLogo ? resolveMediaUrl(customLogoRaw) : '';
  const defaultAvatarSrc =
    resolveMediaUrl(resolveSiteImage('defaultAvatarUrl', realisticAvatarImg)) || realisticAvatarImg;
  const brandName = (siteSettings.brand?.appName || t('brand.name') || 'EcoHero').trim();
  const brandSubtitle = (siteSettings.brand?.appSubtitle || t('brand.subtitle') || "O'zbekiston").trim();

  const navLinks = [
    { id: 'home', label: t('nav.home'), icon: Leaf },
    { id: 'map', label: t('nav.map'), icon: MapPin },
    { id: 'missions', label: t('nav.missions'), icon: Target },
    { id: 'eco_bilim', label: t('nav.ecoBilim'), icon: BookOpen },
    { id: 'media', label: t('nav.media'), icon: Video },
    { id: 'rating', label: t('nav.rating'), icon: Award },
    { id: 'shop', label: t('nav.shop'), icon: ShoppingBag },
    { id: 'admin', label: t('nav.admin'), icon: ShieldAlert },
    { id: 'impact', label: 'Analitika', icon: BarChart3 },
    { id: 'monitoring', label: 'Eco Monitoring', icon: Activity },
    { id: 'ai', label: t('nav.ai'), icon: Sparkles },
    { id: 'rewards', label: 'Mukofotlar', icon: Trophy },
    ...(canViewChampionship ? [{ id: 'championship', label: 'Battle', icon: Trophy }] : []),
    { id: 'coins', label: 'Hamyon', icon: Coins },
    { id: 'school', label: 'Maktab', icon: SchoolIcon },
    { id: 'referral', label: 'Invite', icon: Users },
    { id: 'partners', label: 'Partners', icon: Globe },
  ];

  const roleLabels: Record<UserRole, { label: string; color: string; bg: string }> = {
    super_admin: { label: 'Super Admin', color: 'text-amber-400', bg: 'bg-amber-400/10' },
    regional_coordinator: { label: 'Viloyat Admin', color: 'text-rose-400', bg: 'bg-rose-400/10' },
    district_coordinator: { label: 'Tuman Ekolog', color: 'text-amber-500', bg: 'bg-amber-500/10' },
    moderator: { label: 'Moderator', color: 'text-sky-400', bg: 'bg-sky-400/10' },
    school_admin: { label: 'Maktab Rahbari', color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    ambassador: { label: 'Eco Elchi', color: 'text-teal-400', bg: 'bg-teal-400/10' },
    student: { label: "O'quvchi", color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    sponsor: { label: 'Homiy', color: 'text-purple-400', bg: 'bg-purple-400/10' },
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#02140D]/95 backdrop-blur-2xl border-b border-[#00F5A0]/24 shadow-[0_14px_38px_-12px_rgba(0,0,0,0.78)]'
          : 'bg-[#02120B]/78 backdrop-blur-lg border-b border-emerald-400/12'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">

          {/* Logo Section */}
          <div className="flex items-center min-w-0 shrink">
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2.5 group transition-transform active:scale-95 min-w-0 cursor-pointer"
            >
              <div className="relative shrink-0">
                <div
                  style={{
                    background: hasCustomLogo
                      ? 'rgba(5, 32, 21, 0.90)'
                      : 'linear-gradient(135deg, #34f5b0 0%, #059669 100%)',
                    color: '#03150D',
                    borderColor: 'rgba(167, 243, 208, 0.45)',
                  }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl border flex items-center justify-center overflow-hidden shadow-[0_6px_20px_-4px_rgba(0,245,160,0.40),inset_0_1px_0_rgba(255,255,255,0.45)] group-hover:scale-105 transition-transform"
                >
                  {hasCustomLogo ? (
                    <img
                      src={customLogoUrl}
                      alt={brandName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Leaf className="w-5 h-5 stroke-[2.4]" />
                  )}
                </div>
              </div>
              <div className="flex flex-col min-w-0 text-left">
                <span className="font-display font-extrabold text-base sm:text-[19px] tracking-tight leading-none whitespace-nowrap text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                  {brandName.toLowerCase() === 'ecohero' ? (
                    <>
                      Eco<span style={{ color: '#00F5A0' }}>Hero</span>
                    </>
                  ) : (
                    brandName
                  )}
                </span>
                {brandSubtitle && (
                  <span
                    className="xl:hidden text-[9px] font-bold uppercase tracking-[0.2em] mt-0.5 whitespace-nowrap text-emerald-200/75"
                  >
                    {brandSubtitle}
                  </span>
                )}
              </div>
            </button>
          </div>

          {/* Desktop 3D Segmented Nav */}
          <nav className="hidden xl:flex items-center rounded-full p-1 border backdrop-blur-xl bg-[#041D13]/90 border-emerald-400/24 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(167,243,208,0.14)]">
            {navLinks.slice(0, 8).map(link => {
              const Icon = link.icon;
              const isActive =
                activeTab === link.id ||
                (link.id === 'missions' && activeTab === 'tasks') ||
                (link.id === 'eco_bilim' && ['bilim', 'eco_tests'].includes(activeTab)) ||
                (link.id === 'monitoring' &&
                  ['eco_monitoring', 'eco-monitoring', 'eco_intelligence'].includes(activeTab));
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  style={isActive ? { color: '#03150D' } : undefined}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? ''
                      : 'text-emerald-100/80 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      style={{
                        background: 'linear-gradient(135deg, #34f5b0 0%, #00e58f 55%, #10b981 100%)',
                        boxShadow: '0 4px 14px -3px rgba(0, 245, 160, 0.55), inset 0 1px 0 rgba(255,255,255,0.55)',
                      }}
                      className="absolute inset-0 rounded-full"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {link.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

            {/* Desktop Inline Streak Pill (keeps desktop header single-row) */}
            <button
              type="button"
              onClick={openDailyStreakModal}
              aria-label="Kunlik Eko-Streak kalendarini ochish"
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                streakState.claimedToday
                  ? 'bg-[#062418]/88 border-emerald-400/30 text-emerald-100 hover:border-emerald-300/60'
                  : 'bg-[#08281B]/92 border-amber-400/55 text-amber-200 hover:border-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.18)]'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
              <span className="font-mono tabular-nums">
                {streakState.claimedToday
                  ? `${streakState.currentStreakDays} kun`
                  : `+${streakState.todayReward}`}
              </span>
            </button>

            {/* Wallet Pill with 3D EcoCoin Emblem & Increment Pulse */}
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveTab('coins')}
              className={`hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border text-xs font-extrabold cursor-pointer transition-colors bg-[#062418]/88 backdrop-blur-md border-amber-400/45 text-amber-300 hover:bg-[#082E1F]/95 shadow-[0_0_16px_rgba(251,191,36,0.16)] ${
                coinPopping ? 'eco-coin-pop' : ''
              }`}
            >
              <img
                src={ecoCoin3dImg}
                alt="EcoCoin"
                className="w-6 h-6 rounded-full object-cover border border-amber-400/60 shadow-xs shrink-0"
              />
              <span className="font-mono tabular-nums">{user.ecoCoins.toLocaleString()}</span>
            </motion.button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                aria-label="Bildirishnomalar"
                className="p-2 rounded-full border transition-colors relative cursor-pointer bg-[#062418]/85 backdrop-blur-md border-emerald-400/28 text-emerald-100 hover:border-[#00F5A0]/55"
              >
                <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                <AnimatePresence>
                  {unreadNotifs > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 border-2 border-[#031910]"
                    />
                  )}
                </AnimatePresence>
              </button>

              <AnimatePresence>
                {notifDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto mt-3 sm:mt-4 sm:w-80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden z-50 bg-[#041B12]/96 border border-emerald-400/32 text-white"
                  >
                    <div className="p-4 border-b border-emerald-400/20 flex items-center justify-between">
                      <h3 className="font-black uppercase tracking-wider text-xs text-white">
                        Notifikatsiyalar
                      </h3>
                      <span className="px-2 py-0.5 bg-emerald-400/18 text-[#00F5A0] border border-emerald-400/25 rounded-full text-[10px] font-black tabular-nums">
                        {unreadNotifs} Yangi
                      </span>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto p-2 space-y-1">
                      {notifications.length > 0 ? (
                        notifications.map(notif => (
                          <button
                            key={notif.id}
                            onClick={() => markNotificationRead(notif.id)}
                            className={`w-full p-3 rounded-2xl text-left transition-colors cursor-pointer ${
                              notif.read
                                ? 'opacity-55'
                                : 'bg-emerald-500/12 hover:bg-emerald-500/20'
                            }`}
                          >
                            <div className="font-bold text-xs text-white">
                              {notif.title}
                            </div>
                            <div className="text-[11px] mt-1 line-clamp-2 text-emerald-100/80">
                              {notif.message}
                            </div>
                            <div className="text-[9px] text-emerald-200/55 mt-2 font-medium">Hozirgina</div>
                          </button>
                        ))
                      ) : (
                        <div className="p-8 text-center text-emerald-200/60 text-xs italic">Xabarlar mavjud emas</div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile & Role */}
            <div className="relative">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="flex items-center gap-1 sm:gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-full border transition-all cursor-pointer bg-[#062418]/85 backdrop-blur-md border-emerald-400/30 text-emerald-100 hover:border-[#00F5A0]/55"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border-2 border-emerald-400/40 bg-[#040D0A]">
                  <img
                    src={
                      user.avatarUrl && !user.avatarUrl.includes('dicebear.com')
                        ? resolveMediaUrl(user.avatarUrl)
                        : defaultAvatarSrc
                    }
                    alt=""
                    onError={(e) => {
                      e.currentTarget.src = realisticAvatarImg;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="hidden md:block text-xs font-black uppercase tracking-wide text-white">
                  {roleLabels[user.role]?.label || user.role}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform ${roleMenuOpen ? 'rotate-180' : ''}`} />
              </motion.button>

              <AnimatePresence>
                {roleMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-64 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden z-50 p-2 bg-[#041B12]/96 border border-emerald-400/32 text-white"
                  >
                    <div className="p-3 mb-2 border rounded-2xl bg-[#062519]/92 border-emerald-400/24">
                      <div className="font-black text-xs truncate text-white">
                        {user.fullName}
                      </div>
                      <div className="text-[10px] truncate text-emerald-200/75">
                        {user.email || '@username'}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          setActiveTab('admin');
                          openProfileSettings('personal');
                          setRoleMenuOpen(false);
                        }}
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold rounded-xl transition-colors cursor-pointer text-emerald-100/90 hover:bg-emerald-400/15 hover:text-[#00F5A0]"
                      >
                        <UserCheck className="w-4 h-4" />
                        Profilni Tahrirlash
                      </button>
                      <button
                        onClick={() => { setActiveTab('admin'); setRoleMenuOpen(false); }}
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold rounded-xl transition-colors cursor-pointer text-emerald-100/90 hover:bg-emerald-400/15 hover:text-[#00F5A0]"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        Kabinet
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab('admin');
                          openProfileSettings('security');
                          setRoleMenuOpen(false);
                        }}
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold rounded-xl transition-colors cursor-pointer text-emerald-100/90 hover:bg-emerald-400/15 hover:text-[#00F5A0]"
                      >
                        <Radio className="w-4 h-4" />
                        Xavfsizlik va Sozlamalar
                      </button>

                      <div className="h-px my-2 mx-2 bg-emerald-400/20" />

                      <div className="px-3 py-1 text-[9px] font-black text-emerald-200/65 uppercase tracking-widest flex items-center justify-between">
                        <span>Mavjud Rollarim</span>
                        <button
                          type="button"
                          onClick={() => {
                            openRoleSwitcher();
                            setRoleMenuOpen(false);
                          }}
                          className="text-[9px] text-[#00F5A0] hover:underline cursor-pointer"
                        >
                          Almashtirish
                        </button>
                      </div>
                      {([
                        'super_admin',
                        'regional_coordinator',
                        'district_coordinator',
                        'school_admin',
                        'ambassador',
                        'moderator',
                        'sponsor',
                        'student',
                      ] as UserRole[])
                        .filter(
                          (r) =>
                            isSuperAdmin ||
                            r === 'student' ||
                            r === user.role ||
                            (user.approvedRoles && user.approvedRoles.includes(r))
                        )
                        .map((r) => {
                          const isCurrentRole = user.role === r;
                          return (
                            <button
                              key={r}
                              onClick={() => {
                                switchRole(r);
                                setRoleMenuOpen(false);
                              }}
                              className={`w-full p-2.5 flex items-center justify-between rounded-xl transition-all cursor-pointer ${
                                isCurrentRole
                                  ? 'bg-gradient-to-r from-[#00F5A0] to-emerald-500 text-[#03150D] shadow-md shadow-emerald-900/40'
                                  : 'text-emerald-100/90 hover:bg-emerald-400/12'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black uppercase tracking-wider">
                                  {roleLabels[r]?.label || r}
                                </span>
                                <span
                                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                    isCurrentRole
                                      ? 'bg-black/15 text-[#03150D]'
                                      : 'bg-emerald-500/18 text-[#00F5A0]'
                                  }`}
                                >
                                  ✓
                                </span>
                              </div>
                              {isCurrentRole && <span className="w-2 h-2 rounded-full bg-[#03150D]" />}
                            </button>
                          );
                        })}

                      <button
                        type="button"
                        onClick={() => {
                          setRoleMenuOpen(false);
                          openRoleRequestModal('ambassador');
                        }}
                        className="w-full mt-1 p-2.5 rounded-xl bg-amber-400/14 hover:bg-amber-400/24 border border-amber-400/35 text-amber-300 text-[10px] font-black uppercase tracking-wider text-center cursor-pointer"
                      >
                        Yangi rolga ariza topshirish
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* In-App PWA Install Button */}
            <PWAInstallButton compact={true} />

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Mavzuni o'zgartirish"
              className="p-2 rounded-full border transition-colors cursor-pointer bg-[#062418]/85 backdrop-blur-md border-emerald-400/28 text-emerald-100 hover:border-[#00F5A0]/55"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-amber-400" /> : <Moon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-amber-300" />}
            </button>

            {/* Mobile Menu Btn */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menyu"
              style={{ background: 'linear-gradient(135deg, #00F5A0 0%, #22C55E 100%)', color: '#03150D' }}
              className="xl:hidden p-2 rounded-full shadow-sm active:scale-90 transition-transform cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>

        {/* Compact Mobile/Tablet Streak Strip (hidden on xl+ where it lives inline) */}
        <div className="xl:hidden pb-1.5 pt-0.5 flex items-center justify-center sm:justify-end">
          <button
            type="button"
            onClick={openDailyStreakModal}
            aria-label="Kunlik Eko-Streak kalendarini ochish"
            className={`group inline-flex max-w-full items-center gap-1.5 px-3 py-0.5 rounded-full border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
              streakState.claimedToday
                ? 'bg-[#062418]/88 backdrop-blur-md border-emerald-400/30 text-emerald-50 hover:border-emerald-300/60 shadow-sm shadow-black/25'
                : 'bg-[#08281B]/92 backdrop-blur-md border-amber-400/55 text-amber-100 hover:border-amber-300 shadow-sm shadow-black/25'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
            <span className="truncate font-mono tabular-nums">
              {streakState.claimedToday ? (
                <>
                  {streakState.currentStreakDays} kun <span className="opacity-50">|</span> Ertaga +{streakState.nextTomorrowReward} EcoCoin
                </>
              ) : streakState.currentStreakDays > 0 ? (
                <>
                  {streakState.currentStreakDays} kun <span className="opacity-50">|</span> Bugun +{streakState.todayReward} EcoCoin
                </>
              ) : (
                <>
                  Bugun +{streakState.todayReward} EcoCoin <span className="opacity-50">|</span> Sovg&apos;ani olish
                </>
              )}
            </span>
            <ChevronRight className="w-3 h-3 opacity-75 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </button>
        </div>

        {/* Mobile Sidebar/Menu overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/65 backdrop-blur-sm z-[58] xl:hidden"
              />
              <motion.div
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                className="fixed inset-y-0 right-0 w-full max-w-xs bg-[#041A11]/96 backdrop-blur-2xl shadow-2xl z-[60] xl:hidden border-l border-emerald-400/24 text-white"
              >
                <div className="flex flex-col h-full p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="font-display font-black text-xl tracking-tight text-white">NAVIGATSIYA</div>
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-2 rounded-full bg-emerald-400/12 border border-emerald-400/25 text-emerald-100 hover:bg-emerald-400/20 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 mb-4 p-1 rounded-xl bg-[#03130C]/85 border border-emerald-400/22">
                    {(['uz', 'ru', 'en'] as const).map(langOpt => (
                      <button
                        key={langOpt}
                        type="button"
                        onClick={() => setLanguage(langOpt)}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-black uppercase cursor-pointer transition-colors ${
                          language === langOpt
                            ? 'bg-gradient-to-r from-[#00F5A0] to-emerald-500 text-[#03150D] shadow-sm'
                            : 'text-emerald-100/75 hover:bg-emerald-400/10'
                        }`}
                      >
                        {langOpt.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
                    {navLinks.map(link => {
                      const Icon = link.icon;
                      const isActive = activeTab === link.id;
                      return (
                        <button
                          key={link.id}
                          onClick={() => { setActiveTab(link.id); setMobileMenuOpen(false); }}
                          className={`w-full flex items-center gap-3.5 p-3.5 rounded-2xl transition-all cursor-pointer ${
                            isActive
                              ? 'bg-gradient-to-r from-[#00F5A0] to-emerald-500 text-[#03150D] shadow-md shadow-emerald-950/40'
                              : 'text-emerald-100/85 hover:bg-emerald-400/12 border border-transparent hover:border-emerald-400/20'
                          }`}
                        >
                          <div
                            className={`p-2 rounded-xl ${
                              isActive
                                ? 'bg-black/15 text-[#03150D]'
                                : 'bg-emerald-400/14 text-[#00F5A0]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="font-extrabold text-xs uppercase tracking-wider">{link.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-5 mt-5 border-t border-emerald-400/20">
                    <div className="flex items-center gap-3.5 mb-4">
                      <img
                        src={
                          user.avatarUrl && !user.avatarUrl.includes('dicebear.com')
                            ? resolveMediaUrl(user.avatarUrl)
                            : defaultAvatarSrc
                        }
                        onError={(e) => {
                          e.currentTarget.src = realisticAvatarImg;
                        }}
                        className="w-11 h-11 rounded-2xl border-2 border-emerald-400/35 object-cover"
                        alt=""
                      />
                      <div className="min-w-0">
                        <div className="font-black text-xs text-white truncate">{user.fullName}</div>
                        <div className="text-[10px] uppercase tracking-widest font-bold text-[#00F5A0]">
                          {roleLabels[user.role]?.label}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        if (user.isOnboarded) {
                          logoutUser();
                        } else {
                          openAuthModal();
                        }
                      }}
                      className="w-full py-3.5 rounded-2xl eco-btn-neon text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      {user.isOnboarded ? t('profile.logoutBtn') : 'Kirish / Hisob'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

