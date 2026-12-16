import React, { Suspense, lazy, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { EcoProvider, useEco } from './context/EcoContext';
import { Navbar } from './components/layout/Navbar';
import { MobileNav } from './components/layout/MobileNav';
import { DesktopSidebar } from './components/layout/DesktopSidebar';
import { DesktopRightPanel } from './components/layout/DesktopRightPanel';
import { Footer } from './components/layout/Footer';
import { startAdaptivePerfMonitor, useDeviceProfile } from './utils/devicePerformance';
import { installTvSpatialNavigation } from './utils/tvNavigation';
import { AuthModal } from './components/auth/AuthModal';
import { OnboardingModal } from './components/auth/OnboardingModal';
import { RoleRequestModal } from './components/auth/RoleRequestModal';
import { RoleSwitcherModal } from './components/auth/RoleSwitcherModal';
import { CabinetProfileSettingsPanel } from './components/dashboard/CabinetProfileSettingsPanel';

// Home Page is loaded directly for instant 0ms first-paint
import { HomePage } from './pages/HomePage';

// Code-Split All Heavy Sub-Pages for Lightning-Fast Initial Telegram Load
const EcoMapPage = lazy(() => import('./pages/EcoMapPage').then(m => ({ default: m.EcoMapPage })));
const ReportProblemPage = lazy(() => import('./pages/ReportProblemPage').then(m => ({ default: m.ReportProblemPage })));
const EcoAiPage = lazy(() => import('./pages/EcoAiPage').then(m => ({ default: m.EcoAiPage })));
const EcoCoinPage = lazy(() => import('./pages/EcoCoinPage').then(m => ({ default: m.EcoCoinPage })));
const EcoShopPage = lazy(() => import('./pages/EcoShopPage').then(m => ({ default: m.EcoShopPage })));
const EcoRatingPage = lazy(() => import('./pages/EcoRatingPage').then(m => ({ default: m.EcoRatingPage })));
const EcoSchoolPage = lazy(() => import('./pages/EcoSchoolPage').then(m => ({ default: m.EcoSchoolPage })));
const EcoPartnersPage = lazy(() => import('./pages/EcoPartnersPage').then(m => ({ default: m.EcoPartnersPage })));
const EcoMediaPage = lazy(() => import('./pages/EcoMediaPage').then(m => ({ default: m.EcoMediaPage })));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const EcoReferralPage = lazy(() => import('./pages/EcoReferralPage').then(m => ({ default: m.EcoReferralPage })));
const EcoRewardsHubPage = lazy(() => import('./pages/EcoRewardsHubPage').then(m => ({ default: m.EcoRewardsHubPage })));
const EcoMissionsPage = lazy(() => import('./pages/EcoMissionsPage').then(m => ({ default: m.EcoMissionsPage })));
const EcoChampionshipPage = lazy(() => import('./pages/EcoChampionshipPage').then(m => ({ default: m.EcoChampionshipPage })));
const EcoImpactPage = lazy(() => import('./pages/EcoImpactPage').then(m => ({ default: m.EcoImpactPage })));
const EcoMonitoringPage = lazy(() => import('./pages/EcoMonitoringPage').then(m => ({ default: m.EcoMonitoringPage })));
const VoucherPublicPage = lazy(() => import('./pages/VoucherPublicPage').then(m => ({ default: m.VoucherPublicPage })));

import { GlobalErrorBoundary } from './components/common/GlobalErrorBoundary';
import { OfflineSyncBanner } from './components/common/OfflineSyncBanner';
import { DailyStreakModal } from './components/common/DailyStreakModal';
import { EcoGlobalBackdrop } from './components/common/EcoGlobalBackdrop';
import { EcoSplashScreen } from './components/common/EcoSplashScreen';
import { CheckCircle2, AlertTriangle, X, Loader2, Sparkles, WifiOff, RotateCw } from 'lucide-react';

function getVoucherCodeFromLocation(): string | null {
  try {
    const pathMatch = window.location.pathname.match(/^\/voucher\/([A-Za-z0-9\-_]+)/i);
    if (pathMatch?.[1]) return pathMatch[1].toUpperCase();
    const params = new URLSearchParams(window.location.search);
    const qVoucher = params.get('voucher');
    if (qVoucher && qVoucher.trim()) return qVoucher.trim().toUpperCase();
  } catch {
    // ignore URL parsing errors
  }
  return null;
}

// Cream Nature Glass Shimmer Skeleton
const PageSkeletonLoader: React.FC = () => {
  return (
    <div className="tv-container mx-auto px-4 py-6 space-y-4">
      <div className="h-32 rounded-2xl eco-glass-panel p-5 flex items-center justify-between">
        <div className="space-y-2.5 w-2/3">
          <div className="h-3 w-32 eco-skeleton rounded-full" />
          <div className="h-7 w-56 eco-skeleton rounded-xl" />
          <div className="h-3 w-44 eco-skeleton rounded-full" />
        </div>
        <div className="w-11 h-11 rounded-xl eco-well flex items-center justify-center">
          <Loader2 className="w-5 h-5 text-[#6EE7B7] animate-spin" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-40 rounded-2xl eco-glass-card p-4 space-y-2.5">
          <div className="h-4 w-1/3 eco-skeleton rounded-lg" />
          <div className="h-9 w-1/2 eco-skeleton rounded-xl" />
          <div className="h-3 w-3/4 eco-skeleton rounded-full" />
        </div>
        <div className="h-40 rounded-2xl eco-glass-card p-4 space-y-2.5">
          <div className="h-4 w-1/3 eco-skeleton rounded-lg" />
          <div className="h-9 w-1/2 eco-skeleton rounded-xl" />
          <div className="h-3 w-3/4 eco-skeleton rounded-full" />
        </div>
        <div className="h-40 rounded-2xl eco-glass-card p-4 space-y-2.5">
          <div className="h-4 w-1/3 eco-skeleton rounded-lg" />
          <div className="h-9 w-1/2 eco-skeleton rounded-xl" />
          <div className="h-3 w-3/4 eco-skeleton rounded-full" />
        </div>
      </div>

      <div className="h-60 rounded-2xl eco-glass-card p-6 flex flex-col items-center justify-center text-center space-y-2.5">
        <div className="w-11 h-11 rounded-xl eco-well flex items-center justify-center text-[#6EE7B7]">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="h-3.5 w-40 eco-skeleton rounded-full" />
        <div className="h-3 w-24 eco-skeleton rounded-full" />
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    triggerHaptic,
    notification,
    clearNotification,
    authModalOpen,
    closeAuthModal,
    onboardingModalOpen,
    closeOnboardingModal,
    editProfileModalOpen,
    closeEditProfileModal,
    roleRequestModalOpen,
    closeRoleRequestModal,
    targetRequestedRole,
    dailyStreakModalOpen,
    closeDailyStreakModal,
    isOnline,
    isServerConnected,
    isCheckingConnection,
    checkServerHealth,
    siteSettings,
  } = useEco();

  const [publicVoucherCode, setPublicVoucherCode] = React.useState<string | null>(() => getVoucherCodeFromLocation());
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = React.useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPublicVoucherCode(getVoucherCodeFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const exitPublicVoucherView = (targetTab: 'home' | 'shop') => {
    try {
      window.history.pushState({}, '', '/');
    } catch {
      // ignore
    }
    setPublicVoucherCode(null);
    setActiveTab(targetTab);
  };

  // Telegram Native BackButton Sync
  useEffect(() => {
    try {
      const tg = (window as any).Telegram?.WebApp;
      if (!tg?.BackButton) return;

      if (activeTab !== 'home') {
        tg.BackButton.show();
        const handleBack = () => {
          triggerHaptic('light');
          setActiveTab('home');
        };
        tg.BackButton.onClick(handleBack);
        return () => {
          tg.BackButton.offClick(handleBack);
        };
      } else {
        tg.BackButton.hide();
      }
    } catch (e) {
      // ignore
    }
  }, [activeTab, setActiveTab, triggerHaptic]);

  // Adaptive Device & Low-End Hardware Performance Monitor + Smart TV D-Pad Spatial Nav
  useEffect(() => {
    const stopPerf = startAdaptivePerfMonitor();
    return () => stopPerf();
  }, []);

  useEffect(() => {
    const uninstallTvNav = installTvSpatialNavigation(() => {
      if (activeTab !== 'home') {
        triggerHaptic('light');
        setActiveTab('home');
      }
    });
    return () => uninstallTvNav();
  }, [activeTab, setActiveTab, triggerHaptic]);

  // Idle Preload of lightweight secondary tabs (avoid preloading heavy 1.2MB map bundle at Mini App startup)
  useEffect(() => {
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(() => {
        import('./pages/EcoAiPage');
        import('./pages/EcoRewardsHubPage');
        import('./pages/EcoMissionsPage');
        import('./pages/AdminDashboardPage');
      });
    }
  }, []);

  const renderActivePage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage />;
      case 'map':
      case 'recycle':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoMapPage />
          </Suspense>
        );
      case 'report':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <ReportProblemPage />
          </Suspense>
        );
      case 'ai':
      case 'quiz':
      case 'knowledge':
      case 'innovation':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoAiPage />
          </Suspense>
        );
      case 'coins':
      case 'coin':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoCoinPage />
          </Suspense>
        );
      case 'shop':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoShopPage />
          </Suspense>
        );
      case 'rating':
      case 'leaderboard':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoRatingPage />
          </Suspense>
        );
      case 'school':
      case 'ambassador':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoSchoolPage />
          </Suspense>
        );
      case 'referral':
      case 'referrals':
      case 'invite':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoReferralPage />
          </Suspense>
        );
      case 'partners':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoPartnersPage />
          </Suspense>
        );
      case 'media':
      case 'creator':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoMediaPage />
          </Suspense>
        );
      case 'admin':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <AdminDashboardPage />
          </Suspense>
        );
      case 'rewards':
      case 'eco_rewards':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoRewardsHubPage />
          </Suspense>
        );
      case 'missions':
      case 'tasks':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoMissionsPage key="missions-page" mode="missions" />
          </Suspense>
        );
      case 'eco_bilim':
      case 'bilim':
      case 'eco_tests':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoMissionsPage key="quizzes-page" mode="quizzes" />
          </Suspense>
        );
      case 'championship':
      case 'battle':
      case 'school_battle':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoChampionshipPage />
          </Suspense>
        );
      case 'impact':
      case 'analytics':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoImpactPage />
          </Suspense>
        );
      case 'monitoring':
      case 'eco_monitoring':
      case 'eco-monitoring':
      case 'eco_intelligence':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <EcoMonitoringPage />
          </Suspense>
        );
      case 'profile':
      case 'user':
        return (
          <Suspense fallback={<PageSkeletonLoader />}>
            <AdminDashboardPage />
          </Suspense>
        );
      default:
        return <HomePage />;
    }
  };

  if (publicVoucherCode) {
    return (
      <div className="min-h-screen w-full relative isolate bg-[#0D1310] text-white">
        <EcoGlobalBackdrop
          pattern={siteSettings.theme?.nationalPattern || 'atlas'}
          patternOpacity={siteSettings.theme?.patternOpacity ?? 0.032}
        />
        <div className="relative z-10">
          <Suspense fallback={<PageSkeletonLoader />}>
            <VoucherPublicPage
              voucherCode={publicVoucherCode}
              onGoHome={() => exitPublicVoucherView('home')}
              onGoShop={() => exitPublicVoucherView('shop')}
            />
          </Suspense>
        </div>
      </div>
    );
  }

  const isMapTab = ['map', 'recycle'].includes(activeTab);
  const isFullViewportTab = ['map', 'recycle', 'ai', 'quiz', 'knowledge', 'innovation'].includes(activeTab);

  return (
    <div
      className="min-h-screen w-full max-w-full overflow-x-clip relative isolate flex flex-col transition-colors selection:bg-[#529963]/30 bg-[#0D1310] text-white"
    >
      {!isMapTab && (
        <EcoGlobalBackdrop
          activeTab={activeTab}
          pattern={siteSettings.theme?.nationalPattern || 'atlas'}
          patternOpacity={siteSettings.theme?.patternOpacity ?? 0.028}
        />
      )}
      {gmpQuotaExceeded && (
        <div className="bg-[#181410]/85 backdrop-blur-xl border-b border-[#D6A83E]/40 text-white px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-[#6EE7B7] hover:text-white"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Toast Notification */}
      {notification && (
        <div
          role="alert"
          aria-live="polite"
          className="fixed top-[88px] sm:top-[76px] left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-5 z-[220] w-[calc(100%-1.5rem)] max-w-md pointer-events-none"
        >
          <div
            className={`pointer-events-auto px-3.5 py-3 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-start justify-between gap-2.5 text-xs sm:text-[13px] font-semibold leading-snug text-white ${
              notification.type === 'success'
                ? 'bg-[#101C15]/82 border-[#6EE7B7]/35 shadow-black/45'
                : notification.type === 'warning'
                ? 'bg-[#211912]/84 border-[#FFD166]/45 shadow-black/45'
                : 'bg-[#101A21]/82 border-[#38BDF8]/40 shadow-black/45'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {notification.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 mt-0.5 text-[#6EE7B7]" />
              ) : (
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 mt-0.5 text-[#FFD166]" />
              )}
              <span className="break-words">{notification.message}</span>
            </div>
            <button
              type="button"
              aria-label="Xabarni yopish"
              onClick={clearNotification}
              className="p-1 hover:bg-white/10 rounded-lg cursor-pointer shrink-0 -mr-0.5 text-white/70 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Offline & Sync Status Banner */}
      <OfflineSyncBanner />

      {/* Top Navbar */}
      <Navbar />

      {/* Universal Device-Adaptive Shell: Left Sidebar (Desktop/Laptop), Centered Workspace, Contextual Right Panel */}
      <div className="relative z-10 flex-1 flex w-full max-w-full min-w-0">
        <DesktopSidebar key={isFullViewportTab ? 'slim-sidebar' : 'full-sidebar'} compactDefault={isFullViewportTab} />

        <main
          className={`flex-1 w-full max-w-full min-w-0 ${
            isFullViewportTab ? '' : 'pb-24 md:pb-8'
          }`}
        >
          {renderActivePage()}
        </main>

        {!isFullViewportTab && activeTab !== 'admin' && activeTab !== 'profile' && activeTab !== 'user' && (
          <DesktopRightPanel />
        )}
      </div>

      {/* Footer (shown exclusively on Home page to avoid duplicating general platform info in Shop/Cabinet) */}
      {activeTab === 'home' && <Footer />}

      {/* Floating Bottom Nav for Mobile (< 768px) */}
      <MobileNav />

      {/* Authentication & User Management Modal */}
      <AuthModal isOpen={authModalOpen} onClose={closeAuthModal} />

      {/* First-time Onboarding & Profile Editing Modal */}
      <OnboardingModal
        isOpen={onboardingModalOpen || editProfileModalOpen}
        onClose={() => {
          closeOnboardingModal();
          closeEditProfileModal();
        }}
        isEditMode={editProfileModalOpen}
      />

      {/* Role Request Modal for Student Privileges requiring @jasurdost approval */}
      <RoleRequestModal
        isOpen={roleRequestModalOpen}
        onClose={closeRoleRequestModal}
        targetRole={targetRequestedRole}
      />

      {/* Daily Login Gift & 7-Day Reward Calendar Modal */}
      <DailyStreakModal
        isOpen={dailyStreakModalOpen}
        onClose={closeDailyStreakModal}
      />

      {/* Multi-Role Switcher & Cabinet Profile Settings */}
      <RoleSwitcherModal />
      <CabinetProfileSettingsPanel />

      {/* Premium Futuristic Green World Startup Splash Screen */}
      <EcoSplashScreen />
    </div>
  );
};

export default function App() {
  const deviceProfile = useDeviceProfile();
  return (
    <GlobalErrorBoundary>
      <MotionConfig reducedMotion={deviceProfile.isLowPerf ? 'always' : 'user'}>
        <EcoProvider>
          <AppContent />
        </EcoProvider>
      </MotionConfig>
    </GlobalErrorBoundary>
  );
}
