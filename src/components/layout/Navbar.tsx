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
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../../context/EcoContext';
import { UserRole } from '../../types/eco';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { computeUserStreakState } from '../../utils/streak';
import { resolveMediaUrl } from '../../utils/api';
import realisticAvatarImg from '../../assets/images/profile_avatar_realistic_1795605008121.jpg';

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

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  const isHomeView = activeTab === 'home';

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? isHomeView
            ? 'bg-[#041B12]/80 backdrop-blur-xl border-b border-emerald-400/25 shadow-lg shadow-black/25'
            : 'bg-white/92 dark:bg-[#040D0A]/90 backdrop-blur-xl border-b border-[var(--eco-border)] shadow-sm'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-2 sm:gap-4">

          {/* Logo Section */}
          <div className="flex items-center min-w-0 shrink">
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2.5 sm:gap-3 group transition-transform active:scale-95 min-w-0 cursor-pointer"
            >
              <div className="relative shrink-0">
                <div
                  style={{
                    backgroundColor: hasCustomLogo ? 'var(--eco-surface)' : 'var(--eco-primary)',
                    color: 'var(--eco-button-text)',
                    borderColor: 'var(--eco-border)',
                  }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl border flex items-center justify-center overflow-hidden shadow-xs group-hover:scale-105 transition-transform"
                >
                  {hasCustomLogo ? (
                    <img
                      src={customLogoUrl}
                      alt={brandName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Leaf className="w-5 h-5 sm:w-5.5 sm:h-5.5 stroke-[2.3]" />
                  )}
                </div>
              </div>
              <div className="flex flex-col min-w-0 text-left">
                <span
                  className={`font-display font-extrabold text-lg sm:text-xl tracking-tight leading-none whitespace-nowrap ${
                    isHomeView
                      ? 'text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {brandName.toLowerCase() === 'ecohero' ? (
                    <>
                      Eco<span style={isHomeView ? { color: '#34D399' } : { color: 'var(--eco-primary)' }}>Hero</span>
                    </>
                  ) : (
                    brandName
                  )}
                </span>
                <span
                  style={isHomeView ? { color: '#A7F3D0' } : { color: 'var(--eco-primary)' }}
                  className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest mt-0.5 whitespace-nowrap opacity-90"
                >
                  {brandSubtitle}
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Nav */}
          <nav
            className={`hidden xl:flex items-center rounded-full p-1 border backdrop-blur-md shadow-xs ${
              isHomeView
                ? 'bg-[#052116]/72 border-emerald-400/28'
                : 'bg-white/85 dark:bg-[#071812]/85 border-[var(--eco-border)]'
            }`}
          >
            {navLinks.slice(0, 8).map(link => {
              const Icon = link.icon;
              const isActive =
                activeTab === link.id ||
                (link.id === 'missions' && activeTab === 'tasks') ||
                (link.id === 'eco_bilim' && ['bilim', 'eco_tests'].includes(activeTab));
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  style={isActive ? { color: 'var(--eco-button-text)' } : undefined}
                  className={`relative flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? ''
                      : isHomeView
                      ? 'text-emerald-100/85 hover:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      style={{ backgroundColor: 'var(--eco-button)' }}
                      className="absolute inset-0 rounded-full shadow-xs"
                      transition={{ type: 'spring', duration: 0.45 }}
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
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">

            {/* Wallet Pill */}
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('coins')}
              className={`hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-extrabold shadow-sm cursor-pointer transition-colors ${
                isHomeView
                  ? 'bg-[#062418]/75 backdrop-blur-md border-amber-400/35 text-amber-300 hover:bg-[#082E1F]/85'
                  : 'bg-amber-400/10 border-amber-400/25 text-amber-600 dark:text-amber-300 hover:bg-amber-400/15'
              }`}
            >
              <Coins className="w-4 h-4 fill-amber-500/20" />
              <span className="font-mono tabular-nums">{user.ecoCoins.toLocaleString()}</span>
            </motion.button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                aria-label="Bildirishnomalar"
                className={`p-2 sm:p-2.5 rounded-full border transition-colors relative cursor-pointer ${
                  isHomeView
                    ? 'bg-[#062418]/72 backdrop-blur-md border-emerald-400/28 text-emerald-100 hover:border-emerald-300/55'
                    : 'bg-white/80 dark:bg-[#081C15]/80 border-slate-200/70 dark:border-emerald-500/15 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
                }`}
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                <AnimatePresence>
                  {unreadNotifs > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-rose-500 border-2 border-white dark:border-[#040D0A]"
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
                    className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto mt-3 sm:mt-4 sm:w-80 bg-white/95 dark:bg-[#071912]/95 backdrop-blur-xl border border-slate-200 dark:border-emerald-500/20 rounded-3xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-slate-100 dark:border-emerald-500/15 flex items-center justify-between">
                      <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-xs">Notifikatsiyalar</h3>
                      <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-black tabular-nums">{unreadNotifs} Yangi</span>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto p-2 space-y-1">
                      {notifications.length > 0 ? (
                        notifications.map(notif => (
                          <button
                            key={notif.id}
                            onClick={() => markNotificationRead(notif.id)}
                            className={`w-full p-3 rounded-2xl text-left transition-colors cursor-pointer ${
                              notif.read
                                ? 'opacity-50'
                                : 'bg-emerald-500/5 hover:bg-emerald-500/10'
                            }`}
                          >
                            <div className="font-bold text-slate-900 dark:text-white text-xs">{notif.title}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{notif.message}</div>
                            <div className="text-[9px] text-slate-400 mt-2 font-medium">Hozirgina</div>
                          </button>
                        ))
                      ) : (
                        <div className="p-8 text-center text-slate-400 text-xs italic">Xabarlar mavjud emas</div>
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
                className={`flex items-center gap-1 sm:gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-full border transition-all cursor-pointer ${
                  isHomeView
                    ? 'bg-[#062418]/72 backdrop-blur-md border-emerald-400/30 text-emerald-200 hover:border-emerald-300/55'
                    : `border-emerald-500/20 ${roleLabels[user.role]?.bg || 'bg-slate-100 dark:bg-white/5'} ${roleLabels[user.role]?.color || 'text-slate-600 dark:text-slate-300'}`
                }`}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border-2 border-[var(--eco-border)] bg-[#040D0A]">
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
                <span className="hidden md:block text-xs font-black uppercase tracking-wide">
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
                    className="absolute right-0 mt-4 w-64 bg-white/95 dark:bg-[#071912]/95 backdrop-blur-xl border border-slate-200 dark:border-emerald-500/20 rounded-3xl shadow-2xl overflow-hidden z-50 p-2"
                  >
                    <div className="p-3 mb-2 bg-slate-50 dark:bg-emerald-950/60 border border-slate-100 dark:border-emerald-500/15 rounded-2xl">
                      <div className="font-black text-slate-900 dark:text-white text-xs truncate">{user.fullName}</div>
                      <div className="text-[10px] text-slate-500 dark:text-emerald-300/70 truncate">{user.email || '@username'}</div>
                    </div>

                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          setActiveTab('admin');
                          openProfileSettings('personal');
                          setRoleMenuOpen(false);
                        }}
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-500/10 hover:text-emerald-500 rounded-xl transition-colors cursor-pointer"
                      >
                        <UserCheck className="w-4 h-4" />
                        Profilni Tahrirlash
                      </button>
                      <button
                        onClick={() => { setActiveTab('admin'); setRoleMenuOpen(false); }}
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-500/10 hover:text-emerald-500 rounded-xl transition-colors cursor-pointer"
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
                        className="w-full p-2.5 flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-500/10 hover:text-emerald-500 rounded-xl transition-colors cursor-pointer"
                      >
                        <Radio className="w-4 h-4" />
                        Xavfsizlik va Sozlamalar
                      </button>

                      <div className="h-px bg-slate-100 dark:bg-emerald-500/15 my-2 mx-2" />

                      <div className="px-3 py-1 text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center justify-between">
                        <span>Mavjud Rollarim</span>
                        <button
                          type="button"
                          onClick={() => {
                            openRoleSwitcher();
                            setRoleMenuOpen(false);
                          }}
                          className="text-[9px] text-emerald-400 hover:underline cursor-pointer"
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
                                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-[#040D0A] shadow-md shadow-emerald-900/40'
                                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black uppercase tracking-wider">
                                  {roleLabels[r]?.label || r}
                                </span>
                                <span
                                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                    isCurrentRole
                                      ? 'bg-black/15 text-[#040D0A]'
                                      : 'bg-emerald-500/10 text-emerald-400'
                                  }`}
                                >
                                  ✓
                                </span>
                              </div>
                              {isCurrentRole && <span className="w-2 h-2 rounded-full bg-[#040D0A]" />}
                            </button>
                          );
                        })}

                      <button
                        type="button"
                        onClick={() => {
                          setRoleMenuOpen(false);
                          openRoleRequestModal('ambassador');
                        }}
                        className="w-full mt-1 p-2.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/25 text-amber-500 text-[10px] font-black uppercase tracking-wider text-center cursor-pointer"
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
              className={`p-2 sm:p-2.5 rounded-full border transition-colors cursor-pointer ${
                isHomeView
                  ? 'bg-[#062418]/72 backdrop-blur-md border-emerald-400/28 text-emerald-100 hover:border-emerald-300/55'
                  : 'bg-white/80 dark:bg-[#081C15]/80 border-slate-200/70 dark:border-emerald-500/15 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
              }`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> : <Moon className={`w-4 h-4 sm:w-5 sm:h-5 ${isHomeView ? 'text-amber-300' : ''}`} />}
            </button>

            {/* Mobile Menu Btn */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menyu"
              style={{ backgroundColor: 'var(--eco-button)', color: 'var(--eco-button-text)' }}
              className="xl:hidden p-2 sm:p-2.5 rounded-full shadow-sm active:scale-90 transition-transform cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>

        {/* Compact Top Navigation Streak Indicator */}
        <div className="pb-2 pt-0.5 flex items-center justify-center sm:justify-end">
          <button
            type="button"
            onClick={openDailyStreakModal}
            aria-label="Kunlik Eko-Streak kalendarini ochish"
            className={`group inline-flex max-w-full items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
              isHomeView
                ? streakState.claimedToday
                  ? 'bg-[#062418]/72 backdrop-blur-md border-emerald-400/32 text-emerald-50 hover:border-emerald-300/60 shadow-sm shadow-black/25'
                  : 'bg-[#08281B]/78 backdrop-blur-md border-amber-400/55 text-amber-100 hover:border-amber-300 shadow-sm shadow-black/25'
                : streakState.claimedToday
                ? 'bg-emerald-500/10 dark:bg-[#071D15]/90 border-emerald-500/30 text-slate-700 dark:text-emerald-200 hover:border-emerald-400/60'
                : 'bg-amber-500/15 dark:bg-amber-500/15 border-amber-400/50 text-amber-700 dark:text-amber-200 hover:border-amber-300 shadow-sm shadow-amber-500/10'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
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
            <ChevronRight className="w-3 h-3 opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </button>
        </div>

        {/* Mobile Sidebar/Menu overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="fixed inset-y-0 right-0 w-full max-w-xs bg-white dark:bg-[#05120D] shadow-2xl z-[60] xl:hidden border-l border-slate-200 dark:border-emerald-500/20"
            >
              <div className="flex flex-col h-full p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="font-display font-black text-xl tracking-tight text-slate-900 dark:text-white">NAVIGATSIYA</div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-full bg-slate-100 dark:bg-white/5 cursor-pointer">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 mb-4 p-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-[var(--eco-border)]">
                  {(['uz', 'ru', 'en'] as const).map(langOpt => (
                    <button
                      key={langOpt}
                      type="button"
                      onClick={() => setLanguage(langOpt)}
                      style={
                        language === langOpt
                          ? { backgroundColor: 'var(--eco-button)', color: 'var(--eco-button-text)' }
                          : undefined
                      }
                      className={`flex-1 py-1.5 rounded-lg text-[11px] font-black uppercase cursor-pointer transition-colors ${
                        language === langOpt
                          ? ''
                          : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/5'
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
                        style={
                          isActive
                            ? { backgroundColor: 'var(--eco-button)', color: 'var(--eco-button-text)' }
                            : undefined
                        }
                        className={`w-full flex items-center gap-3.5 p-3.5 rounded-2xl transition-all cursor-pointer ${
                          isActive
                            ? 'shadow-sm'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-emerald-950/60'
                        }`}
                      >
                        <div className={`p-2 rounded-xl ${isActive ? 'bg-black/15' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-extrabold text-xs uppercase tracking-wider">{link.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-5 mt-5 border-t border-slate-100 dark:border-emerald-500/15">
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
                      className="w-11 h-11 rounded-2xl border-2 border-[var(--eco-border)] object-cover"
                      alt=""
                    />
                    <div className="min-w-0">
                      <div className="font-black text-xs text-slate-900 dark:text-white truncate">{user.fullName}</div>
                      <div className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--eco-primary)' }}>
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
                    style={{ backgroundColor: 'var(--eco-button)', color: 'var(--eco-button-text)' }}
                    className="w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    {user.isOnboarded ? t('profile.logoutBtn') : 'Kirish / Hisob'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

