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
    super_admin: { label: 'Super Admin', color: 'text-[#FFD166]', bg: 'bg-[#6D442B]/55' },
    regional_coordinator: { label: 'Viloyat Admin', color: 'text-[#FFD166]', bg: 'bg-[#6D442B]/45' },
    district_coordinator: { label: 'Tuman Ekolog', color: 'text-[#FFD166]', bg: 'bg-[#6D442B]/45' },
    moderator: { label: 'Moderator', color: 'text-[#7DD3FC]', bg: 'bg-[#1D6FA5]/40' },
    school_admin: { label: 'Maktab Rahbari', color: 'text-[#6EE7B7]', bg: 'bg-[#2D6A42]/45' },
    ambassador: { label: 'Eco Elchi', color: 'text-[#6EE7B7]', bg: 'bg-[#2D6A42]/40' },
    student: { label: "O'quvchi", color: 'text-[#6EE7B7]', bg: 'bg-[#2D6A42]/35' },
    sponsor: { label: 'Homiy', color: 'text-[#FFD166]', bg: 'bg-[#6D442B]/50' },
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 safe-area-top ${
        scrolled
          ? 'bg-[#0E1411]/74 backdrop-blur-2xl backdrop-saturate-150 border-b border-white/16 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.55)]'
          : 'bg-[#0E1411]/56 backdrop-blur-xl backdrop-saturate-140 border-b border-white/12'
      }`}
    >
      <div className="w-full max-w-[3300px] mx-auto px-3 sm:px-5 lg:px-6 min-[1920px]:px-10">
        <div className="flex items-center justify-between h-14 sm:h-16 min-[1920px]:h-20 gap-2 sm:gap-3">

          {/* Logo Section */}
          <div className="flex items-center min-w-0 shrink">
            <button
              onClick={() => setActiveTab('home')}
              className="tv-focus flex items-center gap-2.5 group transition-transform active:scale-95 min-w-0 cursor-pointer rounded-xl"
            >
              <div className="relative shrink-0">
                <div
                  style={{
                    background: hasCustomLogo
                      ? '#FFFFFF'
                      : 'linear-gradient(135deg, #2D6A42 0%, #529963 100%)',
                    color: '#FFFFFF',
                    borderColor: 'rgba(184, 66, 51, 0.55)',
                  }}
                  className="w-9 h-9 sm:w-10 sm:h-10 min-[1920px]:w-11 min-[1920px]:h-11 rounded-xl sm:rounded-2xl border flex items-center justify-center overflow-hidden shadow-[0_6px_18px_-4px_rgba(45,106,66,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] group-hover:scale-105 transition-transform"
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
                <span className="font-display font-extrabold text-base sm:text-[19px] min-[1920px]:text-2xl tracking-tight leading-none whitespace-nowrap text-white">
                  {brandName.toLowerCase() === 'ecohero' ? (
                    <>
                      Eco<span className="text-[#69C47E]">Hero</span>
                    </>
                  ) : (
                    brandName
                  )}
                </span>
                {brandSubtitle && (
                  <span
                    className="lg:hidden min-[1920px]:block text-[9px] min-[1920px]:text-[11px] font-bold uppercase tracking-[0.2em] mt-0.5 whitespace-nowrap text-[#D9B69C]"
                  >
                    {brandSubtitle}
                  </span>
                )}
              </div>
            </button>
          </div>

          {/* Laptop/Desktop Quick Context Pill Strip (1024px-1919px; full nav lives in Left Sidebar) */}
          <nav
            aria-label="Tezkor bo'limlar"
            className="hidden xl:flex min-[1920px]:hidden items-center rounded-full p-1 border backdrop-blur-xl bg-black/30 border-white/15 shadow-[0_8px_22px_-10px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.12)]"
          >
            {navLinks.slice(0, 6).map(link => {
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
                  className={`tv-focus relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-[#EFE8DF]/85 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      style={{
                        background: 'linear-gradient(135deg, #2D6A42 0%, #438A58 100%)',
                        boxShadow: '0 4px 12px -3px rgba(45, 106, 66, 0.50), inset 0 1px 0 rgba(255,255,255,0.3)',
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

          {/* Smart TV & Large Display Dedicated Navigation (>= 1920px, D-Pad Ready) */}
          <nav
            aria-label="Smart TV navigatsiyasi"
            className="hidden min-[1920px]:flex items-center gap-1.5 rounded-2xl p-1.5 border backdrop-blur-xl bg-black/40 border-white/18 shadow-xl"
          >
            {navLinks.slice(0, 10).map(link => {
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
                  type="button"
                  onClick={() => setActiveTab(link.id)}
                  className={`tv-focus flex items-center gap-2 px-4 py-2.5 text-sm min-[2560px]:text-base font-bold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#2D6A42] to-[#438A58] text-white border border-[#6EE7B7]/45 shadow-md'
                      : 'text-[#EFE8DF]/90 hover:text-white hover:bg-white/10 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 min-[2560px]:w-5 min-[2560px]:h-5 shrink-0" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

            {/* Desktop & TV Inline Streak Pill (Terracotta Reddish Accent) */}
            <button
              type="button"
              onClick={openDailyStreakModal}
              aria-label="Kunlik Eko-Streak kalendarini ochish"
              className={`tv-focus hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap backdrop-blur-md ${
                streakState.claimedToday
                  ? 'bg-[#6D442B]/65 border-[#D9B69C]/35 text-white hover:bg-[#6D442B]/85'
                  : 'bg-[#B84233]/85 border-[#E06A59]/70 text-white hover:bg-[#9E3329] shadow-[0_4px_12px_rgba(184,66,51,0.35)]'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-[#FFD166] fill-[#FFD166] shrink-0" />
              <span className="font-mono tabular-nums">
                {streakState.claimedToday
                  ? `${streakState.currentStreakDays} kun`
                  : `+${streakState.todayReward}`}
              </span>
            </button>

            {/* Wallet Pill (Frosted Glass + Gold EcoCoin) */}
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveTab('coins')}
              className={`hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border text-xs font-extrabold cursor-pointer transition-colors bg-black/38 backdrop-blur-xl text-white border-[#FFD166]/40 hover:bg-black/55 shadow-[0_4px_14px_rgba(0,0,0,0.28)] ${
                coinPopping ? 'eco-coin-pop' : ''
              }`}
            >
              <img
                src={ecoCoin3dImg}
                alt="EcoCoin"
                className="w-6 h-6 rounded-full object-cover border border-[#FFD166]/70 shadow-xs shrink-0"
              />
              <span className="font-mono tabular-nums text-[#FFD166]">{user.ecoCoins.toLocaleString()}</span>
            </motion.button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                aria-label="Bildirishnomalar"
                className="p-2 rounded-full border transition-colors relative cursor-pointer bg-white/12 backdrop-blur-md text-white border-white/20 hover:border-[#E06A59] hover:text-[#FFD166]"
              >
                <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                <AnimatePresence>
                  {unreadNotifs > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E06A59] border border-[#0E1411]"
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
                    className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto mt-3 sm:mt-4 sm:w-80 eco-glass-modal rounded-3xl overflow-hidden z-50 text-white"
                  >
                    <div className="p-4 border-b border-white/14 flex items-center justify-between">
                      <h3 className="font-black uppercase tracking-wider text-xs text-white">
                        Notifikatsiyalar
                      </h3>
                      <span className="px-2 py-0.5 bg-[#B84233]/25 text-[#FCA5A5] border border-[#E06A59]/40 rounded-full text-[10px] font-black tabular-nums">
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
                                ? 'opacity-60 hover:bg-white/6'
                                : 'bg-white/10 hover:bg-white/16 border border-white/10'
                            }`}
                          >
                            <div className="font-bold text-xs text-white">
                              {notif.title}
                            </div>
                            <div className="text-[11px] mt-1 line-clamp-2 text-[#CBD5CE]">
                              {notif.message}
                            </div>
                            <div className="text-[9px] text-[#FFD166] mt-2 font-medium">Hozirgina</div>
                          </button>
                        ))
                      ) : (
                        <div className="p-8 text-center text-[#CBD5CE] text-xs italic">Xabarlar mavjud emas</div>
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
                className="flex items-center gap-1 sm:gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-full border transition-all cursor-pointer bg-white/12 backdrop-blur-md text-white border-white/20 hover:border-[#6EE7B7]"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border-2 border-[#6EE7B7]/60 bg-black/30">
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
                <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D9B69C] transition-transform ${roleMenuOpen ? 'rotate-180' : ''}`} />
              </motion.button>

              <AnimatePresence>
                {roleMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-64 eco-glass-modal rounded-3xl overflow-hidden z-50 p-2 text-white"
                  >
                    <div className="p-3 mb-2 rounded-2xl eco-surface-charcoal text-white">
                      <div className="font-black text-xs truncate text-white">
                        {user.fullName}
                      </div>
                      <div className="text-[10px] truncate text-[#D9B69C]">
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
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold rounded-xl transition-colors cursor-pointer text-white hover:bg-[#529963]/20 hover:text-[#6EE7B7]"
                      >
                        <UserCheck className="w-4 h-4 text-[#6EE7B7]" />
                        Profilni Tahrirlash
                      </button>
                      <button
                        onClick={() => { setActiveTab('admin'); setRoleMenuOpen(false); }}
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold rounded-xl transition-colors cursor-pointer text-white hover:bg-[#8B5A3C]/25 hover:text-[#F5D08A]"
                      >
                        <ShieldAlert className="w-4 h-4 text-[#F5D08A]" />
                        Kabinet
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab('admin');
                          openProfileSettings('security');
                          setRoleMenuOpen(false);
                        }}
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold rounded-xl transition-colors cursor-pointer text-white hover:bg-[#B84233]/25 hover:text-[#FCA5A5]"
                      >
                        <Radio className="w-4 h-4 text-[#FCA5A5]" />
                        Xavfsizlik va Sozlamalar
                      </button>

                      <div className="h-px my-2 mx-2 bg-white/14" />

                      <div className="px-3 py-1 text-[9px] font-black text-[#CBD5CE] uppercase tracking-widest flex items-center justify-between">
                        <span>Mavjud Rollarim</span>
                        <button
                          type="button"
                          onClick={() => {
                            openRoleSwitcher();
                            setRoleMenuOpen(false);
                          }}
                          className="text-[9px] text-[#6EE7B7] font-extrabold hover:underline cursor-pointer"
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
                                  ? 'bg-gradient-to-r from-[#2D6A42] to-[#438A58] text-white shadow-sm'
                                  : 'text-white/90 hover:bg-white/12'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black uppercase tracking-wider">
                                  {roleLabels[r]?.label || r}
                                </span>
                                <span
                                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                    isCurrentRole
                                      ? 'bg-white/20 text-white'
                                      : 'bg-[#6EE7B7]/15 text-[#6EE7B7]'
                                  }`}
                                >
                                  ✓
                                </span>
                              </div>
                              {isCurrentRole && <span className="w-2 h-2 rounded-full bg-[#E06A59]" />}
                            </button>
                          );
                        })}

                      <button
                        type="button"
                        onClick={() => {
                          setRoleMenuOpen(false);
                          openRoleRequestModal('ambassador');
                        }}
                        className="w-full mt-1 p-2.5 rounded-xl bg-[#B84233]/25 hover:bg-[#B84233] border border-[#E06A59]/45 text-[#FCA5A5] hover:text-white text-[10px] font-black uppercase tracking-wider text-center transition-colors cursor-pointer"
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
              className="tv-focus p-2 rounded-full border transition-colors cursor-pointer bg-white/12 backdrop-blur-md border-white/20 text-[#FFD166] hover:border-[#FFD166]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#FFD166]" /> : <Moon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#D9B69C]" />}
            </button>

            {/* Mobile & Tablet Menu Btn */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menyu"
              style={{ background: 'linear-gradient(135deg, #2D6A42 0%, #438A58 100%)', color: '#FFFFFF' }}
              className="tv-focus lg:hidden p-2 rounded-full border border-white/25 shadow-sm active:scale-90 transition-transform cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>

        {/* Tablet Adaptive Navigation Rail (768px - 1023px) */}
        <nav
          aria-label="Planshet navigatsiyasi"
          className="hidden md:flex lg:hidden items-center gap-1.5 pb-2 pt-0.5 overflow-x-auto scrollbar-hide"
        >
          {navLinks.slice(0, 9).map(link => {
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
                type="button"
                onClick={() => setActiveTab(link.id)}
                className={`tv-focus inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#2D6A42] to-[#438A58] text-white border border-[#6EE7B7]/40 shadow-sm'
                    : 'bg-white/8 text-[#EFE8DF]/88 hover:text-white hover:bg-white/14 border border-white/12'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{link.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Compact Mobile/Tablet Streak Strip (Terracotta-Brown frosted glass pill) */}
        <div className="lg:hidden pb-1.5 pt-0.5 flex items-center justify-center sm:justify-end">
          <button
            type="button"
            onClick={openDailyStreakModal}
            aria-label="Kunlik Eko-Streak kalendarini ochish"
            className={`group inline-flex max-w-full items-center gap-1.5 px-3 py-0.5 rounded-full border backdrop-blur-md text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shadow-xs ${
              streakState.claimedToday
                ? 'bg-[#6D442B]/55 border-[#D9B69C]/35 text-white hover:border-[#E06A59]'
                : 'bg-[#9E3329]/82 border-[#E06A59]/60 text-white hover:bg-[#B84233]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-[#FFD166] fill-[#FFD166] shrink-0" />
            <span className="truncate font-mono tabular-nums">
              {streakState.claimedToday ? (
                <>
                  {streakState.currentStreakDays} kun <span className="text-white/50">|</span> Ertaga <span className="text-[#FFD166]">+{streakState.nextTomorrowReward} EcoCoin</span>
                </>
              ) : streakState.currentStreakDays > 0 ? (
                <>
                  {streakState.currentStreakDays} kun <span className="text-white/50">|</span> Bugun <span className="text-[#8CE09F]">+{streakState.todayReward} EcoCoin</span>
                </>
              ) : (
                <>
                  Bugun <span className="text-[#8CE09F]">+{streakState.todayReward} EcoCoin</span> <span className="text-white/50">|</span> Sovg&apos;ani olish
                </>
              )}
            </span>
            <ChevronRight className="w-3 h-3 text-[#FFD166] group-hover:translate-x-0.5 transition-transform shrink-0" />
          </button>
        </div>

        {/* Mobile & Tablet Sidebar/Menu overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/55 backdrop-blur-sm z-[58] lg:hidden"
              />
              <motion.div
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                className="fixed inset-y-0 right-0 w-full max-w-xs eco-glass-modal z-[60] lg:hidden border-l border-white/16 text-white"
              >
                <div className="flex flex-col h-full p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="font-display font-black text-xl tracking-tight text-white">NAVIGATSIYA</div>
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-2 rounded-full bg-white/12 border border-white/18 text-white hover:bg-white/20 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 mb-4 p-1 rounded-xl bg-black/35 border border-white/14">
                    {(['uz', 'ru', 'en'] as const).map(langOpt => (
                      <button
                        key={langOpt}
                        type="button"
                        onClick={() => setLanguage(langOpt)}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-black uppercase cursor-pointer transition-colors ${
                          language === langOpt
                            ? 'bg-gradient-to-r from-[#2D6A42] to-[#529963] text-white shadow-sm'
                            : 'text-white/75 hover:bg-white/10'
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
                              ? 'bg-gradient-to-r from-[#2D6A42] to-[#529963] text-white shadow-md shadow-[#2D6A42]/30'
                              : 'text-white/90 hover:bg-white/10 border border-transparent hover:border-white/14'
                          }`}
                        >
                          <div
                            className={`p-2 rounded-xl ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-[#6EE7B7]/14 text-[#6EE7B7]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="font-extrabold text-xs uppercase tracking-wider">{link.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-5 mt-5 border-t border-white/14">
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
                        className="w-11 h-11 rounded-2xl border-2 border-[#6EE7B7]/45 object-cover"
                        alt=""
                      />
                      <div className="min-w-0">
                        <div className="font-black text-xs text-white truncate">{user.fullName}</div>
                        <div className="text-[10px] uppercase tracking-widest font-bold text-[#6EE7B7]">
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
