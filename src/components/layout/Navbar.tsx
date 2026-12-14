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
    super_admin: { label: 'Super Admin', color: 'text-[#8B6545]', bg: 'bg-[#D6A83E]/20' },
    regional_coordinator: { label: 'Viloyat Admin', color: 'text-[#8B6545]', bg: 'bg-[#B58A60]/18' },
    district_coordinator: { label: 'Tuman Ekolog', color: 'text-[#8B6545]', bg: 'bg-[#D6A83E]/18' },
    moderator: { label: 'Moderator', color: 'text-[#3B7C73]', bg: 'bg-[#54AFA0]/18' },
    school_admin: { label: 'Maktab Rahbari', color: 'text-[#3F7950]', bg: 'bg-[#69A96B]/18' },
    ambassador: { label: 'Eco Elchi', color: 'text-[#3F7950]', bg: 'bg-[#54AFA0]/18' },
    student: { label: "O'quvchi", color: 'text-[#3F7950]', bg: 'bg-[#3F7950]/12' },
    sponsor: { label: 'Homiy', color: 'text-[#8B6545]', bg: 'bg-[#E8DCC5]' },
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#F5F1E7]/94 backdrop-blur-2xl backdrop-saturate-150 border-b border-[#8B6545]/22 shadow-[0_12px_32px_-12px_rgba(38,53,42,0.16)]'
          : 'bg-[#F5F1E7]/84 backdrop-blur-xl backdrop-saturate-140 border-b border-[#8B6545]/16'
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
                      ? '#FAF7F0'
                      : 'linear-gradient(135deg, #3F7950 0%, #69A96B 100%)',
                    color: '#F5F1E7',
                    borderColor: 'rgba(63, 121, 80, 0.35)',
                  }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl border flex items-center justify-center overflow-hidden shadow-[0_6px_18px_-4px_rgba(63,121,80,0.34),inset_0_1px_0_rgba(255,255,255,0.45)] group-hover:scale-105 transition-transform"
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
                <span className="font-display font-extrabold text-base sm:text-[19px] tracking-tight leading-none whitespace-nowrap text-[#26352A]">
                  {brandName.toLowerCase() === 'ecohero' ? (
                    <>
                      Eco<span className="text-[#3F7950]">Hero</span>
                    </>
                  ) : (
                    brandName
                  )}
                </span>
                {brandSubtitle && (
                  <span
                    className="xl:hidden text-[9px] font-bold uppercase tracking-[0.2em] mt-0.5 whitespace-nowrap text-[#8B6545]"
                  >
                    {brandSubtitle}
                  </span>
                )}
              </div>
            </button>
          </div>

          {/* Desktop 3D Segmented Nav */}
          <nav className="hidden xl:flex items-center rounded-full p-1 border backdrop-blur-xl bg-[#E8DCC5]/65 border-[#8B6545]/20 shadow-[0_8px_22px_-10px_rgba(38,53,42,0.12),inset_0_1px_0_rgba(255,255,255,0.7)]">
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
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#F5F1E7]'
                      : 'text-[#26352A]/80 hover:text-[#3F7950]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      style={{
                        background: 'linear-gradient(135deg, #3F7950 0%, #69A96B 100%)',
                        boxShadow: '0 4px 12px -3px rgba(63, 121, 80, 0.36), inset 0 1px 0 rgba(255,255,255,0.35)',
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

            {/* Desktop Inline Streak Pill */}
            <button
              type="button"
              onClick={openDailyStreakModal}
              aria-label="Kunlik Eko-Streak kalendarini ochish"
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap backdrop-blur-md ${
                streakState.claimedToday
                  ? 'bg-[#FAF7F0]/90 border-[#D6A83E]/45 text-[#8B6545] hover:border-[#D6A83E]'
                  : 'bg-[#FAF3E3] border-[#D6A83E]/70 text-[#26352A] hover:border-[#D6A83E] shadow-[0_4px_12px_rgba(214,168,62,0.18)]'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-[#D6A83E] fill-[#D6A83E] shrink-0" />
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
              className={`hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border text-xs font-extrabold cursor-pointer transition-colors bg-[#FAF3E3] backdrop-blur-md border-[#D6A83E]/55 text-[#8B6545] hover:bg-[#F5EBD6] shadow-[0_4px_12px_rgba(214,168,62,0.16)] ${
                coinPopping ? 'eco-coin-pop' : ''
              }`}
            >
              <img
                src={ecoCoin3dImg}
                alt="EcoCoin"
                className="w-6 h-6 rounded-full object-cover border border-[#D6A83E]/70 shadow-xs shrink-0"
              />
              <span className="font-mono tabular-nums text-[#26352A]">{user.ecoCoins.toLocaleString()}</span>
            </motion.button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                aria-label="Bildirishnomalar"
                className="p-2 rounded-full border transition-colors relative cursor-pointer bg-[#FAF7F0]/90 backdrop-blur-md border-[#8B6545]/22 text-[#26352A] hover:border-[#3F7950]/55 hover:text-[#3F7950]"
              >
                <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                <AnimatePresence>
                  {unreadNotifs > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D6A83E] border-2 border-[#F5F1E7]"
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
                    className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto mt-3 sm:mt-4 sm:w-80 eco-glass-modal rounded-3xl overflow-hidden z-50 text-[#26352A]"
                  >
                    <div className="p-4 border-b border-[#8B6545]/16 flex items-center justify-between">
                      <h3 className="font-black uppercase tracking-wider text-xs text-[#26352A]">
                        Notifikatsiyalar
                      </h3>
                      <span className="px-2 py-0.5 bg-[#3F7950]/12 text-[#3F7950] border border-[#3F7950]/25 rounded-full text-[10px] font-black tabular-nums">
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
                                ? 'opacity-60'
                                : 'bg-[#E8DCC5]/55 hover:bg-[#E8DCC5]/85'
                            }`}
                          >
                            <div className="font-bold text-xs text-[#26352A]">
                              {notif.title}
                            </div>
                            <div className="text-[11px] mt-1 line-clamp-2 text-[#73776C]">
                              {notif.message}
                            </div>
                            <div className="text-[9px] text-[#8B6545] mt-2 font-medium">Hozirgina</div>
                          </button>
                        ))
                      ) : (
                        <div className="p-8 text-center text-[#73776C] text-xs italic">Xabarlar mavjud emas</div>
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
                className="flex items-center gap-1 sm:gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-full border transition-all cursor-pointer bg-[#FAF7F0]/90 backdrop-blur-md border-[#8B6545]/22 text-[#26352A] hover:border-[#3F7950]/55"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border-2 border-[#3F7950]/40 bg-[#E8DCC5]">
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
                <span className="hidden md:block text-xs font-black uppercase tracking-wide text-[#26352A]">
                  {roleLabels[user.role]?.label || user.role}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8B6545] transition-transform ${roleMenuOpen ? 'rotate-180' : ''}`} />
              </motion.button>

              <AnimatePresence>
                {roleMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-64 eco-glass-modal rounded-3xl overflow-hidden z-50 p-2 text-[#26352A]"
                  >
                    <div className="p-3 mb-2 rounded-2xl eco-well">
                      <div className="font-black text-xs truncate text-[#26352A]">
                        {user.fullName}
                      </div>
                      <div className="text-[10px] truncate text-[#73776C]">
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
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold rounded-xl transition-colors cursor-pointer text-[#26352A] hover:bg-[#3F7950]/10 hover:text-[#3F7950]"
                      >
                        <UserCheck className="w-4 h-4 text-[#3F7950]" />
                        Profilni Tahrirlash
                      </button>
                      <button
                        onClick={() => { setActiveTab('admin'); setRoleMenuOpen(false); }}
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold rounded-xl transition-colors cursor-pointer text-[#26352A] hover:bg-[#3F7950]/10 hover:text-[#3F7950]"
                      >
                        <ShieldAlert className="w-4 h-4 text-[#3F7950]" />
                        Kabinet
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab('admin');
                          openProfileSettings('security');
                          setRoleMenuOpen(false);
                        }}
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold rounded-xl transition-colors cursor-pointer text-[#26352A] hover:bg-[#3F7950]/10 hover:text-[#3F7950]"
                      >
                        <Radio className="w-4 h-4 text-[#3F7950]" />
                        Xavfsizlik va Sozlamalar
                      </button>

                      <div className="h-px my-2 mx-2 bg-[#8B6545]/18" />

                      <div className="px-3 py-1 text-[9px] font-black text-[#73776C] uppercase tracking-widest flex items-center justify-between">
                        <span>Mavjud Rollarim</span>
                        <button
                          type="button"
                          onClick={() => {
                            openRoleSwitcher();
                            setRoleMenuOpen(false);
                          }}
                          className="text-[9px] text-[#3F7950] font-extrabold hover:underline cursor-pointer"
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
                                  ? 'bg-gradient-to-r from-[#3F7950] to-[#69A96B] text-[#F5F1E7] shadow-sm'
                                  : 'text-[#26352A] hover:bg-[#E8DCC5]/60'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black uppercase tracking-wider">
                                  {roleLabels[r]?.label || r}
                                </span>
                                <span
                                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                    isCurrentRole
                                      ? 'bg-white/20 text-[#F5F1E7]'
                                      : 'bg-[#3F7950]/12 text-[#3F7950]'
                                  }`}
                                >
                                  ✓
                                </span>
                              </div>
                              {isCurrentRole && <span className="w-2 h-2 rounded-full bg-[#D6A83E]" />}
                            </button>
                          );
                        })}

                      <button
                        type="button"
                        onClick={() => {
                          setRoleMenuOpen(false);
                          openRoleRequestModal('ambassador');
                        }}
                        className="w-full mt-1 p-2.5 rounded-xl bg-[#D6A83E]/18 hover:bg-[#D6A83E]/28 border border-[#D6A83E]/45 text-[#8B6545] text-[10px] font-black uppercase tracking-wider text-center cursor-pointer"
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
              className="p-2 rounded-full border transition-colors cursor-pointer bg-[#FAF7F0]/90 backdrop-blur-md border-[#8B6545]/22 text-[#8B6545] hover:border-[#3F7950]/55 hover:text-[#3F7950]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#D6A83E]" /> : <Moon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#8B6545]" />}
            </button>

            {/* Mobile Menu Btn */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menyu"
              style={{ background: 'linear-gradient(135deg, #3F7950 0%, #69A96B 100%)', color: '#F5F1E7' }}
              className="xl:hidden p-2 rounded-full shadow-sm active:scale-90 transition-transform cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>

        {/* Compact Mobile/Tablet Streak Strip */}
        <div className="xl:hidden pb-1.5 pt-0.5 flex items-center justify-center sm:justify-end">
          <button
            type="button"
            onClick={openDailyStreakModal}
            aria-label="Kunlik Eko-Streak kalendarini ochish"
            className={`group inline-flex max-w-full items-center gap-1.5 px-3 py-0.5 rounded-full border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shadow-xs ${
              streakState.claimedToday
                ? 'bg-[#FAF7F0]/92 backdrop-blur-md border-[#8B6545]/25 text-[#26352A] hover:border-[#3F7950]/50'
                : 'bg-[#FAF3E3]/95 backdrop-blur-md border-[#D6A83E]/60 text-[#26352A] hover:border-[#D6A83E]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-[#D6A83E] fill-[#D6A83E] shrink-0" />
            <span className="truncate font-mono tabular-nums">
              {streakState.claimedToday ? (
                <>
                  {streakState.currentStreakDays} kun <span className="text-[#8B6545]/50">|</span> Ertaga <span className="text-[#8B6545]">+{streakState.nextTomorrowReward} EcoCoin</span>
                </>
              ) : streakState.currentStreakDays > 0 ? (
                <>
                  {streakState.currentStreakDays} kun <span className="text-[#8B6545]/50">|</span> Bugun <span className="text-[#3F7950]">+{streakState.todayReward} EcoCoin</span>
                </>
              ) : (
                <>
                  Bugun <span className="text-[#3F7950]">+{streakState.todayReward} EcoCoin</span> <span className="text-[#8B6545]/50">|</span> Sovg&apos;ani olish
                </>
              )}
            </span>
            <ChevronRight className="w-3 h-3 text-[#8B6545] group-hover:translate-x-0.5 transition-transform shrink-0" />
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
                className="fixed inset-0 bg-[#26352A]/45 backdrop-blur-sm z-[58] xl:hidden"
              />
              <motion.div
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                className="fixed inset-y-0 right-0 w-full max-w-xs eco-glass-modal z-[60] xl:hidden border-l border-[#8B6545]/25 text-[#26352A]"
              >
                <div className="flex flex-col h-full p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="font-display font-black text-xl tracking-tight text-[#26352A]">NAVIGATSIYA</div>
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-2 rounded-full bg-[#E8DCC5]/80 border border-[#8B6545]/22 text-[#26352A] hover:bg-[#E8DCC5] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 mb-4 p-1 rounded-xl bg-[#E8DCC5]/75 border border-[#8B6545]/20">
                    {(['uz', 'ru', 'en'] as const).map(langOpt => (
                      <button
                        key={langOpt}
                        type="button"
                        onClick={() => setLanguage(langOpt)}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-black uppercase cursor-pointer transition-colors ${
                          language === langOpt
                            ? 'bg-gradient-to-r from-[#3F7950] to-[#69A96B] text-[#F5F1E7] shadow-sm'
                            : 'text-[#26352A]/75 hover:bg-[#F5F1E7]/65'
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
                              ? 'bg-gradient-to-r from-[#3F7950] to-[#69A96B] text-[#F5F1E7] shadow-md shadow-[#3F7950]/20'
                              : 'text-[#26352A] hover:bg-[#E8DCC5]/65 border border-transparent hover:border-[#8B6545]/18'
                          }`}
                        >
                          <div
                            className={`p-2 rounded-xl ${
                              isActive
                                ? 'bg-white/20 text-[#F5F1E7]'
                                : 'bg-[#3F7950]/12 text-[#3F7950]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="font-extrabold text-xs uppercase tracking-wider">{link.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-5 mt-5 border-t border-[#8B6545]/18">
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
                        className="w-11 h-11 rounded-2xl border-2 border-[#3F7950]/35 object-cover"
                        alt=""
                      />
                      <div className="min-w-0">
                        <div className="font-black text-xs text-[#26352A] truncate">{user.fullName}</div>
                        <div className="text-[10px] uppercase tracking-widest font-bold text-[#3F7950]">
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
