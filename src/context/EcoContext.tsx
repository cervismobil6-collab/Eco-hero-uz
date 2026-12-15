import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { computeMonthlyWheelStatus, computeUserStreakState, getUzbekistanDateKey, MonthlyWheelStatus } from '../utils/streak';
import {
  UserProfile,
  EcoReport,
  School,
  ShopItem,
  CoinTransaction,
  UserRole,
  ProblemStatus,
  Ambassador,
  AuditLog,
  Notification,
  ReferralRecord,
  TelegramBroadcast,
  EcoPartner,
  SponsorshipProposal,
  SponsorshipProject,
  EcoAd,
  AdWatchState,
  UserAdState,
  ShopOrder,
  RoleRequest,
  CompetitionLevel,
  CompetitionScore,
  CompetitionPeriod,
  ChampionshipResult,
  Certificate,
  RegistrationApplication,
  MediaSubmission,
  MediaCategory,
  MediaModerationStatus,
  EcoTask,
  RewardSettings,
  AnalyticsResponse,
  LeaderboardTier,
  LeaderboardPeriod,
  VoucherCheckResult,
  HomePost,
  HomePostCategory,
  DistrictLeaderboardDetailsResponse,
  MonthlyAwardRecord,
  ChatScope,
  ChatMessageKind,
  EcoChatMessage,
  ChatThreadSummary,
  ChatPermissionRequest,
  RosterDirectoryResponse,
  DistrictUserGrowthResponse,
  LiveMetrics,
  EcoMission,
  MissionSubmission,
  QuizQuestionItem,
  StudentRatingsCabinetResponse,
  StudentRatingsManageResponse,
  StudentRatingScopePayload,
  StudentMonthlyAwardRecord,
  WeeklyChallengeSummary,
  SchoolTeamMissionSummary,
  ChampionshipEligibility,
  DailyMission,
  DailyMissionSubmission,
  ChampionshipLiveResponse,
  ProctoredQuizStartResponse,
  ProctoredQuizAnswerResponse,
  DistrictAnnouncementRecord,
  RegionalCommandSummaryResponse,
  RegionalAnnouncementRecord,
  RegionalAnalyticsPeriodResponse,
  ActiveSessionRecord,
  LinkedAccountRecord,
  RolePermissionRecord,
  SchoolCaptainAwardRecord,
  SiteLanguage,
  SiteThemeId,
  SiteSettingsConfig,
} from '../types/eco';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from '../config/siteSettingsDefaults';
import { applySiteThemeToDocument, NATIONAL_THEME_PRESETS } from '../config/themes';
import { translateKey } from '../i18n/translations';
import {
  INITIAL_USER,
  INITIAL_SHOP_ITEMS,
  INITIAL_PARTNERS,
  INITIAL_SPONSORSHIP_PROJECTS,
  INITIAL_SPONSORSHIP_PROPOSALS,
  INITIAL_ECO_ADS,
  INITIAL_COMPETITION_PERIODS,
} from '../data/mockData';
import {
  auth,
  loginWithEmail,
  registerWithEmail,
  signInWithGoogle,
  linkWithGooglePopup,
  logOutFirebase,
  testFirestoreConnection,
  syncSchoolActivityStatsToFirestore,
  syncSchoolCaptainAwardToFirestore,
  fetchSiteSettingsFromFirestore,
  saveSiteSettingsToFirestore,
  subscribeSiteSettingsFromFirestore,
} from '../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { getPendingReports, removePendingReport } from '../services/offlineQueue';
import { apiUrl, wsUrl, parseApiJson, isHtmlContentType } from '../utils/api';
import {
  fetchCatalogFromFirestore,
  fetchCriticalCatalogFromFirestore,
  syncCatalogRecordToFirestore,
  deleteCatalogRecordFromFirestore,
  mergeServerAndFirestoreCatalog,
  syncLiveMetricsToFirestore,
  subscribeLiveMetricsFromFirestore,
  saveUltraBackupToFirestore,
  loadUltraBackupFromFirestore,
  syncSchoolsToFirestore,
} from '../services/firestoreCatalogSync';
import { clearMapDataCache } from '../services/mapDataService';
import { syncUnifiedAccountToFirestore } from '../services/unifiedAccountSync';

function scheduleIdlePersist(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  const run = () => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage quota errors
    }
  };
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
  if (typeof ric === 'function') {
    ric(run, { timeout: 1200 });
  } else {
    globalThis.setTimeout(run, 16);
  }
}

// One-time cleanup of legacy cached demo records in browser storage
if (typeof window !== 'undefined') {
  try {
    if (!localStorage.getItem('ecohero_purged_demo_v2')) {
      [
        'ecohero_reports',
        'ecohero_schools',
        'ecohero_ambassadors',
        'ecohero_audit_logs',
        'ecohero_notifications',
        'ecohero_txs',
        'ecohero_referrals',
        'ecohero_broadcasts',
        'ecohero_shop_orders',
        'ecohero_competition_scores',
        'ecohero_championship_results',
        'ecohero_certificates',
        'ecohero_home_posts',
        'ecohero_monthly_awards',
        'ecohero_live_metrics',
      ].forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch {}
      });
      localStorage.setItem('ecohero_purged_demo_v2', '1');
    }
  } catch {}
}

const generateWebUid = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `user_${crypto.randomUUID()}`;
  }
  return `user_web_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

const getOrCreateBrowserUid = (): string => {
  if (typeof window === 'undefined') return 'user_web_ssr';
  try {
    const existing = localStorage.getItem('ecohero_session_uid');
    if (existing && existing.startsWith('user_') && existing !== 'user_student_01') {
      return existing;
    }
    const fresh = generateWebUid();
    localStorage.setItem('ecohero_session_uid', fresh);
    return fresh;
  } catch {
    return generateWebUid();
  }
};

interface AddReportInput
  extends Omit<EcoReport, 'id' | 'createdAt' | 'upvotes' | 'reporterUid' | 'reporterName' | 'schoolName'> {
  id?: string;
  createdAt?: string;
  skipLocalReward?: boolean;
}

interface EcoContextType {
  user: UserProfile;
  studentsLeaderboard: UserProfile[];
  switchRole: (role: UserRole) => Promise<void>;
  activeSessions: ActiveSessionRecord[];
  linkedAccounts: LinkedAccountRecord[];
  rolePermissions: RolePermissionRecord[];
  roleSwitcherOpen: boolean;
  openRoleSwitcher: () => void;
  closeRoleSwitcher: () => void;
  profileSettingsOpen: boolean;
  profileSettingsInitialSection: 'personal' | 'security' | 'preferences';
  openProfileSettings: (section?: 'personal' | 'security' | 'preferences') => void;
  closeProfileSettings: () => void;
  fetchActiveSessions: () => Promise<ActiveSessionRecord[]>;
  revokeSession: (sessionId: string) => Promise<{ success: boolean; error?: string }>;
  linkGoogleAccount: () => Promise<void>;
  linkTelegramMiniApp: () => Promise<void>;
  requestPhoneOtp: (phoneNumber: string) => Promise<{
    success: boolean;
    deliveryChannel?: string;
    hasExistingAccount?: boolean;
    hasPassword?: boolean;
    message?: string;
    error?: string;
  }>;
  verifyPhoneOtp: (phoneNumber: string, code: string) => Promise<void>;
  roleRequests: RoleRequest[];
  roleRequestModalOpen: boolean;
  targetRequestedRole: UserRole | null;
  openRoleRequestModal: (role: UserRole) => void;
  closeRoleRequestModal: () => void;
  submitRoleRequest: (requestedRole: UserRole, reason: string) => Promise<{ success: boolean; message: string }>;
  approveRoleRequest: (requestId: string) => Promise<boolean>;
  rejectRoleRequest: (requestId: string, notes?: string) => Promise<boolean>;
  loginUser: (email: string, pass: string) => Promise<void>;
  registerUser: (email: string, pass: string, data: Partial<UserProfile>) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithTelegramCode: (codeOrToken: string) => Promise<void>;
  createTelegramLinkToken: () => Promise<{
    success: boolean;
    code?: string;
    deepLink?: string;
    botUsername?: string;
    expiresAt?: string;
    error?: string;
  }>;
  logoutUser: () => Promise<void>;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  reports: EcoReport[];
  addReport: (report: AddReportInput) => EcoReport;
  updateReportStatus: (id: string, status: ProblemStatus, rewardCoins?: number) => Promise<void>;
  upvoteReport: (id: string) => void;
  schools: School[];
  registerSchool: (
    schoolData: Omit<School, 'id' | 'totalCoins' | 'treesPlanted' | 'cleanupsCompleted' | 'ratingRank' | 'status' | 'createdAt'>
  ) => School;
  ambassadors: Ambassador[];
  appointAmbassador: (schoolId: string, fullName: string, email: string) => Promise<void>;
  shopItems: ShopItem[];
  transactions: CoinTransaction[];
  verifyGiftSubscriptions: (
    itemId: string,
    visitedTargetIds: string[]
  ) => Promise<{ success: boolean; verifiedTargetIds?: string[]; error?: string }>;
  redeemShopItem: (
    item: ShopItem,
    options?: { confirmedSubscriptionIds?: string[] }
  ) => Promise<{
    success: boolean;
    message: string;
    voucherCode?: string;
    voucherUrl?: string;
    itemImageUrl?: string;
    order?: ShopOrder;
  }>;
  shopOrders: ShopOrder[];
  updateShopOrderStatus: (orderId: string, status: 'approved' | 'delivered' | 'cancelled') => Promise<void>;
  checkVoucherCode: (code: string) => Promise<VoucherCheckResult>;
  verifyAndForwardVoucher: (
    voucherCode: string,
    payload?: { note?: string; action?: 'forward' | 'deliver' }
  ) => Promise<{ success: boolean; order?: ShopOrder; message?: string; error?: string }>;
  startAdWatch: (adId: string) => Promise<{
    success: boolean;
    watchSessionId?: string;
    requiredSeconds?: number;
    cooldownActive?: boolean;
    remainingSeconds?: number;
    nextAvailableAt?: string | null;
    adWatchState?: AdWatchState | null;
    error?: string;
  }>;
  claimAdWatchReward: (
    adId: string,
    watchSessionId: string
  ) => Promise<{
    success: boolean;
    awardedCoins?: number;
    newBalance?: number;
    adWatchState?: AdWatchState | null;
    message?: string;
    error?: string;
  }>;
  auditLogs: AuditLog[];
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  ratingIntent: { tier: LeaderboardTier; filterToMyDistrict?: boolean; ts: number } | null;
  openRatingTier: (tier: LeaderboardTier, options?: { filterToMyDistrict?: boolean }) => void;
  clearRatingIntent: () => void;
  isTelegramMiniApp: boolean;
  triggerHaptic: (style?: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') => void;
  referrals: ReferralRecord[];
  claimReferral: (codeOrUid: string) => Promise<{ success: boolean; message: string }>;
  broadcasts: TelegramBroadcast[];
  sendTelegramNotification: (chatId: string | number, message: string, type?: string, actionUrl?: string) => Promise<boolean>;
  sendBroadcastAnnouncement: (
    title: string,
    message: string,
    targetAudience: 'all' | 'students' | 'ambassadors' | 'region',
    targetRegion?: string
  ) => Promise<boolean>;
  partners: EcoPartner[];
  sponsorshipProjects: SponsorshipProject[];
  sponsorshipProposals: SponsorshipProposal[];
  submitSponsorshipProposal: (data: Omit<SponsorshipProposal, 'id' | 'status' | 'submittedAt'>) => Promise<boolean>;
  updateProposalStatus: (id: string, status: 'approved' | 'rejected', notes?: string) => Promise<boolean>;
  createSponsorshipProject: (data: Omit<SponsorshipProject, 'id' | 'raisedAmountUZS'>) => Promise<boolean>;
  ecoAds: EcoAd[];
  adWatchState: AdWatchState | null;
  userAdState: UserAdState | null;
  checkSmartShopAd: (options?: { forceRecheck?: boolean }) => Promise<{
    shouldShow: boolean;
    ad: EcoAd | null;
    userAdState?: UserAdState | null;
  }>;
  verifyAdSubscription: (adId: string) => Promise<{
    success: boolean;
    subscribed: boolean;
    requiresAuth?: boolean;
    error?: string;
    userAdState?: UserAdState | null;
  }>;
  recheckAdSubscriptions: () => Promise<UserAdState | null>;
  createEcoAd: (data: Omit<EcoAd, 'id' | 'impressionsCount' | 'clicksCount'>) => Promise<boolean>;
  updateEcoAdStatus: (id: string, status: 'active' | 'paused' | 'expired') => void;
  recordAdImpression: (id: string) => void;
  recordAdClick: (id: string) => void;
  isOnboarded: boolean;
  onboardingModalOpen: boolean;
  openOnboardingModal: () => void;
  closeOnboardingModal: () => void;
  editProfileModalOpen: boolean;
  openEditProfileModal: () => void;
  closeEditProfileModal: () => void;
  completeOnboarding: (data: {
    fullName: string;
    phoneNumber: string;
    region: string;
    district: string;
    schoolName: string;
    grade: string;
    privacyAccepted: boolean;
  }) => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
  claimDailyQuizReward: (rewardCoins?: number, reason?: string) => Promise<boolean>;
  claimDailyStreakReward: () => Promise<{
    success: boolean;
    rewardCoins?: number;
    streakDays?: number;
    transactionId?: string;
    wasReset?: boolean;
    alreadyClaimed?: boolean;
    requiresAuth?: boolean;
  }>;
  monthlyWheelStatus: MonthlyWheelStatus | null;
  spinMonthlyWheel: () => Promise<{
    success: boolean;
    alreadySpun?: boolean;
    rewardCoins?: number;
    segmentIndex?: number;
    segmentId?: string;
    transactionId?: string;
    error?: string;
    monthlyWheel?: MonthlyWheelStatus;
  }>;
  serverDateKey: string;
  dailyStreakModalOpen: boolean;
  openDailyStreakModal: () => void;
  closeDailyStreakModal: () => void;
  syncBootstrap: (
    overrideUid?: string,
    overrideTelegramId?: number | string | null,
    options?: { scope?: 'critical' | 'full' }
  ) => Promise<void>;
  bootstrapReady: boolean;
  startupProgress: number;
  updateShopItemPriceAndStock: (itemId: string, newPriceCoins: number, newStock: number) => Promise<boolean>;
  updateShopItem: (itemId: string, updates: Partial<ShopItem>) => Promise<boolean>;
  createShopItem: (itemData: Omit<ShopItem, 'id'>) => Promise<boolean>;
  notification: { message: string; type: 'success' | 'info' | 'warning' } | null;
  showNotification: (message: string, type?: 'success' | 'info' | 'warning') => void;
  clearNotification: () => void;
  triggerConfetti: () => void;
  competitionScores: CompetitionScore[];
  competitionPeriods: CompetitionPeriod[];
  championshipResults: ChampionshipResult[];
  certificates: Certificate[];
  isOnline: boolean;
  isServerConnected: boolean;
  isCheckingConnection: boolean;
  checkServerHealth: () => Promise<boolean>;
  // Advanced EcoHero RBAC, Applications, Media, Tasks, Rewards, Leaderboards & Analytics
  isSuperAdmin: boolean;
  sessionToken: string | null;
  apiFetch: (input: RequestInfo | URL, init?: RequestInit & { timeoutMs?: number }) => Promise<Response>;
  registrationApplications: RegistrationApplication[];
  submitApplication: (payload: {
    fullName: string;
    telegramId?: string;
    telegramUsername?: string;
    region: string;
    district: string;
    schoolNumber: string;
    officialSchoolName: string;
    requestedRole: UserRole;
    contactInfo: string;
    verificationDetails: string;
  }) => Promise<{ success: boolean; message: string; application?: RegistrationApplication }>;
  reviewApplication: (
    applicationId: string,
    action: 'approve' | 'reject' | 'request_info',
    adminNote?: string
  ) => Promise<{ success: boolean; error?: string }>;
  manageUserRole: (payload: {
    targetUid: string;
    newRole?: UserRole;
    revokeRole?: UserRole;
    reason: string;
    schoolId?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  mediaSubmissions: MediaSubmission[];
  uploadMediaFile: (
    fileDataOrFile: File | string,
    fileName?: string
  ) => Promise<{ success: boolean; url?: string; mediaType?: 'image' | 'video'; fileHash?: string; error?: string }>;
  submitEcoMedia: (payload: {
    activityCategory: MediaCategory;
    mediaType: 'image' | 'video';
    mediaUrl: string;
    fileHash?: string;
    description: string;
  }) => Promise<{ success: boolean; error?: string; submission?: MediaSubmission }>;
  moderateEcoMedia: (
    submissionId: string,
    decision: MediaModerationStatus,
    moderatorNote?: string,
    customCoins?: number
  ) => Promise<{ success: boolean; error?: string }>;
  ecoTasks: EcoTask[];
  createEcoTask: (payload: {
    schoolId?: string;
    assigneeUid: string;
    title: string;
    instructions: string;
    relatedReportId?: string;
  }) => Promise<{ success: boolean; error?: string; task?: EcoTask }>;
  updateEcoTask: (
    taskId: string,
    payload: { status?: string; evidenceUrl?: string; completionNote?: string }
  ) => Promise<{ success: boolean; error?: string }>;
  advanceReportWorkflow: (
    reportId: string,
    action:
      | 'approve_to_captain'
      | 'reject'
      | 'request_info'
      | 'assign_ambassador'
      | 'ambassador_solution'
      | 'escalate'
      | 'final_verify',
    payload?: {
      note?: string;
      assigneeUid?: string;
      resolutionEvidenceUrl?: string;
      escalationTarget?: string;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  rewardSettings: RewardSettings;
  updateRewardSettings: (updates: Partial<RewardSettings>) => Promise<{ success: boolean; error?: string }>;
  adjustUserCoins: (targetUid: string, amount: number, reason: string) => Promise<{ success: boolean; error?: string }>;
  analytics: AnalyticsResponse | null;
  fetchAnalytics: (filters?: {
    region?: string;
    district?: string;
    schoolId?: string;
    category?: string;
  }) => Promise<AnalyticsResponse | null>;
  fetchLeaderboard: (
    tier: LeaderboardTier,
    params?: {
      period?: LeaderboardPeriod;
      scope?: 'school' | 'district';
      region?: string;
      district?: string;
      search?: string;
      page?: number;
      limit?: number;
    }
  ) => Promise<{
    success: boolean;
    forbidden?: boolean;
    error?: string;
    items: any[];
    total: number;
    page: number;
    totalPages: number;
    myRankEntry?: any;
  }>;
  homePosts: HomePost[];
  monthlyAwards: MonthlyAwardRecord[];
  appointAmbassadorHierarchical: (payload: {
    schoolId?: string;
    schoolName?: string;
    schoolNumber?: string;
    fullName: string;
    phoneNumber?: string;
    email?: string;
    telegramUsername?: string;
    telegramId?: string;
    grade?: string;
  }) => Promise<{ success: boolean; error?: string; ambassador?: Ambassador }>;
  appointSchoolCaptain: (payload: {
    fullName: string;
    phoneNumber?: string;
    email?: string;
    telegramUsername?: string;
    telegramId?: string;
    grade?: string;
    schoolId?: string;
    schoolNumber?: string;
    schoolName?: string;
    region?: string;
    district?: string;
  }) => Promise<{ success: boolean; error?: string; school?: School }>;
  appointDistrictCoordinator: (payload: {
    fullName: string;
    phoneNumber?: string;
    email?: string;
    telegramUsername?: string;
    telegramId?: string;
    district: string;
    region?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  appointRegionalCoordinator: (payload: {
    fullName: string;
    phoneNumber?: string;
    email?: string;
    telegramUsername?: string;
    telegramId?: string;
    region: string;
  }) => Promise<{ success: boolean; error?: string }>;
  fetchDistrictLeaderboardDetails: (params?: {
    region?: string;
    district?: string;
    mode?: 'monthly' | 'overall';
  }) => Promise<DistrictLeaderboardDetailsResponse | null>;
  awardMonthlyTop3: (params?: {
    region?: string;
    district?: string;
  }) => Promise<{ success: boolean; award?: MonthlyAwardRecord; details?: DistrictLeaderboardDetailsResponse; error?: string }>;
  createHomePost: (payload: {
    title: string;
    content: string;
    category: HomePostCategory;
    imageUrl?: string;
    videoUrl?: string;
    ctaText?: string;
    ctaUrl?: string;
    telegramPostId?: string;
    telegramPostUrl?: string;
    telegramPostInput?: string;
    isPinned?: boolean;
  }) => Promise<{ success: boolean; post?: HomePost; error?: string }>;
  updateHomePost: (
    id: string,
    updates: Partial<
      Pick<
        HomePost,
        | 'title'
        | 'content'
        | 'category'
        | 'imageUrl'
        | 'videoUrl'
        | 'ctaText'
        | 'ctaUrl'
        | 'telegramPostId'
        | 'telegramPostUrl'
        | 'isPinned'
        | 'status'
      >
    > & { telegramPostInput?: string }
  ) => Promise<{ success: boolean; post?: HomePost; error?: string }>;
  deleteHomePost: (id: string) => Promise<{ success: boolean; error?: string }>;
  // Real-time WebSocket Telegram-style Chat, Scoped Rosters & District User-Growth Race
  wsConnected: boolean;
  liveSyncVersion: number;
  subscribeChatEvents: (
    listener: (event: { type: string; message?: EcoChatMessage; permission?: ChatPermissionRequest }) => void
  ) => () => void;
  fetchRosterDirectory: (params?: {
    region?: string;
    district?: string;
    schoolId?: string;
  }) => Promise<RosterDirectoryResponse | null>;
  fetchDistrictUserGrowth: () => Promise<{
    success: boolean;
    forbidden?: boolean;
    error?: string;
    data?: DistrictUserGrowthResponse;
  }>;
  updateDistrictSchool: (
    schoolId: string,
    updates: {
      name?: string;
      number?: string;
      address?: string;
      status?: 'verified' | 'pending';
      ambassadorName?: string;
    }
  ) => Promise<{ success: boolean; school?: School; error?: string }>;
  updateDistrictStudent: (
    uid: string,
    updates: { schoolId?: string; grade?: string }
  ) => Promise<{ success: boolean; error?: string }>;
  updateDistrictAmbassadorStatus: (
    ambassadorId: string,
    status: 'active' | 'paused' | 'revoked',
    reason?: string
  ) => Promise<{ success: boolean; error?: string }>;
  manageDistrictCaptain: (
    uid: string,
    payload: { action: 'reassign' | 'revoke'; schoolId?: string; reason?: string }
  ) => Promise<{ success: boolean; error?: string }>;
  performDistrictReportAction: (
    reportId: string,
    action: 'verify' | 'assign_captain' | 'escalate' | 'request_info' | 'reject' | 'resolve',
    payload?: { note?: string; escalationTarget?: string; resolvedImageUrl?: string }
  ) => Promise<{ success: boolean; report?: EcoReport; error?: string }>;
  reviewDistrictMedia: (
    submissionId: string,
    decision: 'APPROVED' | 'REJECTED' | 'NEEDS_REVISION',
    moderatorNote?: string,
    customCoins?: number
  ) => Promise<{ success: boolean; error?: string }>;
  sendDistrictAnnouncement: (payload: {
    title: string;
    message: string;
    targetAudience: 'all' | 'school_admin' | 'ambassador' | 'student';
    priority?: 'normal' | 'urgent';
    schoolId?: string;
    sendTelegram?: boolean;
  }) => Promise<{ success: boolean; announcement?: DistrictAnnouncementRecord; error?: string }>;
  fetchDistrictAuditLogs: () => Promise<AuditLog[]>;
  fetchRegionalCommandSummary: (region?: string) => Promise<RegionalCommandSummaryResponse | null>;
  manageRegionalCoordinator: (
    uid: string,
    payload: {
      action: 'reassign' | 'suspend' | 'activate' | 'revoke' | 'update_contact';
      district?: string;
      reason?: string;
      phoneNumber?: string;
      telegramUsername?: string;
      badge?: string;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  dispatchRegionalReport: (
    reportId: string,
    action: 'dispatch_to_district' | 'verify' | 'resolve' | 'escalate' | 'request_info' | 'reject',
    payload?: { note?: string; targetDistrict?: string }
  ) => Promise<{ success: boolean; report?: EcoReport; error?: string }>;
  fetchRegionalAnnouncements: () => Promise<RegionalAnnouncementRecord[]>;
  sendRegionalAnnouncement: (payload: {
    title: string;
    message: string;
    targetMode: 'all_districts' | 'selected_districts';
    targetDistricts?: string[];
    targetAudience: 'all' | 'district_coordinator' | 'school_admin' | 'ambassador' | 'student';
    priority?: 'normal' | 'urgent';
    pinToHome?: boolean;
    sendTelegram?: boolean;
    region?: string;
  }) => Promise<{ success: boolean; announcement?: RegionalAnnouncementRecord; error?: string }>;
  fetchRegionalAnalytics: (params?: {
    period?: 'daily' | 'weekly' | 'monthly' | 'yearly';
    district?: string;
    region?: string;
  }) => Promise<RegionalAnalyticsPeriodResponse | null>;
  awardRegionalChampionship: (payload: {
    region?: string;
    periodType: 'monthly' | 'yearly';
    category: 'district' | 'school' | 'student';
    targetId?: string;
    targetName: string;
    district?: string;
    rank: number;
    bonusCoins: number;
    prizeTitle: string;
  }) => Promise<{ success: boolean; award?: any; error?: string }>;
  askRegionalAiAnalyst: (payload: {
    question: string;
    history?: { role: 'user' | 'assistant'; text: string }[];
    region?: string;
  }) => Promise<{ success: boolean; reply?: string; modelUsed?: string; generatedAt?: string; error?: string }>;
  fetchChatThreads: () => Promise<ChatThreadSummary[]>;
  fetchChatMessages: (channelId: string) => Promise<{ success: boolean; messages: EcoChatMessage[]; error?: string }>;
  sendChatMessage: (payload: {
    channelId: string;
    scope: ChatScope;
    messageKind?: ChatMessageKind;
    text: string;
    imageUrl?: string;
    recipientUid?: string;
    replyToId?: string;
  }) => Promise<{ success: boolean; message?: EcoChatMessage; code?: string; error?: string }>;
  fetchChatPermissions: () => Promise<{
    success: boolean;
    allowStudentMessages: boolean;
    permissions: ChatPermissionRequest[];
  }>;
  requestChatPermission: (
    targetUid: string,
    note?: string
  ) => Promise<{ success: boolean; permission?: ChatPermissionRequest; error?: string }>;
  respondChatPermission: (
    permId: string,
    action: 'approve' | 'reject' | 'block'
  ) => Promise<{ success: boolean; permission?: ChatPermissionRequest; error?: string }>;
  updateChatSettings: (
    allowStudentMessages: boolean
  ) => Promise<{ success: boolean; allowStudentMessages?: boolean; error?: string }>;
  liveMetrics: LiveMetrics;
  ecoMissions: EcoMission[];
  missionSubmissions: MissionSubmission[];
  missionCompletions: string[];
  botUsername: string;
  verifiedReferralsCount: number;
  dailyMissions: DailyMission[];
  dailyMissionSubmissions: DailyMissionSubmission[];
  dailyMissionCompletions: string[];
  adminIntent: { adminTab?: string; verifyDailySubId?: string; openDailyMissions?: boolean; focusMissionId?: string; ts: number } | null;
  clearAdminIntent: () => void;
  openMissionInTab: (missionId?: string) => void;
  createDailyMission: (payload: {
    title: string;
    description: string;
    rewardCoins: number;
  }) => Promise<{ success: boolean; mission?: DailyMission; notifiedCount?: number; error?: string }>;
  deleteDailyMission: (id: string) => Promise<{ success: boolean; error?: string }>;
  clearDailyMissions: () => Promise<{ success: boolean; error?: string }>;
  submitDailyMission: (
    missionId: string,
    payload: { photoUrl: string; comment?: string }
  ) => Promise<{ success: boolean; code?: string; submission?: DailyMissionSubmission; message?: string; error?: string }>;
  reviewDailyMissionSubmission: (
    subId: string,
    action: 'approve' | 'reject',
    adminNote?: string
  ) => Promise<{ success: boolean; submission?: DailyMissionSubmission; error?: string }>;
  editReport: (reportId: string, updates: Partial<EcoReport>) => Promise<{ success: boolean; error?: string }>;
  deleteReport: (reportId: string) => Promise<{ success: boolean; error?: string }>;
  schoolReportAction: (
    reportId: string,
    action:
      | 'confirm_student_resolved'
      | 'assign_ambassador'
      | 'reject'
      | 'final_approve'
      | 'final_reject'
      | 'final_request_reupload',
    payload?: { assignedAmbassadorUid?: string; note?: string }
  ) => Promise<{ success: boolean; error?: string; message?: string; report?: EcoReport }>;
  resolveReportWithAiVerification: (
    reportId: string,
    payload: {
      action?: 'start_progress' | 'submit_evidence';
      beforeImageUrl?: string;
      afterImageUrl?: string;
      afterVideoUrl?: string;
      note?: string;
    }
  ) => Promise<{ success: boolean; error?: string; message?: string; report?: EcoReport }>;
  updateEcoAd: (adId: string, updates: Partial<EcoAd>) => Promise<{ success: boolean; error?: string }>;
  deleteEcoAd: (adId: string) => Promise<{ success: boolean; error?: string }>;
  deleteShopItem: (itemId: string) => Promise<{ success: boolean; error?: string }>;
  createMission: (payload: Omit<EcoMission, 'id' | 'createdAt' | 'status'>) => Promise<{ success: boolean; mission?: EcoMission; error?: string }>;
  updateMission: (id: string, updates: Partial<EcoMission>) => Promise<{ success: boolean; error?: string }>;
  deleteMission: (id: string) => Promise<{ success: boolean; error?: string }>;
  fetchMissionAdminDetail: (
    id: string
  ) => Promise<{ success: boolean; mission?: EcoMission; error?: string }>;
  checkMissionBotAdmin: (
    missionId: string
  ) => Promise<{
    success: boolean;
    isAdmin?: boolean;
    status?: string;
    chatHandle?: string;
    botUsername?: string;
    message?: string;
    error?: string;
  }>;
  startQuizSession: (missionId: string) => Promise<ProctoredQuizStartResponse>;
  submitQuizAnswer: (
    missionId: string,
    payload: {
      sessionId: string;
      questionIndex: number;
      selectedIndex?: number | null;
      selectedOptionId?: string | null;
      timedOut?: boolean;
    }
  ) => Promise<ProctoredQuizAnswerResponse>;
  reportQuizViolation: (
    missionId: string,
    payload: { sessionId: string; reason?: string }
  ) => Promise<ProctoredQuizAnswerResponse & { cancelled?: boolean; warningCount?: number; maxViolations?: number }>;
  submitMission: (
    id: string,
    payload: {
      selectedOptionIndex?: number;
      answers?: number[];
      proofText?: string;
      mediaUrl?: string;
      mediaType?: 'image' | 'video';
    }
  ) => Promise<{
    success: boolean;
    passed?: boolean;
    scorePercent?: number;
    correctCount?: number;
    totalCount?: number;
    passingPercent?: number;
    results?: {
      questionId: string;
      question: string;
      selectedIndex: number;
      correctIndex: number;
      isCorrect: boolean;
      explanation?: string;
    }[];
    error?: string;
    message?: string;
    awardedCoins?: number;
    awardedXp?: number;
    verifiedCount?: number;
    targetReferrals?: number;
    needsDistrictReview?: boolean;
    explanation?: string;
  }>;
  parseQuizFromText: (
    rawText: string
  ) => Promise<{ success: boolean; questions?: QuizQuestionItem[]; parser?: string; error?: string }>;
  reviewMissionSubmission: (
    subId: string,
    action: 'approve' | 'reject',
    adminNote?: string
  ) => Promise<{ success: boolean; error?: string }>;
  fetchStudentRatingsCabinet: (params?: {
    schoolId?: string;
    region?: string;
    district?: string;
  }) => Promise<StudentRatingsCabinetResponse | null>;
  fetchStudentRatingsManage: (params?: {
    schoolId?: string;
    region?: string;
    district?: string;
  }) => Promise<StudentRatingsManageResponse | null>;
  updateSchoolStudentRatingConfig: (payload: {
    schoolId?: string;
    schoolName?: string;
    enabled?: boolean;
    minMembersThreshold?: number;
    monthlyPrizeTitle?: string;
    bonusCoins?: number;
  }) => Promise<{ success: boolean; school?: StudentRatingScopePayload; error?: string }>;
  updateDistrictStudentRatingConfig: (payload: {
    region?: string;
    district?: string;
    enabled?: boolean;
    minMembersThreshold?: number;
    top1Prize?: string;
    top2Prize?: string;
    top3Prize?: string;
    bonuses?: [number, number, number];
  }) => Promise<{ success: boolean; district?: StudentRatingScopePayload; error?: string }>;
  awardSchoolTop1Student: (params?: {
    schoolId?: string;
    schoolName?: string;
  }) => Promise<{ success: boolean; award?: StudentMonthlyAwardRecord; school?: StudentRatingScopePayload; error?: string }>;
  awardDistrictTop3Students: (params?: {
    region?: string;
    district?: string;
  }) => Promise<{ success: boolean; award?: StudentMonthlyAwardRecord; district?: StudentRatingScopePayload; error?: string }>;
  weeklyChallenge: WeeklyChallengeSummary | null;
  schoolTeamMission: SchoolTeamMissionSummary | null;
  championshipMeta: ChampionshipEligibility | null;
  joinWeeklyChallenge: () => Promise<{ success: boolean; error?: string }>;
  claimWeeklyChallenge: () => Promise<{ success: boolean; awardedCoins?: number; error?: string }>;
  fetchChampionshipLive: (params: {
    level: 'district' | 'regional' | 'national';
    entity: 'schools' | 'students';
    region?: string;
    district?: string;
  }) => Promise<ChampionshipLiveResponse | null>;
  fetchCaptainAwards: (params?: {
    stage?: string;
    status?: string;
    region?: string;
    district?: string;
    schoolId?: string;
  }) => Promise<{ success: boolean; awards: SchoolCaptainAwardRecord[]; error?: string }>;
  proposeCaptainAward: (payload: {
    stage?: 'school' | 'district' | 'regional' | 'national';
    schoolId: string;
    rank?: number;
    prizeTitle: string;
    bonusCoins?: number;
    bonusXp?: number;
    badgeTitle?: string;
    note?: string;
  }) => Promise<{ success: boolean; award?: SchoolCaptainAwardRecord; error?: string }>;
  reviewCaptainAward: (
    awardId: string,
    payload: { action: 'approve' | 'reject'; reviewNote?: string }
  ) => Promise<{ success: boolean; award?: SchoolCaptainAwardRecord; error?: string }>;
  notifyCaptainAward: (
    awardId: string,
    customMessage?: string
  ) => Promise<{ success: boolean; award?: SchoolCaptainAwardRecord; error?: string }>;
  siteSettings: SiteSettingsConfig;
  language: SiteLanguage;
  setLanguage: (lang: SiteLanguage) => void;
  t: (key: string) => string;
  userThemePresetId: SiteThemeId | null;
  setUserThemePresetId: (presetId: SiteThemeId | null) => void;
  resolvedThemeId: SiteThemeId;
  updateSiteSettings: (
    next: SiteSettingsConfig
  ) => Promise<{ success: boolean; settings?: SiteSettingsConfig; error?: string }>;
  resetSiteSettings: () => Promise<{ success: boolean; settings?: SiteSettingsConfig; error?: string }>;
  resolveSiteImage: (slotKey: string, fallbackUrl?: string) => string;
  refreshBootstrap: () => Promise<void>;
}

const EcoContext = createContext<EcoContextType | undefined>(undefined);

const VALID_TABS = new Set([
  'home',
  'map',
  'report',
  'ai',
  'coins',
  'coin',
  'shop',
  'rating',
  'leaderboard',
  'school',
  'referral',
  'referrals',
  'invite',
  'partners',
  'media',
  'admin',
  'rewards',
  'eco_rewards',
  'missions',
  'tasks',
  'eco_bilim',
  'bilim',
  'eco_tests',
  'championship',
  'battle',
  'school_battle',
  'impact',
  'analytics',
  'profile',
  'user',
  'quiz',
  'knowledge',
  'innovation',
  'creator',
  'recycle',
  'ambassador',
  'monitoring',
  'eco_monitoring',
  'eco-monitoring',
  'eco_intelligence',
]);

export const EcoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(() => {
    const fallbackUid = getOrCreateBrowserUid();
    const saved = localStorage.getItem('ecohero_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.fullName !== 'Jasurbek Aliyev' && parsed.uid !== 'user_student_01') {
          return {
            ...INITIAL_USER,
            ...parsed,
            uid: parsed.uid && parsed.uid !== 'new_student' ? parsed.uid : fallbackUid,
          };
        }
      } catch {
        // ignore parse failure
      }
    }
    return {
      ...INITIAL_USER,
      uid: fallbackUid,
    };
  });

  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const [studentsLeaderboard, setStudentsLeaderboard] = useState<UserProfile[]>([]);

  const [reports, setReports] = useState<EcoReport[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_reports');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [schools, setSchools] = useState<School[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_schools');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [ambassadors, setAmbassadors] = useState<Ambassador[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_ambassadors');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_audit_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_notifications');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [shopItems, setShopItems] = useState<ShopItem[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_shop_items');
      return saved ? JSON.parse(saved) : INITIAL_SHOP_ITEMS;
    } catch {
      return INITIAL_SHOP_ITEMS;
    }
  });

  const [onboardingModalOpen, setOnboardingModalOpen] = useState(false);
  const [editProfileModalOpen, setEditProfileModalOpen] = useState(false);
  const [dailyStreakModalOpen, setDailyStreakModalOpen] = useState(false);
  const [serverDateKey, setServerDateKey] = useState<string>(() => getUzbekistanDateKey());
  const [monthlyWheelStatus, setMonthlyWheelStatus] = useState<MonthlyWheelStatus | null>(null);
  const streakIdempotencyRef = useRef<{ dateKey: string; key: string } | null>(null);
  const wheelIdempotencyRef = useRef<{ monthKey: string; key: string } | null>(null);
  const [bootstrapReady, setBootstrapReady] = useState(false);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState<boolean>(() => !auth);
  const [criticalServerDone, setCriticalServerDone] = useState<boolean>(false);
  const [criticalFirestoreDone, setCriticalFirestoreDone] = useState<boolean>(false);
  const [telegramAuthReady, setTelegramAuthReady] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const tg = (window as any).Telegram?.WebApp;
    return !Boolean(tg && (tg.initData || tg.initDataUnsafe?.user));
  });

  const [transactions, setTransactions] = useState<CoinTransaction[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_txs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [referrals, setReferrals] = useState<ReferralRecord[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_referrals');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [broadcasts, setBroadcasts] = useState<TelegramBroadcast[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_broadcasts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [partners, setPartners] = useState<EcoPartner[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_partners');
      return saved ? JSON.parse(saved) : INITIAL_PARTNERS;
    } catch {
      return INITIAL_PARTNERS;
    }
  });

  const [sponsorshipProjects, setSponsorshipProjects] = useState<SponsorshipProject[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_sponsorship_projects');
      return saved ? JSON.parse(saved) : INITIAL_SPONSORSHIP_PROJECTS;
    } catch {
      return INITIAL_SPONSORSHIP_PROJECTS;
    }
  });

  const [sponsorshipProposals, setSponsorshipProposals] = useState<SponsorshipProposal[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_sponsorship_proposals');
      return saved ? JSON.parse(saved) : INITIAL_SPONSORSHIP_PROPOSALS;
    } catch {
      return INITIAL_SPONSORSHIP_PROPOSALS;
    }
  });

  const deletedCatalogIdsRef = useRef<Set<string>>((() => {
    const initial = new Set<string>(['ad_01']);
    try {
      const saved = localStorage.getItem('ecohero_deleted_catalog_ids');
      if (saved) {
        const arr = JSON.parse(saved);
        if (Array.isArray(arr)) {
          for (const id of arr) initial.add(String(id));
        }
      }
    } catch {}
    return initial;
  })());

  const recordClientDeletedCatalogId = useCallback((id: string) => {
    if (!id) return;
    deletedCatalogIdsRef.current.add(id);
    try {
      localStorage.setItem(
        'ecohero_deleted_catalog_ids',
        JSON.stringify(Array.from(deletedCatalogIdsRef.current))
      );
    } catch {}
  }, []);

  const [ecoAds, setEcoAds] = useState<EcoAd[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_eco_ads');
      const list: EcoAd[] = saved ? JSON.parse(saved) : INITIAL_ECO_ADS;
      return Array.isArray(list)
        ? list.filter(a => a && !deletedCatalogIdsRef.current.has(a.id))
        : INITIAL_ECO_ADS;
    } catch {
      return INITIAL_ECO_ADS;
    }
  });

  const [shopOrders, setShopOrders] = useState<ShopOrder[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_shop_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [competitionScores] = useState<CompetitionScore[]>([]);

  const [competitionPeriods] = useState<CompetitionPeriod[]>(INITIAL_COMPETITION_PERIODS);

  const [championshipResults] = useState<ChampionshipResult[]>([]);

  const [certificates] = useState<Certificate[]>([]);

  const [roleRequests, setRoleRequests] = useState<RoleRequest[]>([]);
  const [roleRequestModalOpen, setRoleRequestModalOpen] = useState(false);
  const [targetRequestedRole, setTargetRequestedRole] = useState<UserRole | null>(null);

  const [registrationApplications, setRegistrationApplications] = useState<RegistrationApplication[]>([]);
  const [mediaSubmissions, setMediaSubmissions] = useState<MediaSubmission[]>([]);
  const [ecoTasks, setEcoTasks] = useState<EcoTask[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_eco_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [rewardSettings, setRewardSettings] = useState<RewardSettings>(() => {
    const defaults: RewardSettings = {
      id: 'global',
      welcomeBonus: 100,
      dailyQuiz: 50,
      referralInviter: 100,
      referralInvitee: 50,
      awarenessPost: 60,
      wasteSorting: 120,
      treeCareWatering: 150,
      treePlanting: 200,
      gardenProject: 250,
      environmentalCampaign: 180,
      schoolImprovement: 220,
      problemVerified: 100,
      problemResolved: 150,
      ambassadorTaskBonus: 120,
      duplicateWindowHours: 24,
      updatedAt: '',
      updatedBy: 'system',
    };
    try {
      const saved = localStorage.getItem('ecohero_reward_settings');
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  });
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [adWatchState, setAdWatchState] = useState<AdWatchState | null>(null);
  const [userAdState, setUserAdState] = useState<UserAdState | null>(null);
  const [homePosts, setHomePosts] = useState<HomePost[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_home_posts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [monthlyAwards, setMonthlyAwards] = useState<MonthlyAwardRecord[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_monthly_awards');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [liveMetrics, setLiveMetrics] = useState<LiveMetrics>(() => {
    const empty: LiveMetrics = {
      totalSchools: 0,
      totalUsers: 0,
      botUsersCount: 0,
      totalDistricts: 0,
      totalRegions: 0,
      schoolCaptainsCount: 0,
      pendingApplicationsCount: 0,
      shopOrdersCount: 0,
      resolvedReports: 0,
      totalReports: 0,
      treesPlanted: 0,
      activeAmbassadors: 0,
    };
    try {
      const saved = localStorage.getItem('ecohero_live_metrics');
      return saved ? { ...empty, ...JSON.parse(saved) } : empty;
    } catch {
      return empty;
    }
  });
  const [ecoMissions, setEcoMissions] = useState<EcoMission[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_eco_missions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [missionSubmissions, setMissionSubmissions] = useState<MissionSubmission[]>([]);
  const [missionCompletions, setMissionCompletions] = useState<string[]>([]);
  const [botUsername, setBotUsername] = useState<string>('Ecoheros_bot');
  const [verifiedReferralsCount, setVerifiedReferralsCount] = useState<number>(0);
  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>(() => {
    try {
      const saved = localStorage.getItem('ecohero_daily_missions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [dailyMissionSubmissions, setDailyMissionSubmissions] = useState<DailyMissionSubmission[]>([]);
  const [dailyMissionCompletions, setDailyMissionCompletions] = useState<string[]>([]);
  const [weeklyChallenge, setWeeklyChallenge] = useState<WeeklyChallengeSummary | null>(null);
  const [schoolTeamMission, setSchoolTeamMission] = useState<SchoolTeamMissionSummary | null>(null);
  const [championshipMeta, setChampionshipMeta] = useState<ChampionshipEligibility | null>(null);
  const [activeSessions, setActiveSessions] = useState<ActiveSessionRecord[]>([]);
  const [linkedAccounts, setLinkedAccounts] = useState<LinkedAccountRecord[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermissionRecord[]>([]);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [profileSettingsOpen, setProfileSettingsOpen] = useState(false);
  const [profileSettingsInitialSection, setProfileSettingsInitialSection] = useState<'personal' | 'security' | 'preferences'>('personal');
  const [sessionToken, setSessionToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('ecohero_session_token');
    } catch {
      return null;
    }
  });
  const sessionTokenRef = useRef<string | null>(sessionToken);
  const refreshSessionPromiseRef = useRef<Promise<string | null> | null>(null);
  const silentRefreshTriedRef = useRef<boolean>(false);
  const lastBootstrapServerMsRef = useRef<number>(0);
  const hasServerMetricsRef = useRef<boolean>(false);
  const lastSyncedMetricsKeyRef = useRef<string>('');
  const cloudVaultCheckedUidRef = useRef<string | null>(null);
  const lastCloudVaultSigRef = useRef<string>('');
  const lastSyncedSchoolsSigRef = useRef<string>('');
  const bootstrapInFlightRef = useRef<{ scope: 'critical' | 'full'; promise: Promise<void> } | null>(null);
  const backgroundFullSyncedRef = useRef<boolean>(false);
  const schoolsRef = useRef<School[]>(schools);
  schoolsRef.current = schools;
  const studentsLeaderboardRef = useRef<UserProfile[]>(studentsLeaderboard);
  studentsLeaderboardRef.current = studentsLeaderboard;
  const authExchangeGuardRef = useRef<{
    inFlight: boolean;
    suppressUntil: number;
    lastUid: string | null;
    lastAt: number;
  }>({ inFlight: false, suppressUntil: 0, lastUid: null, lastAt: 0 });
  const [firebaseAuthUid, setFirebaseAuthUid] = useState<string | null>(null);

  const saveSessionToken = useCallback((token: string | null) => {
    sessionTokenRef.current = token;
    setSessionToken(token);
    if (token) silentRefreshTriedRef.current = false;
    try {
      if (token) localStorage.setItem('ecohero_session_token', token);
      else localStorage.removeItem('ecohero_session_token');
    } catch {}
  }, []);

  const refreshSessionToken = useCallback(async (): Promise<string | null> => {
    if (refreshSessionPromiseRef.current) {
      return refreshSessionPromiseRef.current;
    }

    const runner = (async (): Promise<string | null> => {
      try {
        if (auth?.currentUser) {
          const idToken = await auth.currentUser.getIdToken(true);
          const res = await fetch(apiUrl('/api/auth/session'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idToken,
              firebaseIdToken: idToken,
              uid: auth.currentUser.uid,
              email: auth.currentUser.email,
              fullName: auth.currentUser.displayName || undefined,
            }),
          });
          const data = await parseApiJson<any>(res);
          if (res.ok && data?.success && data?.sessionToken) {
            saveSessionToken(data.sessionToken);
            if (data.user) {
              setUser(prev => ({ ...prev, ...data.user }));
            }
            return String(data.sessionToken);
          }
        }
      } catch {
        // try Telegram WebApp fallback next
      }

      try {
        const tg = typeof window !== 'undefined' ? (window as any).Telegram?.WebApp : null;
        if (tg?.initData) {
          const res = await fetch(apiUrl('/api/telegram/auth-webapp'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              initData: tg.initData,
              unsafeUser: tg.initDataUnsafe?.user || null,
            }),
          });
          const data = await parseApiJson<any>(res);
          if (res.ok && data?.success && data?.sessionToken) {
            saveSessionToken(data.sessionToken);
            if (data.user) {
              setUser(prev => ({ ...prev, ...data.user }));
            }
            return String(data.sessionToken);
          }
        }
      } catch {
        // ignore
      }

      return null;
    })().finally(() => {
      refreshSessionPromiseRef.current = null;
    });

    refreshSessionPromiseRef.current = runner;
    return runner;
  }, [saveSessionToken]);

  const apiFetch = useCallback(
    async (input: RequestInfo | URL, init: RequestInit & { timeoutMs?: number } = {}) => {
      const { timeoutMs = 7000, ...fetchInit } = init;
      const inputStr = typeof input === 'string' ? input : String(input);
      const method = (fetchInit.method || 'GET').toUpperCase();
      const isMutation = method !== 'GET' && method !== 'HEAD';

      const buildHeaders = async (tokenOverride?: string | null) => {
        const headers = new Headers(fetchInit.headers || {});
        const tokenToUse = tokenOverride !== undefined ? tokenOverride : sessionTokenRef.current;
        if (tokenToUse) {
          headers.set('Authorization', `Bearer ${tokenToUse}`);
        }
        if (!headers.has('x-client-platform') && typeof window !== 'undefined') {
          const w = window as any;
          const isTg = Boolean(w.Telegram?.WebApp?.initData || w.Telegram?.WebApp?.initDataUnsafe?.user);
          const isStandalone = Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches || (navigator as any).standalone);
          const isAndroid = /android/i.test(navigator.userAgent || '');
          headers.set('x-client-platform', isTg ? 'telegram' : isStandalone ? 'pwa' : isAndroid ? 'android' : 'web');
        }
        if (fetchInit.body && typeof fetchInit.body === 'string' && !headers.has('Content-Type')) {
          headers.set('Content-Type', 'application/json');
        }
        if (isMutation && auth?.currentUser && !headers.has('X-Firebase-Id-Token')) {
          try {
            const fbTok = await auth.currentUser.getIdToken();
            if (fbTok) headers.set('X-Firebase-Id-Token', fbTok);
          } catch {
            // ignore token read error
          }
        }
        return { headers, tokenToUse };
      };

      const execute = async (tokenOverride?: string | null) => {
        const { headers, tokenToUse } = await buildHeaders(tokenOverride);
        const resolvedInput = typeof input === 'string' ? apiUrl(input) : input;

        if (fetchInit.signal || timeoutMs <= 0) {
          const resp = await fetch(resolvedInput, { ...fetchInit, headers });
          return { resp, tokenToUse };
        }

        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), timeoutMs);
        try {
          const resp = await fetch(resolvedInput, { ...fetchInit, headers, signal: controller.signal });
          return { resp, tokenToUse };
        } finally {
          window.clearTimeout(timer);
        }
      };

      const first = await execute();
      if (
        first.resp.status === 401 &&
        !fetchInit.signal &&
        !inputStr.includes('/api/auth/session') &&
        !inputStr.includes('/api/telegram/auth-webapp')
      ) {
        const refreshed = await refreshSessionToken();
        if (refreshed && refreshed !== first.tokenToUse) {
          const retried = await execute(refreshed);
          return retried.resp;
        }
      }
      return first.resp;
    },
    [refreshSessionToken]
  );

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const savedMode = localStorage.getItem('ecohero_color_mode');
      if (savedMode === 'light' || savedMode === 'dark') return savedMode;
    } catch {}
    return 'light';
  });
  const [language, setLanguageState] = useState<SiteLanguage>(() => {
    try {
      const savedLang = localStorage.getItem('ecohero_lang');
      if (savedLang === 'uz' || savedLang === 'ru' || savedLang === 'en') return savedLang;
    } catch {}
    return 'uz';
  });
  const [userThemePresetId, setUserThemePresetIdState] = useState<SiteThemeId | null>(() => {
    try {
      const savedPreset = localStorage.getItem('ecohero_user_theme') as SiteThemeId | null;
      if (savedPreset && NATIONAL_THEME_PRESETS[savedPreset]) return savedPreset;
    } catch {}
    return null;
  });
  const [siteSettings, setSiteSettings] = useState<SiteSettingsConfig>(() => {
    try {
      const cached = localStorage.getItem('ecohero_site_settings');
      if (cached) return mergeSiteSettings(JSON.parse(cached));
    } catch {}
    return mergeSiteSettings(DEFAULT_SITE_SETTINGS);
  });

  const setLanguage = useCallback((nextLang: SiteLanguage) => {
    setLanguageState(nextLang);
    try {
      localStorage.setItem('ecohero_lang', nextLang);
    } catch {}
  }, []);

  const setUserThemePresetId = useCallback((presetId: SiteThemeId | null) => {
    setUserThemePresetIdState(presetId);
    try {
      if (presetId) localStorage.setItem('ecohero_user_theme', presetId);
      else localStorage.removeItem('ecohero_user_theme');
    } catch {}
  }, []);

  const t = useCallback(
    (key: string) => translateKey(language, key, siteSettings.texts),
    [language, siteSettings.texts]
  );

  const resolveSiteImage = useCallback(
    (slotKey: string, fallbackUrl = '') => {
      const customVal = siteSettings.images?.[slotKey];
      if (typeof customVal === 'string' && customVal.trim().length > 0) {
        return customVal.trim();
      }
      return fallbackUrl;
    },
    [siteSettings.images]
  );

  const resolvedThemeId: SiteThemeId =
    siteSettings.theme?.allowUserThemeOverride !== false &&
    userThemePresetId &&
    NATIONAL_THEME_PRESETS[userThemePresetId]
      ? userThemePresetId
      : NATIONAL_THEME_PRESETS[siteSettings.theme?.activePresetId]
      ? siteSettings.theme.activePresetId
      : 'default';

  const getTabFromPath = () => {
    if (typeof window === 'undefined') return 'home';
    const path = window.location.pathname.replace(/^\//, '').trim().toLowerCase();
    return VALID_TABS.has(path) ? path : 'home';
  };

  const [activeTab, setActiveTabState] = useState<string>(getTabFromPath);
  const [ratingIntent, setRatingIntent] = useState<{ tier: LeaderboardTier; filterToMyDistrict?: boolean; ts: number } | null>(null);
  const [adminIntent, setAdminIntent] = useState<{
    adminTab?: string;
    verifyDailySubId?: string;
    openDailyMissions?: boolean;
    focusMissionId?: string;
    ts: number;
  } | null>(null);
  const clearAdminIntent = useCallback(() => setAdminIntent(null), []);
  const openMissionInTab = useCallback((missionId?: string) => {
    if (missionId) {
      setAdminIntent({ focusMissionId: missionId, ts: Date.now() });
    }
    setActiveTabState('missions');
    try {
      window.history.pushState(null, '', '/missions');
    } catch {}
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);
  const [isTelegramMiniApp, setIsTelegramMiniApp] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const notificationTimerRef = useRef<number | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isServerConnected, setIsServerConnected] = useState<boolean>(true);
  const [isCheckingConnection, setIsCheckingConnection] = useState<boolean>(false);

  const showNotification = useCallback((message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setNotification({ message, type });
    if (notificationTimerRef.current) {
      window.clearTimeout(notificationTimerRef.current);
    }
    notificationTimerRef.current = window.setTimeout(() => {
      setNotification(null);
    }, 5500);
  }, []);

  const clearNotification = useCallback(() => setNotification(null), []);

  const triggerHaptic = useCallback((style: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'medium') => {
    try {
      const tg = (window as any).Telegram?.WebApp;
      const canHaptic =
        tg &&
        typeof tg.isVersionAtLeast === 'function' &&
        tg.isVersionAtLeast('6.1') &&
        tg.HapticFeedback;
      if (canHaptic) {
        if (style === 'success' || style === 'warning' || style === 'error') {
          tg.HapticFeedback.notificationOccurred(style);
        } else {
          tg.HapticFeedback.impactOccurred(style);
        }
      }
    } catch {
      // ignore in normal web browser
    }
  }, []);

  const triggerConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#059669', '#34d399', '#f59e0b', '#3b82f6'],
      });
    } catch {
      // ignore
    }
  }, []);

  const checkServerHealth = useCallback(async (): Promise<boolean> => {
    setIsCheckingConnection(true);
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 4500);
      const res = await fetch(apiUrl('/api/health'), { signal: controller.signal });
      window.clearTimeout(timeoutId);
      if (!res.ok || isHtmlContentType(res)) {
        setIsServerConnected(false);
        setIsCheckingConnection(false);
        return false;
      }
      const data = await parseApiJson<{ status?: string }>(res);
      const isOk = data?.status === 'ok';
      setIsServerConnected(isOk);
      setIsCheckingConnection(false);
      return isOk;
    } catch {
      setIsServerConnected(false);
      setIsCheckingConnection(false);
      return false;
    }
  }, []);

  const syncBootstrap = useCallback(
    async (
      overrideUid?: string,
      overrideTelegramId?: number | string | null,
      options?: { scope?: 'critical' | 'full' }
    ) => {
      const scope: 'critical' | 'full' = options?.scope || 'full';

      // Coalesce concurrent startup fetches (avoid redundant API + Firestore calls)
      if (
        bootstrapInFlightRef.current &&
        (bootstrapInFlightRef.current.scope === 'full' || bootstrapInFlightRef.current.scope === scope)
      ) {
        return bootstrapInFlightRef.current.promise;
      }

      const runner = (async () => {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          setCriticalServerDone(true);
          setCriticalFirestoreDone(true);
          setBootstrapReady(true);
          return;
        }

        try {
          const current = userRef.current;
          const targetUid = overrideUid ?? current.uid;
          const targetTgId = overrideTelegramId ?? current.telegramId;
          const params = new URLSearchParams();
          if (targetUid) params.set('uid', targetUid);
          if (targetTgId) params.set('telegramId', String(targetTgId));
          if (scope === 'critical') params.set('scope', 'critical');

          const serverPromise = apiFetch(`/api/bootstrap?${params.toString()}`, {
            timeoutMs: scope === 'critical' ? 3500 : 7000,
          }).finally(() => {
            if (scope === 'critical') setCriticalServerDone(true);
          });

          const firestorePromise = (
            scope === 'critical'
              ? fetchCriticalCatalogFromFirestore()
              : fetchCatalogFromFirestore({ force: true })
          )
            .catch(() => null)
            .finally(() => {
              if (scope === 'critical') setCriticalFirestoreDone(true);
            });

          const [res, fsSnapshot] = await Promise.all([serverPromise, firestorePromise]);
          if (!res.ok) return;
          const data = await res.json();
          if (!data.success) return;

          const isCriticalPayload = data.scope === 'critical';
          const callerRole = data.user?.role;
          const callerIsSuperAdmin =
            callerRole === 'super_admin' ||
            (Array.isArray(data.user?.approvedRoles) && data.user.approvedRoles.includes('super_admin'));
          const callerCanManageMissions = Boolean(
            data.user &&
              (callerIsSuperAdmin ||
                ['moderator', 'school_admin'].includes(callerRole) ||
                (Array.isArray(data.user?.approvedRoles) &&
                  data.user.approvedRoles.some((r: string) => ['moderator', 'school_admin'].includes(r))))
          );

          if (Array.isArray(data.deletedCatalogIds)) {
            for (const delId of data.deletedCatalogIds) {
              if (delId) deletedCatalogIdsRef.current.add(String(delId));
            }
            try {
              localStorage.setItem(
                'ecohero_deleted_catalog_ids',
                JSON.stringify(Array.from(deletedCatalogIdsRef.current))
              );
            } catch {}
          }

          const effectiveDeletedIds = deletedCatalogIdsRef.current;

          if (!isCriticalPayload && fsSnapshot && callerIsSuperAdmin) {
            for (const fsAd of fsSnapshot.ecoAds || []) {
              if (fsAd?.id && effectiveDeletedIds.has(fsAd.id)) {
                deleteCatalogRecordFromFirestore('eco_ads', fsAd.id).catch(() => {});
              }
            }
            for (const fsPost of fsSnapshot.homePosts || []) {
              if (fsPost?.id && effectiveDeletedIds.has(fsPost.id)) {
                deleteCatalogRecordFromFirestore('home_posts', fsPost.id).catch(() => {});
              }
            }
            for (const fsMission of fsSnapshot.missions || []) {
              if (fsMission?.id && effectiveDeletedIds.has(fsMission.id)) {
                deleteCatalogRecordFromFirestore('eco_missions', fsMission.id).catch(() => {});
              }
            }
            for (const fsShop of fsSnapshot.shopItems || []) {
              if (fsShop?.id && effectiveDeletedIds.has(fsShop.id)) {
                deleteCatalogRecordFromFirestore('shopItems', fsShop.id).catch(() => {});
              }
            }
          }

          setIsServerConnected(true);
          if (Array.isArray(data.schools)) {
            setSchools(data.schools);
          } else if (Array.isArray(data.topSchools) && schoolsRef.current.length === 0) {
            setSchools(data.topSchools);
          }
          if (Array.isArray(data.reports)) setReports(data.reports);
          if (Array.isArray(data.ambassadors)) setAmbassadors(data.ambassadors);

          if (Array.isArray(data.shopItems)) {
            const mergedShop = fsSnapshot
              ? mergeServerAndFirestoreCatalog(
                  data.shopItems,
                  fsSnapshot.shopItems,
                  fsSnapshot.tombstones,
                  'shopItems',
                  effectiveDeletedIds
                )
              : data.shopItems.filter((i: any) => !effectiveDeletedIds.has(String(i?.id || '')));
            setShopItems(mergedShop);
          }

          if (Array.isArray(data.shopOrders)) setShopOrders(data.shopOrders);
          if (Array.isArray(data.transactions)) setTransactions(data.transactions);
          if (Array.isArray(data.roleRequests)) setRoleRequests(data.roleRequests);
          if (Array.isArray(data.registrationApplications)) setRegistrationApplications(data.registrationApplications);
          if (Array.isArray(data.mediaSubmissions)) setMediaSubmissions(data.mediaSubmissions);
          if (Array.isArray(data.ecoTasks)) setEcoTasks(data.ecoTasks);

          if (data.rewardSettings || fsSnapshot?.rewardSettings) {
            const serverSettings = data.rewardSettings || {};
            const fsSettings = fsSnapshot?.rewardSettings || null;
            const serverTs = Date.parse(String(serverSettings.updatedAt || '')) || 0;
            const fsTs = Date.parse(String(fsSettings?.updatedAt || '')) || 0;
            const chosen = fsSettings && fsTs > serverTs ? { ...serverSettings, ...fsSettings } : serverSettings;
            setRewardSettings(prev => ({ ...prev, ...chosen }));
          }

          if (data.siteSettings) {
            const mergedSite = mergeSiteSettings(data.siteSettings);
            setSiteSettings(mergedSite);
            try {
              localStorage.setItem('ecohero_site_settings', JSON.stringify(mergedSite));
            } catch {}
          }

          if (Array.isArray(data.partners)) setPartners(data.partners);
          if (Array.isArray(data.sponsorshipProjects)) setSponsorshipProjects(data.sponsorshipProjects);
          if (Array.isArray(data.sponsorshipProposals)) setSponsorshipProposals(data.sponsorshipProposals);

          if (Array.isArray(data.ecoAds)) {
            const mergedAds = fsSnapshot
              ? mergeServerAndFirestoreCatalog(
                  data.ecoAds,
                  fsSnapshot.ecoAds,
                  fsSnapshot.tombstones,
                  'eco_ads',
                  effectiveDeletedIds
                ).filter((a) => a.status === 'active' || callerIsSuperAdmin)
              : data.ecoAds.filter((a: any) => !effectiveDeletedIds.has(String(a?.id || '')));
            setEcoAds(mergedAds);
          }
          if ('adWatchState' in data) {
            setAdWatchState(data.adWatchState || null);
          }
          if ('userAdState' in data) {
            setUserAdState(data.userAdState || null);
          }

          if (Array.isArray(data.referrals)) setReferrals(data.referrals);
          if (Array.isArray(data.broadcasts)) setBroadcasts(data.broadcasts);
          if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
          if (Array.isArray(data.notifications)) setNotifications(data.notifications);
          if (Array.isArray(data.studentsLeaderboard)) {
            setStudentsLeaderboard(data.studentsLeaderboard);
          } else if (Array.isArray(data.topStudents) && studentsLeaderboardRef.current.length === 0) {
            setStudentsLeaderboard(data.topStudents);
          }

          if (Array.isArray(data.homePosts)) {
            const mergedPosts = fsSnapshot
              ? mergeServerAndFirestoreCatalog(
                  data.homePosts,
                  fsSnapshot.homePosts,
                  fsSnapshot.tombstones,
                  'home_posts',
                  effectiveDeletedIds
                ).filter((p) => p.status === 'active' || callerIsSuperAdmin || callerRole === 'moderator')
              : data.homePosts.filter((p: any) => !effectiveDeletedIds.has(String(p?.id || '')));
            setHomePosts(mergedPosts);
          }

          if (Array.isArray(data.monthlyAwards)) setMonthlyAwards(data.monthlyAwards);
          if (data.serverNow) {
            const parsedNow = Date.parse(String(data.serverNow));
            if (Number.isFinite(parsedNow)) lastBootstrapServerMsRef.current = parsedNow;
          }
          if (data.serverDateKey && /^\d{4}-\d{2}-\d{2}$/.test(String(data.serverDateKey))) {
            setServerDateKey(String(data.serverDateKey));
          }
          if (data.monthlyWheel) {
            setMonthlyWheelStatus(data.monthlyWheel);
          }
          if (data.liveMetrics) {
            hasServerMetricsRef.current = true;
            setLiveMetrics(data.liveMetrics);
            try {
              localStorage.setItem('ecohero_live_metrics', JSON.stringify(data.liveMetrics));
            } catch {}
          }
          if (Array.isArray(data.ecoMissions)) {
            const mergedMissions = fsSnapshot
              ? mergeServerAndFirestoreCatalog(
                  data.ecoMissions,
                  fsSnapshot.missions,
                  fsSnapshot.tombstones,
                  'eco_missions',
                  effectiveDeletedIds
                ).filter((m) => m.status === 'active' || callerCanManageMissions)
              : data.ecoMissions.filter((m: any) => !effectiveDeletedIds.has(String(m?.id || '')));
            setEcoMissions(mergedMissions);
            scheduleIdlePersist('ecohero_eco_missions', mergedMissions);
          }
          if (Array.isArray(data.missionSubmissions)) setMissionSubmissions(data.missionSubmissions);
          if (Array.isArray(data.missionCompletions)) setMissionCompletions(data.missionCompletions);
          if (typeof data.botUsername === 'string' && data.botUsername.trim()) {
            setBotUsername(data.botUsername.trim().replace(/^@/, ''));
          }
          if (typeof data.verifiedReferralsCount === 'number') {
            setVerifiedReferralsCount(data.verifiedReferralsCount);
          }
          if (Array.isArray(data.dailyMissions)) {
            setDailyMissions(data.dailyMissions);
            scheduleIdlePersist('ecohero_daily_missions', data.dailyMissions);
          }
          if (Array.isArray(data.dailyMissionSubmissions)) setDailyMissionSubmissions(data.dailyMissionSubmissions);
          if (Array.isArray(data.dailyMissionCompletions)) setDailyMissionCompletions(data.dailyMissionCompletions);
          if (data.weeklyChallenge) setWeeklyChallenge(data.weeklyChallenge);
          if (data.schoolTeamMission) setSchoolTeamMission(data.schoolTeamMission);
          if (data.championshipMeta) setChampionshipMeta(data.championshipMeta);

          if (data.sessionToken) {
            saveSessionToken(data.sessionToken);
          }
          if (Array.isArray(data.activeSessions)) {
            setActiveSessions(data.activeSessions);
          }
          if (Array.isArray(data.linkedAccounts)) {
            setLinkedAccounts(data.linkedAccounts);
          }
          if (Array.isArray(data.rolePermissions)) {
            setRolePermissions(data.rolePermissions);
          }

          if (data.user) {
            const hasCompleteProfile = Boolean(
              data.user.isOnboarded ||
                (data.user.fullName &&
                  data.user.phoneNumber &&
                  data.user.schoolName &&
                  data.user.schoolName !== 'Maktab kiritilmagan')
            );
            const mergedUser = {
              ...userRef.current,
              ...data.user,
              isOnboarded: Boolean(data.user.isOnboarded || hasCompleteProfile),
            };
            setUser(mergedUser);
            try {
              localStorage.setItem('ecohero_user', JSON.stringify(mergedUser));
            } catch {}
            if (mergedUser.uid) {
              localStorage.setItem('ecohero_session_uid', mergedUser.uid);
            }
            if (mergedUser.isOnboarded) {
              localStorage.setItem('ecohero_onboarded', 'true');
              setOnboardingModalOpen(false);
            }
            if (data.user.welcomeBonusClaimed) {
              localStorage.setItem('ecohero_welcome_bonus_claimed', 'true');
            }
            if (!isCriticalPayload) {
              syncUnifiedAccountToFirestore({
                user: mergedUser,
                activeSessions: Array.isArray(data.activeSessions) ? data.activeSessions : undefined,
                linkedAccounts: Array.isArray(data.linkedAccounts) ? data.linkedAccounts : undefined,
              }).catch(() => {});
            }
          } else {
            const tg = typeof window !== 'undefined' ? (window as any).Telegram?.WebApp : null;
            const canSilentRefresh = Boolean(auth?.currentUser || tg?.initData);
            if (canSilentRefresh && !silentRefreshTriedRef.current) {
              silentRefreshTriedRef.current = true;
              refreshSessionToken().then((newTok) => {
                if (newTok) {
                  syncBootstrap(undefined, undefined, { scope });
                }
              });
            } else if (!canSilentRefresh && !sessionTokenRef.current && userRef.current.role !== 'student') {
              setUser(prev => ({
                ...prev,
                role: 'student',
                activeRole: 'student',
                approvedRoles: ['student'],
                isVerified: false,
              }));
            }
          }
        } catch (err) {
          console.warn('[EcoContext] Bootstrap sync skipped:', err);
        } finally {
          setCriticalServerDone(true);
          setCriticalFirestoreDone(true);
        }
      })().finally(() => {
        if (bootstrapInFlightRef.current?.promise === runner) {
          bootstrapInFlightRef.current = null;
        }
      });

      bootstrapInFlightRef.current = { scope, promise: runner };
      return runner;
    },
    [apiFetch, saveSessionToken, refreshSessionToken]
  );

  const flushOfflineQueue = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    try {
      const pending = await getPendingReports();
      if (!pending || pending.length === 0) return;
      let synced = 0;
      for (const item of pending) {
        try {
          const res = await apiFetch('/api/reports/submit', {
            method: 'POST',
            body: JSON.stringify({
              clientReportId: item.id,
              title: item.title,
              description: item.description,
              category: item.category,
              severity: item.severity,
              region: item.region,
              district: item.district,
              address: item.address,
              lat: item.lat,
              lng: item.lng,
              imageUrl: item.imageUrl,
              imageBase64: item.imageBase64,
              authorSchool: item.authorSchool,
            }),
          });
          if (res.ok && !isHtmlContentType(res)) {
            await removePendingReport(item.id);
            synced++;
          }
        } catch {
          // keep in queue until next online event
        }
      }
      if (synced > 0) {
        clearMapDataCache();
        await syncBootstrap();
        setLiveSyncVersion((v) => v + 1);
        showNotification(`${synced} ta oflayn hisobot serverga sinxronlandi!`, 'success');
      }
    } catch {
      // ignore IndexedDB errors
    }
  }, [apiFetch, syncBootstrap, showNotification]);

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      const targetPath = tab === 'home' ? '/' : `/${tab}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
  };

  const openRatingTier = useCallback((tier: LeaderboardTier, options?: { filterToMyDistrict?: boolean }) => {
    setRatingIntent({
      tier,
      filterToMyDistrict: Boolean(options?.filterToMyDistrict),
      ts: Date.now(),
    });
    setActiveTab('rating');
  }, []);

  const clearRatingIntent = useCallback(() => {
    setRatingIntent(null);
  }, []);

  useEffect(() => {
    const handlePopState = () => setActiveTabState(getTabFromPath());
    const handleOnline = () => {
      setIsOnline(true);
      checkServerHealth();
      flushOfflineQueue();
    };
    const handleOffline = () => {
      setIsOnline(false);
      setIsServerConnected(false);
    };

    const lastFocusSyncRef = { current: 0 };
    const handleVisibilityOrFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (now - lastFocusSyncRef.current < 3000) return;
      lastFocusSyncRef.current = now;
      syncBootstrap();
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    // Phase 1 (Critical): Load fast initial payload first without blocking on full archives
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsServerConnected(false);
      setCriticalServerDone(true);
      setCriticalFirestoreDone(true);
      setFirebaseAuthReady(true);
      setTelegramAuthReady(true);
      setBootstrapReady(true);
    } else {
      syncBootstrap(undefined, undefined, { scope: 'critical' });
      // Defer health check & offline queue flush slightly so critical UI renders first
      window.setTimeout(() => {
        checkServerHealth();
        flushOfflineQueue();
      }, 250);
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [checkServerHealth, syncBootstrap, flushOfflineQueue]);

  // Phase 2 (Background): Load full catalog, schools directory, shop, and history after Home is interactive
  useEffect(() => {
    if (!bootstrapReady || backgroundFullSyncedRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    backgroundFullSyncedRef.current = true;

    const triggerFull = () => {
      syncBootstrap(undefined, undefined, { scope: 'full' });
    };

    const ric = (window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    }).requestIdleCallback;
    if (typeof ric === 'function') {
      const id = ric(triggerFull, { timeout: 900 });
      return () => (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id);
    }
    const timer = globalThis.setTimeout(triggerFull, 350);
    return () => globalThis.clearTimeout(timer);
  }, [bootstrapReady, syncBootstrap]);

  // Persist slices locally via idle scheduling so JSON.stringify never stalls startup frames
  useEffect(() => {
    scheduleIdlePersist('ecohero_partners', partners);
  }, [partners]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_sponsorship_projects', sponsorshipProjects);
  }, [sponsorshipProjects]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_sponsorship_proposals', sponsorshipProposals);
  }, [sponsorshipProposals]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_eco_ads', ecoAds);
  }, [ecoAds]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_shop_orders', shopOrders);
  }, [shopOrders]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_shop_items', shopItems);
  }, [shopItems]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_user', user);
  }, [user]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_reports', reports);
  }, [reports]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_schools', schools);
  }, [schools]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_ambassadors', ambassadors);
  }, [ambassadors]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_audit_logs', auditLogs);
  }, [auditLogs]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_notifications', notifications);
  }, [notifications]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_txs', transactions);
  }, [transactions]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_referrals', referrals);
  }, [referrals]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_broadcasts', broadcasts);
  }, [broadcasts]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_eco_tasks', ecoTasks);
  }, [ecoTasks]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_reward_settings', rewardSettings);
  }, [rewardSettings]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_home_posts', homePosts);
  }, [homePosts]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_monthly_awards', monthlyAwards);
  }, [monthlyAwards]);
  useEffect(() => {
    scheduleIdlePersist('ecohero_eco_missions', ecoMissions);
  }, [ecoMissions]);

  // Prompt registration automatically for unauthenticated non-Telegram web visitors AFTER initial sync finishes
  useEffect(() => {
    if (!bootstrapReady || !telegramAuthReady) return;
    const tg = (window as any).Telegram?.WebApp;
    const isTg = Boolean(tg?.initData || tg?.initDataUnsafe?.user);
    if (isTg) return;

    const isAlreadyOnboarded = localStorage.getItem('ecohero_onboarded') === 'true';
    const hasSavedComplete = Boolean(
      user.isOnboarded ||
        user.isVerified ||
        (user.fullName && user.phoneNumber && user.schoolName && user.schoolName !== 'Maktab kiritilmagan')
    );
    if (!isAlreadyOnboarded && !hasSavedComplete) {
      const timer = window.setTimeout(() => {
        setOnboardingModalOpen(true);
      }, 900);
      return () => window.clearTimeout(timer);
    }
  }, [bootstrapReady, telegramAuthReady, user.isOnboarded, user.isVerified, user.fullName, user.phoneNumber, user.schoolName]);

  // Complete startup as soon as parallel auth checks and critical data checks settle
  useEffect(() => {
    if (bootstrapReady) return;
    if (firebaseAuthReady && telegramAuthReady && criticalServerDone && criticalFirestoreDone) {
      setBootstrapReady(true);
    }
  }, [bootstrapReady, firebaseAuthReady, telegramAuthReady, criticalServerDone, criticalFirestoreDone]);

  // Ensure splash never stalls forever if network is offline or ultra-slow
  useEffect(() => {
    if (bootstrapReady) return;
    const authGuardTimer = window.setTimeout(() => {
      setFirebaseAuthReady(true);
      setTelegramAuthReady(true);
    }, 900);
    const hasWarmCache = Boolean(localStorage.getItem('ecohero_user') && localStorage.getItem('ecohero_home_posts'));
    const fallbackTimer = window.setTimeout(() => {
      setFirebaseAuthReady(true);
      setTelegramAuthReady(true);
      setCriticalServerDone(true);
      setCriticalFirestoreDone(true);
      setBootstrapReady(true);
    }, hasWarmCache ? 1300 : 2100);
    return () => {
      window.clearTimeout(authGuardTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [bootstrapReady]);

  const openDailyStreakModal = useCallback(() => {
    setDailyStreakModalOpen(true);
  }, []);

  const closeDailyStreakModal = useCallback(() => {
    setDailyStreakModalOpen(false);
    try {
      const current = userRef.current;
      const state = computeUserStreakState(
        {
          lastStreakClaimDate: current.lastStreakClaimDate,
          storedStreakDays: current.streakDays ?? current.activityStats?.streakDays ?? 0,
        },
        serverDateKey
      );
      const dismissKey = `ecohero_daily_modal_dismissed_${current.uid || 'guest'}_${state.todayKey}`;
      sessionStorage.setItem(dismissKey, '1');
    } catch {
      // ignore storage errors
    }
  }, [serverDateKey]);

  // Automatically open Daily Login Gift modal on first visit each day (Asia/Tashkent)
  useEffect(() => {
    if (!bootstrapReady || !telegramAuthReady) return;
    if (activeTab !== 'home') return;
    if (onboardingModalOpen || editProfileModalOpen || authModalOpen || roleRequestModalOpen) return;

    const state = computeUserStreakState(
      {
        lastStreakClaimDate: user.lastStreakClaimDate,
        storedStreakDays: user.streakDays ?? user.activityStats?.streakDays ?? 0,
      },
      serverDateKey
    );

    if (state.claimedToday) return;

    try {
      const dismissKey = `ecohero_daily_modal_dismissed_${user.uid || 'guest'}_${state.todayKey}`;
      if (sessionStorage.getItem(dismissKey) === '1') return;
    } catch {
      // ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setDailyStreakModalOpen(true);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [
    bootstrapReady,
    telegramAuthReady,
    activeTab,
    onboardingModalOpen,
    editProfileModalOpen,
    authModalOpen,
    roleRequestModalOpen,
    user.uid,
    user.lastStreakClaimDate,
    user.streakDays,
    user.activityStats?.streakDays,
    serverDateKey,
  ]);

  // Sync color mode + national theme palette + brand title/favicon
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ecohero_color_mode', theme);
    } catch {}
    applySiteThemeToDocument(siteSettings, theme, userThemePresetId);
  }, [theme, siteSettings, userThemePresetId]);

  // Live Firestore & server sync for site_settings/global
  useEffect(() => {
    let active = true;
    fetchSiteSettingsFromFirestore()
      .then((fsCfg) => {
        if (!active || !fsCfg) return;
        setSiteSettings((prev) => {
          const prevTs = Date.parse(String(prev.updatedAt || '')) || 0;
          const nextTs = Date.parse(String(fsCfg.updatedAt || '')) || 0;
          if (nextTs > prevTs) {
            try {
              localStorage.setItem('ecohero_site_settings', JSON.stringify(fsCfg));
            } catch {}
            return fsCfg;
          }
          return prev;
        });
      })
      .catch(() => {});

    const unsub = subscribeSiteSettingsFromFirestore((fsCfg) => {
      if (!active) return;
      setSiteSettings((prev) => {
        const prevTs = Date.parse(String(prev.updatedAt || '')) || 0;
        const nextTs = Date.parse(String(fsCfg.updatedAt || '')) || 0;
        if (nextTs >= prevTs) {
          try {
            localStorage.setItem('ecohero_site_settings', JSON.stringify(fsCfg));
          } catch {}
          return fsCfg;
        }
        return prev;
      });
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Test Firestore connection safely (guarded when anonymous)
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Exchange Firebase Auth session for verified server HMAC sessionToken
  useEffect(() => {
    if (!auth) {
      setFirebaseAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseAuthReady(true);
      setFirebaseAuthUid(fbUser ? fbUser.uid : null);
      if (!fbUser) return;
      const guard = authExchangeGuardRef.current;
      const now = Date.now();
      if (guard.inFlight || now < guard.suppressUntil) return;
      if (guard.lastUid === fbUser.uid && now - guard.lastAt < 5000) return;
      guard.lastUid = fbUser.uid;
      guard.lastAt = now;
      try {
        const idToken = await fbUser.getIdToken();
        const sessionController = new AbortController();
        const sessionTimer = window.setTimeout(() => sessionController.abort(), 5000);
        const res = await fetch(apiUrl('/api/auth/session'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: sessionController.signal,
          body: JSON.stringify({
            idToken,
            firebaseIdToken: idToken,
            uid: fbUser.uid,
            email: fbUser.email,
            fullName: fbUser.displayName || undefined,
          }),
        }).finally(() => window.clearTimeout(sessionTimer));
        const data = await parseApiJson<any>(res);
        if (res.ok && data.success && data.sessionToken) {
          saveSessionToken(data.sessionToken);
          if (data.user) {
            setUser(prev => ({ ...prev, ...data.user }));
            await syncBootstrap(data.user.uid, data.user.telegramId, { scope: 'critical' });
          }
        }
      } catch {
        // non-blocking
      }
    });
    return () => unsub();
  }, [saveSessionToken, syncBootstrap]);

  // Real-time Google Cloud Firestore onSnapshot listener for live_metrics/global (zero-drop guarded)
  useEffect(() => {
    if (!firebaseAuthUid) return;
    const unsubscribe = subscribeLiveMetricsFromFirestore((remoteMetrics) => {
      const remoteTs = remoteMetrics.updatedAt ? Date.parse(remoteMetrics.updatedAt) : 0;
      const hasNonZeroRemote =
        Number(remoteMetrics.totalUsers || 0) > 0 ||
        Number(remoteMetrics.totalSchools || 0) > 0 ||
        Number(remoteMetrics.botUsersCount || 0) > 0;
      if (!hasNonZeroRemote) return;
      if (!hasServerMetricsRef.current || (Number.isFinite(remoteTs) && remoteTs > lastBootstrapServerMsRef.current + 2000)) {
        const { updatedAt: _u, ...cleanMetrics } = remoteMetrics as any;
        setLiveMetrics((prev) => ({
          ...prev,
          ...cleanMetrics,
          totalSchools: Math.max(Number(prev.totalSchools || 0), Number(cleanMetrics.totalSchools || 0)),
          totalUsers: Math.max(Number(prev.totalUsers || 0), Number(cleanMetrics.totalUsers || 0)),
          botUsersCount: Math.max(Number(prev.botUsersCount || 0), Number(cleanMetrics.botUsersCount || 0)),
        }));
      }
    });
    return () => unsubscribe();
  }, [firebaseAuthUid]);

  // Bidirectional Super Admin Cloud Vault & liveMetrics Firestore mirror
  useEffect(() => {
    if (!firebaseAuthUid || !auth?.currentUser || !isServerConnected) return;
    const isSuper =
      user.role === 'super_admin' ||
      (Array.isArray(user.approvedRoles) && user.approvedRoles.includes('super_admin'));
    if (!isSuper) return;

    let cancelled = false;
    const syncTimer = window.setTimeout(async () => {
      try {
        // 1. On first attach for this UID, check if Cloud Vault has richer data than server (e.g. after container reset)
        if (cloudVaultCheckedUidRef.current !== firebaseAuthUid) {
          cloudVaultCheckedUidRef.current = firebaseAuthUid;
          const remoteVault = await loadUltraBackupFromFirestore().catch(() => null);
          if (!cancelled && remoteVault) {
            const remoteUsers = Number(remoteVault.totalUsers || 0);
            const remoteSchools = Number(remoteVault.totalSchools || 0);
            const remoteBots = Number(remoteVault.botUsersCount || 0);
            const localUsers = Number(liveMetrics.totalUsers || 0);
            const localSchools = Number(liveMetrics.totalSchools || 0);
            const localBots = Number(liveMetrics.botUsersCount || 0);

            if (remoteUsers > localUsers || remoteSchools > localSchools || remoteBots > localBots) {
              const restoreRes = await apiFetch('/api/admin/cloud-backup/restore', {
                method: 'POST',
                body: JSON.stringify({ snapshot: remoteVault }),
              });
              if (restoreRes.ok) {
                await syncBootstrap();
                return;
              }
            }
          }
        }

        if (cancelled) return;

        // 2. Mirror liveMetrics to public live_metrics/global
        const signature = JSON.stringify({
          s: liveMetrics.totalSchools,
          u: liveMetrics.totalUsers,
          b: liveMetrics.botUsersCount,
          r: liveMetrics.resolvedReports,
          t: liveMetrics.treesPlanted,
          a: liveMetrics.activeAmbassadors,
        });
        if (signature !== lastSyncedMetricsKeyRef.current) {
          lastSyncedMetricsKeyRef.current = signature;
          syncLiveMetricsToFirestore(liveMetrics).catch(() => {});
        }

        // 3. Sync canonical schools list to public Firestore collection
        if (schools.length > 0) {
          const schoolsSig = schools
            .slice(0, 200)
            .map((s) => `${s.id}:${s.totalCoins || 0}:${s.registeredStudentsCount ?? s.studentsCount ?? 0}`)
            .join('|');
          if (schoolsSig !== lastSyncedSchoolsSigRef.current) {
            lastSyncedSchoolsSigRef.current = schoolsSig;
            syncSchoolsToFirestore(schools).catch(() => {});
          }
        }

        // 4. Export compact server snapshot and back it up to ultra_backups/primary_v1
        const vaultSig = `${liveMetrics.totalUsers}:${liveMetrics.totalSchools}:${liveMetrics.botUsersCount}:${liveMetrics.totalReports}:${liveMetrics.treesPlanted}`;
        if (vaultSig !== lastCloudVaultSigRef.current && (liveMetrics.totalUsers > 0 || liveMetrics.totalSchools > 0 || liveMetrics.botUsersCount > 0)) {
          const exportRes = await apiFetch('/api/admin/cloud-backup/export');
          if (exportRes.ok) {
            const exportData = await exportRes.json().catch(() => null);
            if (!cancelled && exportData?.success && exportData?.snapshot) {
              const ok = await saveUltraBackupToFirestore(exportData.snapshot);
              if (ok) lastCloudVaultSigRef.current = vaultSig;
            }
          }
        }
      } catch {
        // non-blocking cloud sync
      }
    }, 1200);

    return () => {
      cancelled = true;
      window.clearTimeout(syncTimer);
    };
  }, [firebaseAuthUid, isServerConnected, user.role, user.approvedRoles, liveMetrics, schools, apiFetch, syncBootstrap]);

  // Telegram WebApp detection & auto-authentication
  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (tg && (tg.initData || tg.initDataUnsafe?.user)) {
      setIsTelegramMiniApp(true);
      try {
        tg.ready();
        tg.expand();
        const canColors = typeof tg.isVersionAtLeast === 'function' && tg.isVersionAtLeast('6.1');
        if (canColors && typeof tg.setHeaderColor === 'function') tg.setHeaderColor('#0E1411');
        if (canColors && typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor('#0E1411');
        if (tg.colorScheme === 'light') setTheme('light');
      } catch {
        // ignore WebApp styling issues
      }

      const authController = new AbortController();
      const authTimeout = window.setTimeout(() => authController.abort(), 4000);
      fetch(apiUrl('/api/telegram/auth-webapp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: authController.signal,
        body: JSON.stringify({
          initData: tg.initData || '',
          unsafeUser: tg.initDataUnsafe?.user || null,
        }),
      })
        .finally(() => window.clearTimeout(authTimeout))
        .then(res => parseApiJson<any>(res))
        .then(data => {
          if (data.success && data.user) {
            if (data.sessionToken) saveSessionToken(data.sessionToken);
            const hasCompleteTgUser = Boolean(
              data.user.isOnboarded ||
                (data.user.fullName &&
                  data.user.phoneNumber &&
                  data.user.schoolName &&
                  data.user.schoolName !== 'Maktab kiritilmagan')
            );
            const normalizedTgUser = {
              ...userRef.current,
              ...data.user,
              isOnboarded: Boolean(data.user.isOnboarded || hasCompleteTgUser),
            };
            setUser(normalizedTgUser);
            try {
              localStorage.setItem('ecohero_user', JSON.stringify(normalizedTgUser));
            } catch {}
            if (normalizedTgUser.uid) {
              localStorage.setItem('ecohero_session_uid', normalizedTgUser.uid);
            }
            if (normalizedTgUser.isOnboarded) {
              localStorage.setItem('ecohero_onboarded', 'true');
              setOnboardingModalOpen(false);
              showNotification(`Xush kelibsiz, ${normalizedTgUser.fullName || 'Eko-Qahramon'}!`, 'success');
            } else {
              localStorage.removeItem('ecohero_onboarded');
              setOnboardingModalOpen(true);
            }
            syncBootstrap(normalizedTgUser.uid, normalizedTgUser.telegramId, { scope: 'critical' });
            triggerHaptic('success');
          }
        })
        .catch(err => {
          console.error('Telegram WebApp auth error:', err);
        })
        .finally(() => {
          setTelegramAuthReady(true);
        });
    } else {
      setTelegramAuthReady(true);
    }
  }, [syncBootstrap, showNotification, triggerHaptic, saveSessionToken]);

  // URL query parameter routing & referral linking
  const claimReferral = useCallback(
    async (codeOrUid: string): Promise<{ success: boolean; message: string }> => {
      try {
        const clean = codeOrUid.trim();
        const isCodeFormat = clean.toUpperCase().startsWith('ECO') && clean.length <= 12;
        const res = await apiFetch('/api/referrals/claim', {
          method: 'POST',
          body: JSON.stringify({
            referrerUid: isCodeFormat ? undefined : clean,
            referralCode: isCodeFormat ? clean.toUpperCase() : undefined,
            newUserId: userRef.current.uid,
            newUserName: userRef.current.fullName,
            referredSchool: userRef.current.schoolName,
          }),
        });
        const data = await res.json();
        if (data.success) {
          const rewardAmt = data.reward ?? rewardSettings.referralInvitee;
          showNotification(`Taklif bonusi faollashtirildi! +${rewardAmt} EcoCoin qo'shildi.`, 'success');
          triggerConfetti();
          triggerHaptic('success');
          setUser(prev => ({
            ...prev,
            ecoCoins: (prev.ecoCoins || 0) + rewardAmt,
            referredBy: clean,
          }));
          if (data.record) {
            setReferrals(prev => [data.record, ...prev]);
          }
          await syncBootstrap();
          return { success: true, message: 'Referal muvaffaqiyatli qabul qilindi' };
        }
        return { success: false, message: data.error || 'Taklif havolasi aktivlashtirilmadi' };
      } catch (err: any) {
        return { success: false, message: err.message };
      }
    },
    [apiFetch, rewardSettings.referralInvitee, showNotification, triggerConfetti, triggerHaptic, syncBootstrap]
  );

  const loginWithTelegramCode = useCallback(
    async (codeOrToken: string) => {
      const cleanInput = String(codeOrToken || '').trim();
      if (!cleanInput) {
        throw new Error('Telegram kirish kodini kiriting');
      }
      const isHexToken = cleanInput.length >= 20;
      const res = await fetch(apiUrl('/api/auth/telegram-magic-login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isHexToken ? { token: cleanInput } : { code: cleanInput.toUpperCase() }),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success || !data?.user) {
        throw new Error(data?.error || "Kirish kodi noto'g'ri yoki muddati tugagan");
      }
      if (data.sessionToken) saveSessionToken(data.sessionToken);
      setUser(prev => ({ ...prev, ...data.user }));
      if (data.user.uid) localStorage.setItem('ecohero_session_uid', data.user.uid);
      if (data.user.isOnboarded) {
        localStorage.setItem('ecohero_onboarded', 'true');
        setOnboardingModalOpen(false);
      }
      if (data.user.welcomeBonusClaimed) {
        localStorage.setItem('ecohero_welcome_bonus_claimed', 'true');
      }
      await syncBootstrap(data.user.uid, data.user.telegramId);
      triggerHaptic('success');
      showNotification(`Yagona xotira ulandi! Xush kelibsiz, ${data.user.fullName || 'Eko-Qahramon'}!`, 'success');
    },
    [saveSessionToken, syncBootstrap, triggerHaptic, showNotification]
  );

  const createTelegramLinkToken = useCallback(async () => {
    try {
      const res = await apiFetch('/api/auth/telegram-link-token', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) {
        return {
          success: false,
          error: data?.error || "Bog'lash kodini yaratib bo'lmadi. Avval tizimga kiring.",
        };
      }
      return {
        success: true,
        code: data.code,
        deepLink: data.deepLink,
        botUsername: data.botUsername,
        expiresAt: data.expiresAt,
      };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Tarmoq xatoligi' };
    }
  }, [apiFetch]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tgLoginToken = params.get('tg_login');
    if (tgLoginToken) {
      params.delete('tg_login');
      const nextSearch = params.toString();
      const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash || ''}`;
      window.history.replaceState(null, '', cleanUrl);
      loginWithTelegramCode(tgLoginToken).catch((err) => {
        showNotification(err?.message || "Telegram havolasi muddati tugagan", 'warning');
      });
    }
    const tab = params.get('tab');
    if (tab && VALID_TABS.has(tab.toLowerCase())) {
      setActiveTab(tab.toLowerCase());
    }
    const adminTabParam = params.get('adminTab');
    const verifyDailyParam = params.get('verifyDaily');
    const openDailyParam = params.get('openDailyMissions');
    if (adminTabParam || verifyDailyParam || openDailyParam === '1') {
      setAdminIntent({
        adminTab: adminTabParam || undefined,
        verifyDailySubId: verifyDailyParam || undefined,
        openDailyMissions: openDailyParam === '1',
        ts: Date.now(),
      });
      if (!tab) {
        setActiveTab('admin');
      }
    }
    const refCode = params.get('ref');
    if (refCode && refCode !== userRef.current.uid && refCode !== userRef.current.referralCode) {
      claimReferral(refCode);
    }
  }, [claimReferral, loginWithTelegramCode, showNotification]);

  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));

  const isSuperAdminUser =
    user.role === 'super_admin' ||
    (Array.isArray(user.approvedRoles) && user.approvedRoles.includes('super_admin'));

  const openRoleRequestModal = (role: UserRole) => {
    setTargetRequestedRole(role);
    setRoleRequestModalOpen(true);
  };

  const closeRoleRequestModal = () => {
    setRoleRequestModalOpen(false);
    setTargetRequestedRole(null);
  };

  const submitRoleRequest = async (requestedRole: UserRole, reason: string): Promise<{ success: boolean; message: string }> => {
    try {
      const roleNames: Record<UserRole, string> = {
        student: "O'quvchi",
        ambassador: 'Eko-Elchi',
        school_admin: 'Maktab Admini / Sardori',
        district_coordinator: 'Tuman Koordinator',
        regional_coordinator: 'Viloyat Koordinator',
        moderator: 'Mintaqaviy Moderator',
        super_admin: 'Super Admin',
        sponsor: 'Homiy va Hamkor',
      };

      const requestedRoleName = roleNames[requestedRole] || requestedRole;
      const messageTemplate = `${requestedRoleName} bo'lmoqchiman shunga ruxsat berishingizni so'rayman. Sabab: ${reason}`;

      const res = await apiFetch('/api/roles/request', {
        method: 'POST',
        body: JSON.stringify({
          userName: user.fullName,
          userPhone: user.phoneNumber,
          userSchool: user.schoolName,
          requestedRole,
          requestedRoleName,
          reason: messageTemplate,
          telegramUsername: user.telegramUsername,
        }),
      });

      const data = await res.json();
      if (data.success && data.request) {
        setRoleRequests(prev => [data.request, ...prev]);
        showNotification(`So'rovingiz @jasurdost ma'muriyatiga yuborildi! Telegram orqali xabar berildi.`, 'success');
        triggerHaptic('success');
        return { success: true, message: "So'rov yuborildi" };
      }
      return { success: false, message: data.error || 'Xatolik yuz berdi' };
    } catch (err: any) {
      console.error('submitRoleRequest error:', err);
      return { success: false, message: err.message };
    }
  };

  const approveRoleRequest = async (requestId: string): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/roles/approve', {
        method: 'POST',
        body: JSON.stringify({ requestId }),
      });
      const data = await res.json();
      if (data.success) {
        setRoleRequests(prev =>
          prev.map(r => (r.id === requestId ? { ...r, status: 'approved', reviewedAt: new Date().toISOString() } : r))
        );
        await syncBootstrap();
        showNotification("Rol so'rovi muvaffaqiyatli tasdiqlandi!", 'success');
        triggerConfetti();
        return true;
      }
    } catch (e) {
      console.error('approveRoleRequest error:', e);
    }
    return false;
  };

  const rejectRoleRequest = async (requestId: string, notes?: string): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/roles/reject', {
        method: 'POST',
        body: JSON.stringify({ requestId, adminNotes: notes }),
      });
      const data = await res.json();
      if (data.success) {
        setRoleRequests(prev =>
          prev.map(r => (r.id === requestId ? { ...r, status: 'rejected', adminNotes: notes } : r))
        );
        await syncBootstrap();
        showNotification("Rol so'rovi rad etildi", 'info');
        return true;
      }
    } catch (e) {
      console.error('rejectRoleRequest error:', e);
    }
    return false;
  };

  const switchRole = async (newRole: UserRole) => {
    const isApproved =
      isSuperAdminUser ||
      newRole === 'student' ||
      (user.approvedRoles && user.approvedRoles.includes(newRole));

    if (!isApproved) {
      setTargetRequestedRole(newRole);
      setRoleRequestModalOpen(true);
      showNotification(`Ushbu lavozimga o'tish uchun Super Admin ruxsati zarur!`, 'warning');
      return;
    }

    const roleUzMap: Record<UserRole, string> = {
      super_admin: 'Super Admin',
      regional_coordinator: 'Viloyat Admin',
      district_coordinator: 'Tuman Ekolog',
      school_admin: 'Maktab Rahbari',
      ambassador: 'Eco Elchi',
      student: 'O‘quvchi',
      moderator: 'Moderator',
      sponsor: 'Homiy',
    };

    try {
      const res = await apiFetch('/api/user/switch-role', {
        method: 'POST',
        body: JSON.stringify({ activeRole: newRole }),
      });
      const data = await parseApiJson<any>(res);
      if (res.ok && data?.success && data?.user) {
        if (data.sessionToken) saveSessionToken(data.sessionToken);
        setUser(prev => {
          const updated = { ...prev, ...data.user };
          try {
            localStorage.setItem('ecohero_user', JSON.stringify(updated));
          } catch {}
          syncUnifiedAccountToFirestore({ user: updated }).catch(() => {});
          return updated;
        });
        showNotification(`Faol rol: ${roleUzMap[newRole] || newRole}`, 'success');
        await syncBootstrap(data.user.uid, data.user.telegramId);
        return;
      }
      if (!res.ok) {
        showNotification(data?.error || "Rolni almashtirish rad etildi", 'warning');
        return;
      }
    } catch {
      // ignore if offline
    }
    setUser(prev => ({ ...prev, role: newRole, activeRole: newRole }));
  };

  const loginUser = async (email: string, pass: string) => {
    let fbUid: string | null = null;
    authExchangeGuardRef.current.inFlight = true;
    try {
      if (email.includes('@')) {
        try {
          const fbUser = await loginWithEmail(email, pass);
          fbUid = fbUser?.uid || null;
          if (fbUid) {
            authExchangeGuardRef.current.lastUid = fbUid;
            authExchangeGuardRef.current.lastAt = Date.now();
          }
        } catch {
          // ignore if Firebase Auth account uses phone/username or centralDb only
        }
      }

      const res = await apiFetch('/api/auth/login-user', {
        method: 'POST',
        body: JSON.stringify({ identifier: email.trim(), email: email.trim(), password: pass }),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success || !data?.user) {
        throw new Error(data?.error || "Login yoki parol noto'g'ri");
      }

      if (data.sessionToken) saveSessionToken(data.sessionToken);
      if (Array.isArray(data.activeSessions)) setActiveSessions(data.activeSessions);
      setUser(prev => ({
        ...prev,
        ...data.user,
        ...(fbUid ? { uid: data.user.uid || fbUid } : {}),
      }));
      if (data.user.uid) localStorage.setItem('ecohero_session_uid', data.user.uid);
      if (data.user.isOnboarded) localStorage.setItem('ecohero_onboarded', 'true');
      if (data.user.welcomeBonusClaimed) localStorage.setItem('ecohero_welcome_bonus_claimed', 'true');

      await syncBootstrap(data.user.uid, data.user.telegramId);
      triggerHaptic('success');
      showNotification(`Xush kelibsiz, ${data.user.fullName}!`, 'success');
    } finally {
      authExchangeGuardRef.current.inFlight = false;
      authExchangeGuardRef.current.suppressUntil = Date.now() + 5000;
    }
  };

  const registerUser = async (email: string, pass: string, profileData: Partial<UserProfile>) => {
    authExchangeGuardRef.current.inFlight = true;
    try {
      const res = await apiFetch('/api/auth/register-user', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password: pass,
          fullName: profileData.fullName,
          phoneNumber: profileData.phoneNumber,
          schoolName: profileData.schoolName,
          schoolNumber: profileData.schoolNumber,
          region: profileData.region,
          district: profileData.district,
          grade: profileData.grade,
        }),
      });

      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success || !data?.user) {
        const err: any = new Error(data?.error || "Ro'yxatdan o'tishda xatolik yuz berdi");
        if (data?.code) err.code = data.code;
        if (Array.isArray(data?.availableMethods)) err.availableMethods = data.availableMethods;
        throw err;
      }

      if (!data.signedIntoExisting) {
        try {
          const fbProfile = await registerWithEmail(email, pass, profileData);
          if (fbProfile?.uid) {
            authExchangeGuardRef.current.lastUid = fbProfile.uid;
            authExchangeGuardRef.current.lastAt = Date.now();
          }
        } catch {
          // non-blocking Firebase Auth mirror
        }
      }

      if (data.sessionToken) saveSessionToken(data.sessionToken);
      if (Array.isArray(data.activeSessions)) setActiveSessions(data.activeSessions);
      setUser(data.user);
      localStorage.setItem('ecohero_session_uid', data.user.uid);
      localStorage.setItem('ecohero_onboarded', 'true');
      localStorage.setItem('ecohero_welcome_bonus_claimed', 'true');
      if (data.school) {
        setSchools(prev => {
          const exists = prev.some(s => s.id === data.school.id);
          return exists ? prev.map(s => (s.id === data.school.id ? data.school : s)) : [...prev, data.school];
        });
      }

      await syncBootstrap(data.user.uid, data.user.telegramId);
      triggerConfetti();
      triggerHaptic('success');
      showNotification(
        data.signedIntoExisting
          ? `Yagona hisobingizga muvaffaqiyatli kirdingiz, ${data.user.fullName}!`
          : `Ro'yxatdan muvaffaqiyatli o'tdingiz! +${rewardSettings.welcomeBonus} EcoCoin qo'shildi.`,
        'success'
      );
    } finally {
      authExchangeGuardRef.current.inFlight = false;
      authExchangeGuardRef.current.suppressUntil = Date.now() + 5000;
    }
  };

  const loginWithGoogle = async () => {
    authExchangeGuardRef.current.inFlight = true;
    try {
      const fbUser = await signInWithGoogle();
      authExchangeGuardRef.current.lastUid = fbUser.uid;
      authExchangeGuardRef.current.lastAt = Date.now();
      const idToken = await fbUser.getIdToken();
      const res = await apiFetch('/api/auth/session', {
        method: 'POST',
        body: JSON.stringify({
          idToken,
          firebaseIdToken: idToken,
          uid: fbUser.uid,
          email: fbUser.email,
          fullName: fbUser.displayName || undefined,
        }),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success || !data?.user) {
        throw new Error(data?.error || "Google orqali sessiya ochib bo'lmadi");
      }
      if (data.sessionToken) saveSessionToken(data.sessionToken);
      if (Array.isArray(data.activeSessions)) setActiveSessions(data.activeSessions);
      setUser(prev => ({ ...prev, ...data.user }));
      if (data.user.uid) localStorage.setItem('ecohero_session_uid', data.user.uid);
      if (data.user.isOnboarded) localStorage.setItem('ecohero_onboarded', 'true');
      if (data.user.welcomeBonusClaimed) localStorage.setItem('ecohero_welcome_bonus_claimed', 'true');
      await syncBootstrap(data.user.uid, data.user.telegramId);
      triggerHaptic('success');
      showNotification(`Xush kelibsiz, ${data.user.fullName || fbUser.displayName || 'Eko-Qahramon'}!`, 'success');
    } finally {
      authExchangeGuardRef.current.inFlight = false;
      authExchangeGuardRef.current.suppressUntil = Date.now() + 5000;
    }
  };

  const fetchActiveSessions = useCallback(async (): Promise<ActiveSessionRecord[]> => {
    try {
      const res = await apiFetch('/api/user/sessions');
      const data = await parseApiJson<any>(res);
      if (res.ok && data?.success && Array.isArray(data.activeSessions)) {
        setActiveSessions(data.activeSessions);
        return data.activeSessions as ActiveSessionRecord[];
      }
    } catch {
      // ignore
    }
    return [];
  }, [apiFetch]);

  const revokeSession = useCallback(
    async (sessionId: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const res = await apiFetch(`/api/user/sessions/${encodeURIComponent(sessionId)}`, {
          method: 'DELETE',
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Seansni yopib bo‘lmadi', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        if (Array.isArray(data.activeSessions)) {
          setActiveSessions(data.activeSessions);
        }
        showNotification(data?.message || 'Seans yopildi', 'success');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification]
  );

  const linkGoogleAccount = async () => {
    const { fbUser, idToken } = await linkWithGooglePopup();
    const res = await apiFetch('/api/auth/link-provider', {
      method: 'POST',
      body: JSON.stringify({
        provider: 'google',
        firebaseIdToken: idToken,
        idToken,
      }),
    });
    const data = await parseApiJson<any>(res);
    if (!res.ok || !data?.success || !data?.user) {
      throw new Error(data?.error || 'Google hisobini ulashda xatolik');
    }
    if (data.sessionToken) saveSessionToken(data.sessionToken);
    if (Array.isArray(data.linkedAccounts)) setLinkedAccounts(data.linkedAccounts);
    setUser(prev => ({ ...prev, ...data.user }));
    await syncBootstrap(data.user.uid, data.user.telegramId);
    showNotification(
      `Google hisobi (${fbUser.email || data.user.email}) yagona akkauntga ulandi!`,
      'success'
    );
  };

  const linkTelegramMiniApp = async () => {
    const tg = typeof window !== 'undefined' ? (window as any).Telegram?.WebApp : null;
    if (!tg?.initData) {
      throw new Error("Tasdiqlangan Telegram Mini App ma'lumotlari topilmadi");
    }
    const res = await apiFetch('/api/auth/link-provider', {
      method: 'POST',
      body: JSON.stringify({
        provider: 'telegram',
        initData: tg.initData,
      }),
    });
    const data = await parseApiJson<any>(res);
    if (!res.ok || !data?.success || !data?.user) {
      throw new Error(data?.error || 'Telegram hisobini birlashtirishda xatolik');
    }
    if (data.sessionToken) saveSessionToken(data.sessionToken);
    if (Array.isArray(data.linkedAccounts)) setLinkedAccounts(data.linkedAccounts);
    setUser(prev => ({ ...prev, ...data.user }));
    await syncBootstrap(data.user.uid, data.user.telegramId);
    showNotification('Telegram hisobi yagona akkauntga muvaffaqiyatli ulandi!', 'success');
  };

  const requestPhoneOtp = async (phoneNumber: string) => {
    const res = await apiFetch('/api/auth/phone-request-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber }),
    });
    const data = await parseApiJson<any>(res);
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || 'Tasdiqlash kodi yuborilmadi');
    }
    return data;
  };

  const verifyPhoneOtp = async (phoneNumber: string, code: string) => {
    const res = await apiFetch('/api/auth/phone-verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, code }),
    });
    const data = await parseApiJson<any>(res);
    if (!res.ok || !data?.success || !data?.user) {
      throw new Error(data?.error || "Kod noto'g'ri yoki muddati tugagan");
    }
    if (data.sessionToken) saveSessionToken(data.sessionToken);
    if (Array.isArray(data.activeSessions)) setActiveSessions(data.activeSessions);
    if (Array.isArray(data.linkedAccounts)) setLinkedAccounts(data.linkedAccounts);
    setUser(prev => ({ ...prev, ...data.user }));
    if (data.user.uid) localStorage.setItem('ecohero_session_uid', data.user.uid);
    if (data.user.isOnboarded) localStorage.setItem('ecohero_onboarded', 'true');
    await syncBootstrap(data.user.uid, data.user.telegramId);
    triggerHaptic('success');
    showNotification(`Telefon raqamingiz bilan yagona hisobga ulandi!`, 'success');
  };

  const logoutUser = async () => {
    await logOutFirebase();
    saveSessionToken(null);
    const freshUid = generateWebUid();
    localStorage.removeItem('ecohero_user');
    localStorage.removeItem('ecohero_onboarded');
    localStorage.removeItem('ecohero_welcome_bonus_claimed');
    localStorage.setItem('ecohero_session_uid', freshUid);
    const resetUser: UserProfile = {
      ...INITIAL_USER,
      uid: freshUid,
    };
    setUser(resetUser);
    setActiveSessions([]);
    setLinkedAccounts([]);
    setShopOrders([]);
    await syncBootstrap(freshUid, null);
    showNotification('Tizimdan chiqdingiz', 'info');
  };

  const openOnboardingModal = () => setOnboardingModalOpen(true);
  const closeOnboardingModal = () => setOnboardingModalOpen(false);
  const openEditProfileModal = () => {
    setProfileSettingsInitialSection('personal');
    setProfileSettingsOpen(true);
  };
  const closeEditProfileModal = () => setEditProfileModalOpen(false);
  const openRoleSwitcher = () => setRoleSwitcherOpen(true);
  const closeRoleSwitcher = () => setRoleSwitcherOpen(false);
  const openProfileSettings = (section: 'personal' | 'security' | 'preferences' = 'personal') => {
    setProfileSettingsInitialSection(section);
    setProfileSettingsOpen(true);
  };
  const closeProfileSettings = () => setProfileSettingsOpen(false);

  const completeOnboarding = async (data: {
    fullName: string;
    phoneNumber: string;
    region: string;
    district: string;
    schoolName: string;
    grade: string;
    privacyAccepted: boolean;
  }) => {
    const hadBonusBefore = Boolean(user.welcomeBonusClaimed || localStorage.getItem('ecohero_welcome_bonus_claimed') === 'true');

    try {
      const res = await apiFetch('/api/user/onboarding', {
        method: 'POST',
        body: JSON.stringify({
          fullName: data.fullName,
          phoneNumber: data.phoneNumber,
          region: data.region,
          district: data.district,
          schoolName: data.schoolName,
          grade: data.grade,
        }),
      });

      const result = await parseApiJson<any>(res);
      if (res.status === 401) {
        setAuthModalOpen(true);
        throw new Error(result?.error || "Ro'yxatdan o'tishni yakunlash uchun avval hisobingizga kiring.");
      }
      if (!res.ok || !result.success || !result.profile) {
        throw new Error(result.error || "Ma'lumotlarni saqlashda xatolik yuz berdi");
      }

      if (result.sessionToken) saveSessionToken(result.sessionToken);
      const savedProfile: UserProfile = {
        ...user,
        ...result.profile,
        privacyConsentAccepted: data.privacyAccepted,
      };
      setUser(savedProfile);
      if (savedProfile.uid) {
        localStorage.setItem('ecohero_session_uid', savedProfile.uid);
      }
      localStorage.setItem('ecohero_user', JSON.stringify(savedProfile));
      localStorage.setItem('ecohero_onboarded', 'true');
      localStorage.setItem('ecohero_welcome_bonus_claimed', 'true');
      setOnboardingModalOpen(false);

      if (result.school) {
        setSchools(prev => {
          const exists = prev.some(s => s.id === result.school.id);
          return exists ? prev.map(s => (s.id === result.school.id ? result.school : s)) : [...prev, result.school];
        });
      }

      await syncBootstrap(savedProfile.uid, savedProfile.telegramId);

      if (!hadBonusBefore) {
        triggerConfetti();
        triggerHaptic('success');
        showNotification(`Tabriklaymiz! Ro'yxatdan o'tdingiz va +${rewardSettings.welcomeBonus} EcoCoin hamda maktabingiz reytingga qo'shildi!`, 'success');
      } else {
        showNotification("Ma'lumotlaringiz yagona bazada yangilandi!", 'success');
      }
    } catch (e: any) {
      console.warn('Backend onboarding error:', e);
      throw e;
    }
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    const res = await apiFetch('/api/user/profile', {
      method: 'POST',
      body: JSON.stringify({ ...data }),
    });
    const result = await parseApiJson<any>(res);
    if (!res.ok || !result?.success || !result?.profile) {
      const errMsg = result?.error || "Ma'lumotlarni saqlashda xatolik yuz berdi";
      showNotification(errMsg, 'warning');
      throw new Error(errMsg);
    }
    setUser(prev => {
      const updated = { ...prev, ...result.profile };
      localStorage.setItem('ecohero_user', JSON.stringify(updated));
      syncUnifiedAccountToFirestore({ user: updated }).catch(() => {});
      return updated;
    });
    if (Array.isArray(result.linkedAccounts)) {
      setLinkedAccounts(result.linkedAccounts);
    }
    await syncBootstrap(result.profile.uid, result.profile.telegramId);
    showNotification("Ma'lumotlar saqlandi", 'success');
  };

  const claimDailyQuizReward = async (
    _rewardCoins?: number,
    reason: string = 'Kunlik Eko-Viktorina bonusi'
  ): Promise<boolean> => {
    const dynamicReward = rewardSettings.dailyQuiz;
    try {
      const res = await apiFetch('/api/quiz/claim', {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (data.alreadyClaimed) {
        showNotification(data.message || 'Bugungi viktorina mukofoti allaqachon olingan', 'info');
        return false;
      }
      if (data.success) {
        const earned = data.rewardCoins ?? dynamicReward;
        setUser(prev => ({
          ...prev,
          ecoCoins: data.ecoCoins ?? (prev.ecoCoins || 0) + earned,
          totalCoinsEarned: (prev.totalCoinsEarned || 0) + earned,
        }));
        await syncBootstrap();
        triggerConfetti();
        triggerHaptic('success');
        showNotification(`Ajoyib! +${earned} EcoCoin balansingizga qo'shildi!`, 'success');
        return true;
      }
    } catch (e) {
      console.warn('Quiz claim error:', e);
    }
    return false;
  };

  const claimDailyStreakReward = async (): Promise<{
    success: boolean;
    rewardCoins?: number;
    streakDays?: number;
    transactionId?: string;
    wasReset?: boolean;
    alreadyClaimed?: boolean;
    requiresAuth?: boolean;
  }> => {
    try {
      let activeTok = sessionTokenRef.current;
      if (!activeTok) {
        activeTok = await refreshSessionToken();
      }
      if (!activeTok) {
        setAuthModalOpen(true);
        showNotification("Kunlik bonusni olish uchun avval hisobingizga kiring", 'info');
        return { success: false, requiresAuth: true };
      }

      if (!streakIdempotencyRef.current || streakIdempotencyRef.current.dateKey !== serverDateKey) {
        const randPart =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        streakIdempotencyRef.current = { dateKey: serverDateKey, key: `idem_streak_${randPart}` };
      }

      const res = await apiFetch('/api/streak/claim', {
        method: 'POST',
        headers: {
          'x-idempotency-key': streakIdempotencyRef.current.key,
        },
        body: JSON.stringify({
          idempotencyKey: streakIdempotencyRef.current.key,
        }),
      });
      const data = await parseApiJson<any>(res);

      if (data?.monthlyWheel) {
        setMonthlyWheelStatus(data.monthlyWheel);
      }

      if (data?.alreadyClaimed) {
        streakIdempotencyRef.current = null;
        if (data.user) {
          setUser(prev => {
            const updated = { ...prev, ...data.user };
            localStorage.setItem('ecohero_user', JSON.stringify(updated));
            return updated;
          });
        }
        showNotification(data.message || 'Bugungi kunlik streak mukofoti allaqachon olingan', 'info');
        return {
          success: false,
          alreadyClaimed: true,
          streakDays: data.streakDays,
          transactionId: data.transactionId,
        };
      }

      if (res.ok && data?.success) {
        streakIdempotencyRef.current = null;
        const earned = Number(data.rewardCoins || 50);
        const nextDays = Number(data.streakDays || 1);
        setUser(prev => {
          const updated: UserProfile = {
            ...prev,
            ...(data.user || {}),
            ecoCoins: Number(data.ecoCoins ?? prev.ecoCoins ?? 0),
            streakDays: nextDays,
            lastStreakClaimDate: data.lastStreakClaimDate || serverDateKey,
            activityStats: {
              ...(prev.activityStats || {
                reportsCount: 0,
                cleanupsCount: 0,
                treesPlanted: 0,
                streakDays: nextDays,
                totalCoinsEarned: 0,
              }),
              ...(data.user?.activityStats || {}),
              streakDays: nextDays,
            },
          };
          localStorage.setItem('ecohero_user', JSON.stringify(updated));
          return updated;
        });
        await syncBootstrap();
        triggerConfetti();
        triggerHaptic('success');
        if (data.wasResetDueToInactivity) {
          showNotification(
            `Tanaffusdan so'ng streak 1-kundan qayta boshlandi: +${earned.toLocaleString()} EcoCoin!`,
            'info'
          );
        } else {
          showNotification(
            `${nextDays}-kunlik Eko-Streak! +${earned.toLocaleString()} EcoCoin qo'shildi!`,
            'success'
          );
        }
        return {
          success: true,
          rewardCoins: earned,
          streakDays: nextDays,
          transactionId: data.transactionId,
          wasReset: Boolean(data.wasResetDueToInactivity),
        };
      }

      if (res.status === 401) {
        setAuthModalOpen(true);
        showNotification("Sessiya muddati tugagan. Qayta kiring.", 'warning');
        return { success: false, requiresAuth: true };
      }

      showNotification(data?.error || 'Mukofotni olishda server xatoligi yuz berdi', 'warning');
      return { success: false };
    } catch (e) {
      console.warn('Server streak claim error:', e);
      showNotification("Internet yoki server bilan aloqa uzildi. Qayta urinib ko'ring.", 'warning');
      return { success: false };
    }
  };

  const spinMonthlyWheel = async (): Promise<{
    success: boolean;
    alreadySpun?: boolean;
    rewardCoins?: number;
    segmentIndex?: number;
    segmentId?: string;
    transactionId?: string;
    error?: string;
    monthlyWheel?: MonthlyWheelStatus;
  }> => {
    try {
      let activeTok = sessionTokenRef.current;
      if (!activeTok) {
        activeTok = await refreshSessionToken();
      }
      if (!activeTok) {
        setAuthModalOpen(true);
        return { success: false, error: 'Avtorizatsiya talab qilinadi' };
      }

      const monthKey = serverDateKey.slice(0, 7);
      if (!wheelIdempotencyRef.current || wheelIdempotencyRef.current.monthKey !== monthKey) {
        const randPart =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        wheelIdempotencyRef.current = { monthKey, key: `idem_wheel_${randPart}` };
      }

      const res = await apiFetch('/api/wheel/spin', {
        method: 'POST',
        headers: {
          'x-idempotency-key': wheelIdempotencyRef.current.key,
        },
        body: JSON.stringify({
          idempotencyKey: wheelIdempotencyRef.current.key,
        }),
      });
      const data = await parseApiJson<any>(res);

      if (data?.monthlyWheel) {
        setMonthlyWheelStatus(data.monthlyWheel);
      }

      if (data?.alreadySpun) {
        wheelIdempotencyRef.current = null;
        return {
          success: false,
          alreadySpun: true,
          rewardCoins: data.rewardCoins,
          segmentIndex: data.segmentIndex,
          segmentId: data.segmentId,
          transactionId: data.transactionId,
          error: data.error,
          monthlyWheel: data.monthlyWheel,
        };
      }

      if (res.ok && data?.success) {
        wheelIdempotencyRef.current = null;
        if (data.user) {
          setUser(prev => {
            const updated = { ...prev, ...data.user };
            localStorage.setItem('ecohero_user', JSON.stringify(updated));
            return updated;
          });
        }
        return {
          success: true,
          rewardCoins: Number(data.rewardCoins || 1000),
          segmentIndex: Number(data.segmentIndex ?? 0),
          segmentId: data.segmentId,
          transactionId: data.transactionId,
          monthlyWheel: data.monthlyWheel,
        };
      }

      return {
        success: false,
        error: data?.error || 'Barabanni aylantirish imkoni bo‘lmadi',
        monthlyWheel: data?.monthlyWheel,
      };
    } catch {
      return {
        success: false,
        error: "Server bilan aloqa uzildi. Qayta urinib ko'ring.",
      };
    }
  };

  const updateShopItemPriceAndStock = async (itemId: string, newPriceCoins: number, newStock: number): Promise<boolean> => {
    return updateShopItem(itemId, { priceCoins: newPriceCoins, stock: newStock });
  };

  const updateShopItem = async (itemId: string, updates: Partial<ShopItem>): Promise<boolean> => {
    const previousItems = shopItems;
    setShopItems(prev => prev.map(item => (item.id === itemId ? { ...item, ...updates } : item)));

    try {
      const res = await apiFetch('/api/admin/shop/item-update', {
        method: 'POST',
        body: JSON.stringify({
          itemId,
          ...updates,
          newPriceCoins: updates.priceCoins,
          newStock: updates.stock,
        }),
      });
      const data = await parseApiJson<any>(res);
      if (res.ok && data?.success) {
        if (data.item) {
          setShopItems(prev => prev.map(item => (item.id === itemId ? data.item : item)));
          syncCatalogRecordToFirestore('shopItems', data.item.id, data.item).catch(() => {});
        }
        await syncBootstrap();
        showNotification("Sovg'a muvaffaqiyatli yangilandi!", 'success');
        return true;
      }
      setShopItems(previousItems);
      await syncBootstrap();
      if (res.status === 401 || res.status === 403) {
        showNotification("Sessiya tasdiqlanmagan. Super Admin hisobiga qayta kiring.", 'warning');
        if (res.status === 401) setAuthModalOpen(true);
      } else {
        showNotification(data?.error || "Sovg'ani yangilashda xatolik", 'warning');
      }
      return false;
    } catch (e: any) {
      console.error('Failed to update shop item on server:', e);
      setShopItems(previousItems);
      await syncBootstrap();
      showNotification(e?.message || "Server bilan bog'lanishda xatolik", 'warning');
      return false;
    }
  };

  const createShopItem = async (itemData: Omit<ShopItem, 'id'>): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/admin/shop/item-create', {
        method: 'POST',
        body: JSON.stringify(itemData),
      });
      const data = await parseApiJson<any>(res);
      if (res.ok && data?.success && data?.item) {
        setShopItems(prev => [data.item, ...prev]);
        syncCatalogRecordToFirestore('shopItems', data.item.id, data.item).catch(() => {});
        await syncBootstrap();
        showNotification("Yangi sovg'a Eko-Bozorga muvaffaqiyatli qo'shildi!", 'success');
        triggerConfetti();
        return true;
      }
      if (res.status === 401 || res.status === 403) {
        showNotification("Sessiya tasdiqlanmagan. Super Admin hisobiga qayta kiring.", 'warning');
        if (res.status === 401) setAuthModalOpen(true);
      } else {
        showNotification(data?.error || "Sovg'ani saqlashda xatolik yuz berdi", 'warning');
      }
      return false;
    } catch (e: any) {
      console.error('Failed to create shop item on server:', e);
      showNotification(e?.message || "Server bilan bog'lanishda xatolik", 'warning');
      return false;
    }
  };

  const addReport = (reportData: AddReportInput): EcoReport => {
    const newId = reportData.id || `rep_${Date.now()}`;
    const newReport: EcoReport = {
      title: reportData.title,
      description: reportData.description,
      category: reportData.category,
      severity: reportData.severity,
      status: reportData.status || 'pending',
      region: reportData.region,
      district: reportData.district,
      address: reportData.address,
      lat: reportData.lat,
      lng: reportData.lng,
      imageUrl: reportData.imageUrl,
      resolvedImageUrl: reportData.resolvedImageUrl,
      rewardCoins: reportData.rewardCoins ?? rewardSettings.problemVerified,
      aiAnalysis: reportData.aiAnalysis,
      id: newId,
      createdAt: reportData.createdAt || new Date().toISOString(),
      upvotes: 1,
      hasUpvoted: true,
      reporterUid: user.uid,
      reporterName: user.fullName,
      schoolId: reportData.schoolId || user.schoolId,
      schoolName: user.schoolName,
    };

    setReports(prev => [newReport, ...prev.filter(r => r.id !== newId)]);

    if (!reportData.skipLocalReward) {
      setUser(prev => ({
        ...prev,
        reportsCount: (prev.reportsCount || 0) + 1,
        activityStats: {
          ...prev.activityStats,
          reportsCount: (prev.activityStats?.reportsCount || 0) + 1,
        },
      }));
    }

    triggerConfetti();
    triggerHaptic('success');
    showNotification(`Arizangiz qabul qilindi! Moderator tasdiqlagach +${rewardSettings.problemVerified} EcoCoin beriladi.`, 'success');
    return newReport;
  };

  const updateReportStatus = async (id: string, status: ProblemStatus, _rewardCoins?: number) => {
    setReports(prev =>
      prev.map(rep =>
        rep.id === id
          ? {
              ...rep,
              status,
              resolvedAt: status === 'resolved' ? new Date().toISOString() : rep.resolvedAt,
            }
          : rep
      )
    );

    try {
      const res = await apiFetch(`/api/reports/${id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        clearMapDataCache();
        await syncBootstrap();
        if (status === 'resolved' || status === 'verified') {
          triggerConfetti();
          triggerHaptic('success');
          showNotification("Hisobot tasdiqlandi! O'quvchi va maktab balansiga EcoCoin qo'shildi.", 'success');
        } else {
          showNotification(`Arizaning holati yangilandi: ${status}`, 'info');
        }
        return;
      } else if (!res.ok) {
        showNotification(data.error || "Ruxsat yo'q", 'warning');
        return;
      }
    } catch (e) {
      console.error('updateReportStatus error:', e);
    }

    showNotification(`Arizaning holati o'zgartirildi: ${status}`, 'info');
  };

  const upvoteReport = (id: string) => {
    setReports(prev =>
      prev.map(rep => {
        if (rep.id === id) {
          const already = rep.hasUpvoted;
          return {
            ...rep,
            upvotes: already ? Math.max(0, rep.upvotes - 1) : rep.upvotes + 1,
            hasUpvoted: !already,
          };
        }
        return rep;
      })
    );

    apiFetch(`/api/reports/${id}/upvote`, {
      method: 'POST',
      body: JSON.stringify({ userId: user.uid }),
    }).catch(() => {});
  };

  const registerSchool = (
    schoolData: Omit<School, 'id' | 'totalCoins' | 'treesPlanted' | 'cleanupsCompleted' | 'ratingRank' | 'status' | 'createdAt'>
  ): School => {
    const schoolId = `school_${Date.now()}`;
    const newSchool: School = {
      ...schoolData,
      id: schoolId,
      totalCoins: 0,
      treesPlanted: 0,
      cleanupsCompleted: 0,
      ratingRank: schools.length + 1,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    setSchools(prev => [...prev, newSchool]);

    apiFetch('/api/schools/register', {
      method: 'POST',
      body: JSON.stringify(schoolData),
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.school) {
          syncBootstrap();
        }
      })
      .catch(() => {});

    triggerConfetti();
    showNotification(`"${newSchool.name}" maktabi bazaga qo'shildi!`, 'success');
    return newSchool;
  };

  const appointAmbassador = async (schoolId: string, fullName: string, email: string) => {
    const targetSchool = schools.find(s => s.id === schoolId);
    const optimisticAmb: Ambassador = {
      id: `amb_${Date.now()}`,
      schoolId,
      schoolName: targetSchool?.name || 'Maktab',
      fullName,
      email,
      phone: user.phoneNumber || '',
      status: 'active',
      appointedAt: new Date().toISOString(),
      permissions: ['manage_reports', 'host_cleanup', 'invite_students', 'redeem_vouchers'],
    };

    try {
      const res = await apiFetch('/api/ambassadors/appoint', {
        method: 'POST',
        body: JSON.stringify({
          schoolId,
          schoolName: targetSchool?.name,
          fullName,
          email,
          phone: user.phoneNumber || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotification(data.error || "Ruxsat yo'q", 'warning');
        return;
      }
      if (data.success) {
        setAmbassadors(prev => [data.ambassador || optimisticAmb, ...prev]);
        await syncBootstrap();
        showNotification(`${fullName} ${optimisticAmb.schoolName} elchisi etib tayinlandi!`, 'success');
      }
    } catch (e) {
      console.error('appointAmbassador error:', e);
    }
  };

  const verifyGiftSubscriptions = async (
    itemId: string,
    visitedTargetIds: string[]
  ): Promise<{ success: boolean; verifiedTargetIds?: string[]; error?: string }> => {
    try {
      const res = await apiFetch('/api/shop/verify-subscriptions', {
        method: 'POST',
        body: JSON.stringify({ itemId, visitedTargetIds }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        const msg = data.error || "Obunani tekshirishda xatolik";
        showNotification(msg, 'warning');
        return { success: false, error: msg };
      }
      return { success: true, verifiedTargetIds: data.verifiedTargetIds || visitedTargetIds };
    } catch (e: any) {
      const msg = e?.message || "Server bilan bog'lanishda xatolik";
      showNotification(msg, 'warning');
      return { success: false, error: msg };
    }
  };

  const redeemShopItem = async (
    item: ShopItem,
    options?: { confirmedSubscriptionIds?: string[] }
  ): Promise<{
    success: boolean;
    message: string;
    voucherCode?: string;
    voucherUrl?: string;
    itemImageUrl?: string;
    order?: ShopOrder;
  }> => {
    if ((item.stock || 0) <= 0) {
      showNotification('Ushbu mahsulot omborda qolmagan!', 'warning');
      return { success: false, message: 'Mahsulot omborda tugagan' };
    }
    if (user.ecoCoins < item.priceCoins) {
      showNotification(`Mablag' yetarli emas! Sizga yana ${item.priceCoins - user.ecoCoins} EcoCoin kerak.`, 'warning');
      return { success: false, message: 'Tangalar yetarli emas' };
    }

    try {
      const res = await apiFetch('/api/shop/order', {
        method: 'POST',
        body: JSON.stringify({
          itemId: item.id,
          itemTitle: item.title,
          itemImageUrl: item.imageUrl,
          priceCoins: item.priceCoins,
          sponsorName: item.sponsorName,
          confirmedSubscriptionIds: options?.confirmedSubscriptionIds || [],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Buyurtma rasmiylashtirilmadi', 'warning');
        return { success: false, message: data.error || 'Buyurtma xatoligi' };
      }

      if (data.order) {
        setShopOrders(prev => [data.order, ...prev]);
      }
      setShopItems(prev =>
        prev.map(i => (i.id === item.id ? { ...i, stock: data.updatedStock ?? Math.max(0, (i.stock || 0) - 1) } : i))
      );
      setUser(prev => ({
        ...prev,
        ecoCoins: data.newBalance ?? Math.max(0, prev.ecoCoins - item.priceCoins),
      }));

      await syncBootstrap();
      triggerConfetti();
      triggerHaptic('success');
      showNotification(`Xaridingiz muvaffaqiyatli! Vaucher kodi: ${data.voucherCode}`, 'success');
      return {
        success: true,
        message: "Sovg'a qabul qilindi!",
        voucherCode: data.voucherCode,
        voucherUrl: data.voucherUrl,
        itemImageUrl: data.order?.itemImageUrl || item.imageUrl,
        order: data.order,
      };
    } catch (e) {
      console.error('redeemShopItem network fallback:', e);
      return { success: false, message: "Server bilan aloqa yo'q" };
    }
  };

  const updateShopOrderStatus = async (orderId: string, status: 'approved' | 'delivered' | 'cancelled') => {
    const previousOrders = shopOrders;
    setShopOrders(prev =>
      prev.map(o => (o.id === orderId ? { ...o, status, approvedAt: new Date().toISOString() } : o))
    );
    try {
      const res = await apiFetch(`/api/admin/shop/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) {
        setShopOrders(previousOrders);
        showNotification(data?.error || 'Buyurtma holati yangilanmadi', 'warning');
        if (res.status === 401) setAuthModalOpen(true);
        return;
      }
      await syncBootstrap();
      showNotification(`Buyurtma holati yangilandi: ${status}`, 'info');
    } catch (err: any) {
      setShopOrders(previousOrders);
      showNotification(err?.message || "Server bilan bog'lanishda xatolik", 'warning');
    }
  };

  const checkVoucherCode = async (code: string): Promise<VoucherCheckResult> => {
    const clean = code.trim().toUpperCase();
    if (!clean) return { valid: false, error: 'Promokod kiritilishi shart' };
    try {
      const res = await apiFetch(`/api/shop/voucher/check/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok || !data.valid) {
        return { valid: false, error: data.error || 'Vaucher topilmadi' };
      }
      return {
        valid: true,
        alreadyDelivered: Boolean(data.alreadyDelivered),
        order: data.order,
      };
    } catch (err: any) {
      return { valid: false, error: err?.message || 'Serverga ulanib bo‘lmadi' };
    }
  };

  const verifyAndForwardVoucher = async (
    voucherCode: string,
    payload: { note?: string; action?: 'forward' | 'deliver' } = {}
  ): Promise<{ success: boolean; order?: ShopOrder; message?: string; error?: string }> => {
    try {
      const res = await apiFetch('/api/shop/voucher/verify-forward', {
        method: 'POST',
        body: JSON.stringify({ voucherCode, note: payload.note, action: payload.action }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Vaucher tasdiqlanmadi', 'warning');
        return { success: false, error: data.error || 'Xatolik' };
      }
      if (data.order) {
        setShopOrders(prev => {
          const exists = prev.some(o => o.id === data.order.id);
          return exists ? prev.map(o => (o.id === data.order.id ? data.order : o)) : [data.order, ...prev];
        });
      }
      await syncBootstrap();
      triggerConfetti();
      showNotification(data.message || 'Vaucher tasdiqlandi!', 'success');
      return { success: true, order: data.order, message: data.message };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Tarmoq xatoligi' };
    }
  };

  const startAdWatch = async (adId: string) => {
    try {
      const res = await apiFetch('/api/ads/watch-start', {
        method: 'POST',
        body: JSON.stringify({ adId }),
      });
      const data = await res.json();
      if (data.adWatchState) {
        setAdWatchState(data.adWatchState);
      }
      if (!res.ok || !data.success) {
        return {
          success: false,
          cooldownActive: Boolean(data.cooldownActive),
          remainingSeconds: data.remainingSeconds,
          nextAvailableAt: data.nextAvailableAt,
          adWatchState: data.adWatchState || null,
          error: data.error || 'Reklama boshlanmadi',
        };
      }
      return {
        success: true,
        watchSessionId: data.watchSessionId,
        requiredSeconds: data.requiredSeconds || 15,
        adWatchState: data.adWatchState || null,
      };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Server xatoligi' };
    }
  };

  const claimAdWatchReward = async (adId: string, watchSessionId: string) => {
    try {
      const res = await apiFetch('/api/ads/watch-reward', {
        method: 'POST',
        body: JSON.stringify({ adId, watchSessionId }),
      });
      const data = await res.json();
      if (data.adWatchState) {
        setAdWatchState(data.adWatchState);
      }
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Mukofot olinmadi', 'warning');
        return {
          success: false,
          adWatchState: data.adWatchState || null,
          error: data.error || 'Mukofot olinmadi',
        };
      }
      const awarded = Number(data.awardedCoins || 100);
      setUser(prev => ({
        ...prev,
        ecoCoins: data.newBalance ?? (prev.ecoCoins || 0) + awarded,
        totalCoinsEarned: (prev.totalCoinsEarned || 0) + awarded,
      }));
      await syncBootstrap();
      triggerConfetti();
      triggerHaptic('success');
      showNotification(data.message || `+${awarded} EcoCoin balansingizga qo'shildi!`, 'success');
      return {
        success: true,
        awardedCoins: awarded,
        newBalance: data.newBalance,
        adWatchState: data.adWatchState || null,
        message: data.message,
      };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Tarmoq xatoligi' };
    }
  };

  const checkSmartShopAd: EcoContextType['checkSmartShopAd'] = useCallback(
    async (options) => {
      try {
        let guestKey = '';
        if (typeof window !== 'undefined') {
          try {
            guestKey = String(window.localStorage.getItem('ecohero_guest_ad_key_v1') || '').trim();
            if (!/^[a-zA-Z0-9_-]{8,64}$/.test(guestKey)) {
              guestKey = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
              window.localStorage.setItem('ecohero_guest_ad_key_v1', guestKey);
            }
          } catch {}
        }
        const res = await apiFetch('/api/ads/smart-check', {
          method: 'POST',
          body: JSON.stringify({
            guestKey,
            forceRecheck: Boolean(options?.forceRecheck),
          }),
        });
        const data = await parseApiJson<any>(res);
        if (data?.userAdState) {
          setUserAdState(data.userAdState);
        }
        if (res.ok && data?.success && data?.shouldShow && data?.ad) {
          return {
            shouldShow: true,
            ad: data.ad as EcoAd,
            userAdState: data.userAdState || null,
          };
        }
        return {
          shouldShow: false,
          ad: null,
          userAdState: data?.userAdState || null,
        };
      } catch {
        return { shouldShow: false, ad: null };
      }
    },
    [apiFetch]
  );

  const verifyAdSubscription: EcoContextType['verifyAdSubscription'] = useCallback(
    async (adId) => {
      try {
        const res = await apiFetch('/api/ads/verify-subscription', {
          method: 'POST',
          body: JSON.stringify({ adId }),
        });
        const data = await parseApiJson<any>(res);
        if (data?.userAdState) {
          setUserAdState(data.userAdState);
        }
        return {
          success: Boolean(data?.success),
          subscribed: Boolean(data?.subscribed),
          requiresAuth: Boolean(data?.requiresAuth),
          error: data?.error,
          userAdState: data?.userAdState || null,
        };
      } catch (err: any) {
        return {
          success: false,
          subscribed: false,
          error: err?.message || 'Tarmoq xatoligi',
        };
      }
    },
    [apiFetch]
  );

  const recheckAdSubscriptions: EcoContextType['recheckAdSubscriptions'] = useCallback(async () => {
    try {
      const res = await apiFetch('/api/ads/recheck-subscriptions', {
        method: 'POST',
      });
      const data = await parseApiJson<any>(res);
      if (res.ok && data?.userAdState) {
        setUserAdState(data.userAdState);
        return data.userAdState as UserAdState;
      }
      return null;
    } catch {
      return null;
    }
  }, [apiFetch]);

  const submitSponsorshipProposal = async (
    data: Omit<SponsorshipProposal, 'id' | 'status' | 'submittedAt'>
  ): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl('/api/partners/proposal'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await parseApiJson<any>(res);
      if (result.success && result.proposal) {
        setSponsorshipProposals(prev => [result.proposal, ...prev]);
        await syncBootstrap();
        triggerConfetti();
        showNotification('Homiylik arizangiz muvaffaqiyatli qabul qilindi!', 'success');
        return true;
      }
      return false;
    } catch {
      const localProp: SponsorshipProposal = {
        ...data,
        id: `prop_${Date.now()}`,
        status: 'pending',
        submittedAt: new Date().toISOString(),
      };
      setSponsorshipProposals(prev => [localProp, ...prev]);
      showNotification('Homiylik arizangiz qabul qilindi!', 'success');
      return true;
    }
  };

  const updateProposalStatus = async (
    id: string,
    status: 'approved' | 'rejected',
    notes?: string
  ): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/admin/partners/proposal-status', {
        method: 'POST',
        body: JSON.stringify({ proposalId: id, status, adminNotes: notes }),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) {
        showNotification(data?.error || 'Homiylik arizasi yangilanmadi', 'warning');
        if (res.status === 401) setAuthModalOpen(true);
        return false;
      }
      setSponsorshipProposals(prev =>
        prev.map(p =>
          p.id === id
            ? {
                ...p,
                status,
                adminNotes: notes || p.adminNotes,
                reviewedBy: user.fullName,
                reviewedAt: new Date().toISOString(),
              }
            : p
        )
      );
      await syncBootstrap();
      showNotification(`Homiylik arizasi holati yangilandi: ${status === 'approved' ? 'Tasdiqlandi' : 'Rad etildi'}`, 'info');
      return true;
    } catch (err: any) {
      showNotification(err?.message || "Server bilan bog'lanishda xatolik", 'warning');
      return false;
    }
  };

  const createSponsorshipProject = async (
    data: Omit<SponsorshipProject, 'id' | 'raisedAmountUZS'>
  ): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/admin/sponsorship-projects', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      const result = await parseApiJson<any>(res);
      if (!res.ok || !result?.success || !result?.project) {
        showNotification(result?.error || "Homiylik aksiyasi saqlanmadi", 'warning');
        if (res.status === 401) setAuthModalOpen(true);
        return false;
      }
      setSponsorshipProjects(prev => [result.project, ...prev]);
      await syncBootstrap();
      showNotification("Yangi ekologik homiylik aksiyasi e'lon qilindi!", 'success');
      return true;
    } catch (err: any) {
      showNotification(err?.message || "Server bilan bog'lanishda xatolik", 'warning');
      return false;
    }
  };

  const createEcoAd = async (
    data: Omit<EcoAd, 'id' | 'impressionsCount' | 'clicksCount'>
  ): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/admin/ads', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      const result = await parseApiJson<any>(res);
      if (res.ok && result?.success && result?.ad) {
        setEcoAds(prev => [result.ad, ...prev]);
        syncCatalogRecordToFirestore('eco_ads', result.ad.id, result.ad).catch(() => {});
        await syncBootstrap();
        showNotification('Yangi reklama banneri muvaffaqiyatli yaratildi!', 'success');
        return true;
      }
      if (res.status === 401 || res.status === 403) {
        showNotification("Sessiya tasdiqlanmagan. Super Admin hisobiga qayta kiring.", 'warning');
        if (res.status === 401) setAuthModalOpen(true);
      } else {
        showNotification(result?.error || 'Reklama serverga saqlanmadi', 'warning');
      }
      return false;
    } catch (e: any) {
      showNotification(e?.message || "Server bilan bog'lanishda xatolik", 'warning');
      return false;
    }
  };

  const updateEcoAdStatus = (id: string, status: 'active' | 'paused' | 'expired') => {
    const previousAds = ecoAds;
    setEcoAds(prev => prev.map(a => (a.id === id ? { ...a, status } : a)));
    apiFetch(`/api/admin/ads/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
      .then(async (res) => {
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          setEcoAds(previousAds);
          showNotification(data?.error || 'Reklama holati yangilanmadi', 'warning');
          if (res.status === 401) setAuthModalOpen(true);
          return;
        }
        if (data.ad) {
          syncCatalogRecordToFirestore('eco_ads', data.ad.id, data.ad).catch(() => {});
        }
        await syncBootstrap();
      })
      .catch(() => {
        setEcoAds(previousAds);
        showNotification("Server bilan bog'lanishda xatolik", 'warning');
      });
  };

  const recordAdImpression = (id: string) => {
    setEcoAds(prev => prev.map(a => (a.id === id ? { ...a, impressionsCount: (a.impressionsCount || 0) + 1 } : a)));
    fetch(apiUrl(`/api/ads/impression/${id}`), { method: 'POST' }).catch(() => {});
  };

  const recordAdClick = (id: string) => {
    setEcoAds(prev => prev.map(a => (a.id === id ? { ...a, clicksCount: (a.clicksCount || 0) + 1 } : a)));
    fetch(apiUrl(`/api/ads/click/${id}`), { method: 'POST' }).catch(() => {});
  };

  const markNotificationRead = (id: string) => {
    const isAll = id === '__all__';
    setNotifications(prev => prev.map(n => (isAll || n.id === id ? { ...n, read: true } : n)));
    apiFetch('/api/notifications/mark-read', {
      method: 'POST',
      body: JSON.stringify(isAll ? { all: true } : { id }),
    }).catch(() => {});
  };

  const sendTelegramNotification = async (
    chatId: string | number,
    message: string,
    type: string = 'info',
    actionUrl?: string
  ): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/telegram/send-notification', {
        method: 'POST',
        body: JSON.stringify({
          chatId: String(chatId),
          message,
          type,
          actionUrl,
        }),
      });
      const data = await res.json();
      return Boolean(data.success);
    } catch (err) {
      console.error('Send telegram notification error:', err);
      return false;
    }
  };

  const sendBroadcastAnnouncement = async (
    title: string,
    message: string,
    targetAudience: 'all' | 'students' | 'ambassadors' | 'region',
    targetRegion?: string
  ): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/telegram/broadcast', {
        method: 'POST',
        body: JSON.stringify({
          title,
          message,
          targetAudience,
          targetRegion,
        }),
      });
      const data = await res.json();
      if (data.success && data.broadcast) {
        setBroadcasts(prev => [data.broadcast, ...prev]);
        showNotification(
          `Telegram xabarnomasi muvaffaqiyatli yuborildi (${data.broadcast.recipientsCount} nafar foydalanuvchiga)`,
          'success'
        );
        triggerHaptic('success');
        return true;
      }
      return false;
    } catch (err) {
      console.error('Send broadcast announcement error:', err);
      return false;
    }
  };

  const submitApplication: EcoContextType['submitApplication'] = async (payload) => {
    try {
      const res = await apiFetch('/api/applications', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Ariza yuborilmadi', 'warning');
        return { success: false, message: data.error || 'Xatolik' };
      }
      setRegistrationApplications(prev => [data.application, ...prev]);
      const targetMsg =
        payload.requestedRole === 'ambassador'
          ? 'Arizangiz maktab sardoriga va Super Adminga yuborildi!'
          : payload.requestedRole === 'school_admin'
          ? 'Arizangiz tuman koordinatoriga va Super Adminga yuborildi!'
          : payload.requestedRole === 'district_coordinator'
          ? 'Arizangiz viloyat koordinatoriga va Super Adminga yuborildi!'
          : 'Arizangiz Super Admin tasdig‘iga yuborildi!';
      showNotification(targetMsg, 'success');
      triggerHaptic('success');
      return { success: true, message: targetMsg, application: data.application };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const reviewApplication: EcoContextType['reviewApplication'] = async (applicationId, action, adminNote) => {
    try {
      const res = await apiFetch(`/api/applications/${applicationId}/review`, {
        method: 'POST',
        body: JSON.stringify({ action, adminNote }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Ariza ko‘rib chiqilmadi', 'warning');
        return { success: false, error: data.error };
      }
      await syncBootstrap();
      if (action === 'approve') triggerConfetti();
      showNotification(
        action === 'approve' ? 'Ariza tasdiqlandi va foydalanuvchi lavozimi yangilandi!' : 'Ariza holati yangilandi',
        action === 'approve' ? 'success' : 'info'
      );
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const manageUserRole: EcoContextType['manageUserRole'] = async (payload) => {
    try {
      const res = await apiFetch('/api/admin/roles/manage', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Rol o‘zgartirilmadi', 'warning');
        return { success: false, error: data.error };
      }
      await syncBootstrap();
      showNotification('Foydalanuvchi roli yangilandi va audit jurnaliga yozildi', 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const uploadMediaFile: EcoContextType['uploadMediaFile'] = async (fileDataOrFile, fileName) => {
    try {
      let res: Response;
      if (typeof fileDataOrFile !== 'string' && fileDataOrFile instanceof Blob) {
        const resolvedName =
          fileName || (fileDataOrFile instanceof File ? fileDataOrFile.name : 'upload.bin');
        res = await apiFetch('/api/storage/upload-binary', {
          method: 'POST',
          timeoutMs: 120000,
          headers: {
            'Content-Type': fileDataOrFile.type || 'application/octet-stream',
            'x-file-name': encodeURIComponent(resolvedName),
          },
          body: fileDataOrFile,
        });
      } else {
        res = await apiFetch('/api/storage/upload', {
          method: 'POST',
          timeoutMs: 60000,
          body: JSON.stringify({ fileData: fileDataOrFile, fileName }),
        });
      }
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Fayl yuklanmadi' };
      }
      return {
        success: true,
        url: data.url,
        mediaType: data.mediaType,
        fileHash: data.fileHash,
      };
    } catch (err: any) {
      const isAbort = err?.name === 'AbortError';
      return {
        success: false,
        error: isAbort ? 'Fayl yuklash vaqti tugadi. Qayta urinib ko‘ring.' : err?.message || 'Yuklash xatoligi',
      };
    }
  };

  const submitEcoMedia: EcoContextType['submitEcoMedia'] = async (payload) => {
    try {
      const res = await apiFetch('/api/media', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Media yuklanmadi', 'warning');
        return { success: false, error: data.error };
      }
      setMediaSubmissions(prev => [data.submission, ...prev]);
      showNotification('Eko-faoliyat moderatsiyaga yuborildi!', 'success');
      triggerConfetti();
      return { success: true, submission: data.submission };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const moderateEcoMedia: EcoContextType['moderateEcoMedia'] = async (submissionId, decision, moderatorNote, customCoins) => {
    try {
      const res = await apiFetch(`/api/media/${submissionId}/moderate`, {
        method: 'POST',
        body: JSON.stringify({ decision, moderatorNote, customCoins }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Moderatsiya xatoligi', 'warning');
        return { success: false, error: data.error };
      }
      await syncBootstrap();
      if (decision === 'APPROVED') triggerConfetti();
      showNotification(
        decision === 'APPROVED' ? `Media tasdiqlandi! +${data.submission?.awardedCoins || 0} EcoCoin berildi.` : 'Media holati yangilandi',
        decision === 'APPROVED' ? 'success' : 'info'
      );
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const createEcoTask: EcoContextType['createEcoTask'] = async (payload) => {
    try {
      const res = await apiFetch('/api/tasks', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Vazifa yaratilmadi', 'warning');
        return { success: false, error: data.error };
      }
      setEcoTasks(prev => [data.task, ...prev]);
      showNotification('Eko-Elchiga vazifa biriktirildi!', 'success');
      return { success: true, task: data.task };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateEcoTask: EcoContextType['updateEcoTask'] = async (taskId, payload) => {
    try {
      const res = await apiFetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Vazifa yangilanmadi', 'warning');
        return { success: false, error: data.error };
      }
      await syncBootstrap();
      showNotification('Vazifa holati yangilandi!', 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const advanceReportWorkflow: EcoContextType['advanceReportWorkflow'] = async (reportId, action, payload = {}) => {
    try {
      const actionMap: Record<string, string> = {
        approve_to_captain: 'forward_to_captain',
        ambassador_solution: 'submit_completion',
      };
      const serverAction = actionMap[action] || action;
      const bodyPayload = {
        action: serverAction,
        note: payload.note,
        assignedAmbassadorUid: payload.assigneeUid,
        captainInstructions: serverAction === 'assign_ambassador' || serverAction === 'escalate' ? payload.note : undefined,
        ambassadorSolutions: serverAction === 'submit_completion' ? payload.note : undefined,
        progressEvidenceUrl: payload.resolutionEvidenceUrl,
        resolvedImageUrl: payload.resolutionEvidenceUrl,
        escalationTarget: payload.escalationTarget,
      };
      const res = await apiFetch(`/api/reports/${reportId}/workflow`, {
        method: 'POST',
        body: JSON.stringify(bodyPayload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Jarayon yangilanmadi', 'warning');
        return { success: false, error: data.error };
      }
      await syncBootstrap();
      showNotification('Muammo bosqichi muvaffaqiyatli yangilandi', 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateRewardSettings: EcoContextType['updateRewardSettings'] = async (updates) => {
    try {
      const res = await apiFetch('/api/admin/reward-settings', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) {
        showNotification(data?.error || 'Sozlamalar saqlanmadi', 'warning');
        if (res.status === 401) setAuthModalOpen(true);
        return { success: false, error: data?.error };
      }
      setRewardSettings(data.settings);
      syncCatalogRecordToFirestore('reward_settings', 'default', data.settings).catch(() => {});
      await syncBootstrap();
      showNotification('Mukofot mezonlari yangilandi va saqlandi!', 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const adjustUserCoins: EcoContextType['adjustUserCoins'] = async (targetUid, amount, reason) => {
    try {
      const res = await apiFetch('/api/admin/coins/adjust', {
        method: 'POST',
        body: JSON.stringify({ targetUid, amount, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || 'Balans yangilanmadi', 'warning');
        return { success: false, error: data.error };
      }
      await syncBootstrap();
      showNotification('Foydalanuvchi tanga balansi yangilandi!', 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const fetchAnalytics: EcoContextType['fetchAnalytics'] = useCallback(
    async (filters = {}) => {
      try {
        const params = new URLSearchParams();
        if (filters.region) params.set('region', filters.region);
        if (filters.district) params.set('district', filters.district);
        if (filters.schoolId) params.set('schoolId', filters.schoolId);
        if (filters.category) params.set('category', filters.category);
        const res = await apiFetch(`/api/analytics?${params.toString()}`);
        const data = await res.json();
        if (res.ok && data.success) {
          setAnalytics(data);
          return data as AnalyticsResponse;
        }
      } catch {
        // ignore
      }
      return null;
    },
    [apiFetch]
  );

  const fetchLeaderboard: EcoContextType['fetchLeaderboard'] = useCallback(
    async (tier, params = {}) => {
      try {
        const q = new URLSearchParams();
        if (params.period) q.set('period', params.period);
        if (params.scope) q.set('scope', params.scope);
        if (params.region) q.set('region', params.region);
        if (params.district) q.set('district', params.district);
        if (params.search) q.set('search', params.search);
        if (params.page) q.set('page', String(params.page));
        if (params.limit) q.set('limit', String(params.limit));

        const res = await apiFetch(`/api/leaderboards/${tier}?${q.toString()}`);
        const data = await res.json();
        if (res.status === 403) {
          return {
            success: false,
            forbidden: true,
            error: data.error || "Bu reytingni ko'rishga ruxsatingiz yo'q",
            items: [],
            total: 0,
            page: 1,
            totalPages: 1,
            myRankEntry: null,
          };
        }
        if (!res.ok || !data.success) {
          return {
            success: false,
            error: data.error,
            items: [],
            total: 0,
            page: 1,
            totalPages: 1,
            myRankEntry: null,
          };
        }
        return {
          success: true,
          items: data.items || [],
          total: data.total || 0,
          page: data.page || 1,
          totalPages: data.totalPages || 1,
          myRankEntry: data.myRankEntry || null,
        };
      } catch (err: any) {
        return {
          success: false,
          error: err.message,
          items: [],
          total: 0,
          page: 1,
          totalPages: 1,
          myRankEntry: null,
        };
      }
    },
    [apiFetch]
  );

  const appointAmbassadorHierarchical: EcoContextType['appointAmbassadorHierarchical'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/roles/appoint-ambassador', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || "Eko-Elchi qo'shishda xatolik", 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        if (data.ambassador) {
          setAmbassadors(prev => [data.ambassador, ...prev.filter(a => a.id !== data.ambassador.id)]);
        }
        await syncBootstrap();
        triggerConfetti();
        showNotification(`${payload.fullName} maktab Eko-Elchisi etib tayinlandi!`, 'success');
        return { success: true, ambassador: data.ambassador };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const appointSchoolCaptain: EcoContextType['appointSchoolCaptain'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/roles/appoint-school-captain', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || "Maktab sardori tayinlashda xatolik", 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        await syncBootstrap();
        triggerConfetti();
        showNotification(`${payload.fullName} ${data.school?.name || ''} Maktab Sardori etib tayinlandi!`, 'success');
        return { success: true, school: data.school };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const appointDistrictCoordinator: EcoContextType['appointDistrictCoordinator'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/roles/appoint-district-coordinator', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || "Tuman koordinatori saylashda xatolik", 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        await syncBootstrap();
        triggerConfetti();
        showNotification(`${payload.fullName} (${payload.district}) Tuman Koordinatori etib saylandi!`, 'success');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const appointRegionalCoordinator: EcoContextType['appointRegionalCoordinator'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/roles/appoint-regional-coordinator', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Viloyat koordinatorini tayinlashda xatolik', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        await syncBootstrap();
        triggerConfetti();
        showNotification(`${payload.fullName} (${payload.region}) Viloyat Koordinatori etib tayinlandi!`, 'success');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const fetchDistrictLeaderboardDetails: EcoContextType['fetchDistrictLeaderboardDetails'] = useCallback(
    async (params = {}) => {
      try {
        const q = new URLSearchParams();
        if (params.region) q.set('region', params.region);
        if (params.district) q.set('district', params.district);
        if (params.mode) q.set('mode', params.mode);
        const res = await apiFetch(`/api/leaderboards/district-details?${q.toString()}`);
        const data = await res.json();
        if (!res.ok || !data.success) return null;
        return data as DistrictLeaderboardDetailsResponse;
      } catch {
        return null;
      }
    },
    [apiFetch]
  );

  const awardMonthlyTop3: EcoContextType['awardMonthlyTop3'] = useCallback(
    async (params = {}) => {
      try {
        const res = await apiFetch('/api/leaderboards/award-monthly-top3', {
          method: 'POST',
          body: JSON.stringify(params),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Taqdirlash bajarilmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        if (data.award) {
          setMonthlyAwards(prev => [data.award, ...prev]);
        }
        await syncBootstrap();
        triggerConfetti();
        showNotification('Tuman TOP-3 maktab va Eko-Elchilari muvaffaqiyatli taqdirlandi!', 'success');
        return { success: true, award: data.award, details: data.details };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const createHomePost: EcoContextType['createHomePost'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/home-posts', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "Post qo'shilmadi", 'warning');
          if (res.status === 401) setAuthModalOpen(true);
          return { success: false, error: data?.error || 'Xatolik' };
        }
        setHomePosts(prev => [data.post, ...prev]);
        syncCatalogRecordToFirestore('home_posts', data.post.id, data.post).catch(() => {});
        await syncBootstrap();
        showNotification('Post asosiy sahifaga joylashtirildi!', 'success');
        return { success: true, post: data.post };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const updateHomePost: EcoContextType['updateHomePost'] = useCallback(
    async (id, updates) => {
      try {
        const res = await apiFetch(`/api/home-posts/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Post yangilanmadi', 'warning');
          if (res.status === 401) setAuthModalOpen(true);
          return { success: false, error: data?.error || 'Xatolik' };
        }
        setHomePosts(prev => prev.map(p => (p.id === id ? data.post : p)));
        syncCatalogRecordToFirestore('home_posts', data.post.id, data.post).catch(() => {});
        await syncBootstrap();
        showNotification('Post muvaffaqiyatli yangilandi', 'success');
        return { success: true, post: data.post };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const deleteHomePost: EcoContextType['deleteHomePost'] = useCallback(
    async (id) => {
      try {
        const res = await apiFetch(`/api/home-posts/${id}`, {
          method: 'DELETE',
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "Post o'chirilmadi", 'warning');
          if (res.status === 401) setAuthModalOpen(true);
          return { success: false, error: data?.error || 'Xatolik' };
        }
        recordClientDeletedCatalogId(id);
        setHomePosts(prev => prev.filter(p => p.id !== id));
        await deleteCatalogRecordFromFirestore('home_posts', id).catch(() => false);
        await syncBootstrap();
        showNotification("Post o'chirildi", 'info');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, recordClientDeletedCatalogId, showNotification, syncBootstrap]
  );

  const editReport: EcoContextType['editReport'] = useCallback(
    async (reportId, updates) => {
      try {
        const res = await apiFetch(`/api/reports/${reportId}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Hisobot yangilanmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        setReports(prev => prev.map(r => (r.id === reportId ? { ...r, ...data.report } : r)));
        clearMapDataCache();
        await syncBootstrap();
        setLiveSyncVersion((v) => v + 1);
        showNotification('Hisobot yangilandi!', 'success');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const deleteReport: EcoContextType['deleteReport'] = useCallback(
    async (reportId) => {
      try {
        const res = await apiFetch(`/api/reports/${reportId}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || "Hisobot o'chirilmadi", 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        setReports(prev => prev.filter(r => r.id !== reportId));
        clearMapDataCache();
        await syncBootstrap();
        setLiveSyncVersion((v) => v + 1);
        showNotification("Hisobot o'chirildi", 'info');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const schoolReportAction: EcoContextType['schoolReportAction'] = useCallback(
    async (reportId, action, payload = {}) => {
      try {
        const res = await apiFetch(`/api/reports/${reportId}/school-action`, {
          method: 'POST',
          body: JSON.stringify({ action, ...payload }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Amal bajarilmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        await syncBootstrap();
        if (action === 'confirm_student_resolved' || action === 'final_approve') triggerConfetti();
        showNotification(data.message || 'Muvaffaqiyatli bajarildi!', 'success');
        return { success: true, message: data.message, report: data.report };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const resolveReportWithAiVerification: EcoContextType['resolveReportWithAiVerification'] = useCallback(
    async (reportId, payload) => {
      try {
        const res = await apiFetch(`/api/reports/${reportId}/ambassador-resolve`, {
          method: 'POST',
          timeoutMs: 28000,
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Dalilni yuborishda xatolik', 'warning');
          return { success: false, error: data.error || 'Dalil tasdiqlanmadi' };
        }
        await syncBootstrap();
        const defaultMsg =
          payload.action === 'start_progress'
            ? "Holat 'Jarayonda' ga o'zgartirildi!"
            : "Keyingi dalil yuklandi va maktab administratori tekshiruviga yuborildi!";
        showNotification(data.message || defaultMsg, 'success');
        return { success: true, message: data.message, report: data.report };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const updateEcoAd: EcoContextType['updateEcoAd'] = useCallback(
    async (adId, updates) => {
      try {
        const res = await apiFetch(`/api/admin/ads/${adId}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Reklama yangilanmadi', 'warning');
          if (res.status === 401) setAuthModalOpen(true);
          return { success: false, error: data?.error || 'Xatolik' };
        }
        setEcoAds(prev => prev.map(a => (a.id === adId ? data.ad : a)));
        syncCatalogRecordToFirestore('eco_ads', data.ad.id, data.ad).catch(() => {});
        await syncBootstrap();
        showNotification('Reklama muvaffaqiyatli yangilandi!', 'success');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const deleteEcoAd: EcoContextType['deleteEcoAd'] = useCallback(
    async (adId) => {
      try {
        const res = await apiFetch(`/api/admin/ads/${adId}`, { method: 'DELETE' });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "Reklama o'chirilmadi", 'warning');
          if (res.status === 401) setAuthModalOpen(true);
          return { success: false, error: data?.error || 'Xatolik' };
        }
        recordClientDeletedCatalogId(adId);
        setEcoAds(prev => prev.filter(a => a.id !== adId));
        await deleteCatalogRecordFromFirestore('eco_ads', adId).catch(() => false);
        await syncBootstrap();
        showNotification("Reklama o'chirildi", 'info');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, recordClientDeletedCatalogId, showNotification, syncBootstrap]
  );

  const deleteShopItem: EcoContextType['deleteShopItem'] = useCallback(
    async (itemId) => {
      try {
        const res = await apiFetch(`/api/admin/shop/items/${itemId}`, { method: 'DELETE' });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "Mahsulot o'chirilmadi", 'warning');
          if (res.status === 401) setAuthModalOpen(true);
          return { success: false, error: data?.error || 'Xatolik' };
        }
        recordClientDeletedCatalogId(itemId);
        setShopItems(prev => prev.filter(i => i.id !== itemId));
        await deleteCatalogRecordFromFirestore('shopItems', itemId).catch(() => false);
        await syncBootstrap();
        showNotification("Sovg'a o'chirildi", 'info');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, recordClientDeletedCatalogId, showNotification, syncBootstrap]
  );

  const createMission: EcoContextType['createMission'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/missions', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          if (res.status === 401 || res.status === 403) {
            showNotification("Sessiya tasdiqlanmagan. Super Admin hisobiga qayta kiring.", 'warning');
            if (res.status === 401) setAuthModalOpen(true);
          } else {
            showNotification(data?.error || "Topshiriq qo'shilmadi", 'warning');
          }
          return { success: false, error: data?.error || 'Xatolik' };
        }
        setEcoMissions(prev => [data.mission, ...prev]);
        syncCatalogRecordToFirestore('eco_missions', data.mission.id, data.mission).catch(() => {});
        await syncBootstrap();
        showNotification("Yangi missiya qo'shildi va saqlandi!", 'success');
        return { success: true, mission: data.mission };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const updateMission: EcoContextType['updateMission'] = useCallback(
    async (id, updates) => {
      try {
        const res = await apiFetch(`/api/missions/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          if (res.status === 401 || res.status === 403) {
            showNotification("Sessiya tasdiqlanmagan. Super Admin hisobiga qayta kiring.", 'warning');
            if (res.status === 401) setAuthModalOpen(true);
          } else {
            showNotification(data?.error || 'Missiya yangilanmadi', 'warning');
          }
          return { success: false, error: data?.error || 'Xatolik' };
        }
        setEcoMissions(prev => prev.map(m => (m.id === id ? data.mission : m)));
        syncCatalogRecordToFirestore('eco_missions', data.mission.id, data.mission).catch(() => {});
        await syncBootstrap();
        showNotification('Missiya yangilandi!', 'success');
        return { success: true };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const deleteMission: EcoContextType['deleteMission'] = useCallback(
    async (id) => {
      try {
        const res = await apiFetch(`/api/missions/${id}`, { method: 'DELETE' });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          if (res.status === 401 || res.status === 403) {
            showNotification("Sessiya tasdiqlanmagan. Super Admin hisobiga qayta kiring.", 'warning');
            if (res.status === 401) setAuthModalOpen(true);
          } else {
            showNotification(data?.error || "Missiya o'chirilmadi", 'warning');
          }
          return { success: false, error: data?.error || 'Xatolik' };
        }
        recordClientDeletedCatalogId(id);
        setEcoMissions(prev => prev.filter(m => m.id !== id));
        await deleteCatalogRecordFromFirestore('eco_missions', id).catch(() => false);
        await syncBootstrap();
        showNotification("Missiya o'chirildi", 'info');
        return { success: true };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, recordClientDeletedCatalogId, showNotification, syncBootstrap]
  );

  const joinWeeklyChallenge = useCallback(async () => {
    try {
      const res = await apiFetch('/api/missions/weekly/join', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) {
        showNotification(data?.error || "Haftalik chellenjga qo'shilishda xatolik", 'warning');
        return { success: false, error: data?.error };
      }
      if (data.weeklyChallenge) setWeeklyChallenge(data.weeklyChallenge);
      await syncBootstrap();
      showNotification("Haftalik chellenjga qo'shildingiz!", 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message };
    }
  }, [apiFetch, showNotification, syncBootstrap]);

  const claimWeeklyChallenge = useCallback(async () => {
    try {
      const res = await apiFetch('/api/missions/weekly/claim', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) {
        showNotification(data?.error || 'Mukofot olib bo‘lmadi', 'warning');
        return { success: false, error: data?.error };
      }
      if (data.weeklyChallenge) setWeeklyChallenge(data.weeklyChallenge);
      await syncBootstrap();
      triggerConfetti();
      showNotification(data.message || `+${data.awardedCoins || 250} EcoCoin qo'shildi!`, 'success');
      return { success: true, awardedCoins: data.awardedCoins };
    } catch (err: any) {
      return { success: false, error: err?.message };
    }
  }, [apiFetch, showNotification, syncBootstrap, triggerConfetti]);

  const createDailyMission: EcoContextType['createDailyMission'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/daily-missions', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "Kunlik missiya qo'shilmadi", 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        setDailyMissions(prev => [data.mission, ...prev]);
        await syncBootstrap();
        showNotification("Yangi kunlik missiya qo'shildi va o'quvchilarga xabar yuborildi!", 'success');
        return { success: true, mission: data.mission, notifiedCount: data.notifiedCount };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const deleteDailyMission: EcoContextType['deleteDailyMission'] = useCallback(
    async (id) => {
      try {
        const res = await apiFetch(`/api/daily-missions/${encodeURIComponent(id)}`, { method: 'DELETE' });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "Missiya o'chirilmadi", 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        setDailyMissions(prev => prev.filter(m => m.id !== id));
        await syncBootstrap();
        showNotification("Kunlik missiya o'chirildi", 'info');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const clearDailyMissions: EcoContextType['clearDailyMissions'] = useCallback(async () => {
    try {
      const res = await apiFetch('/api/daily-missions/clear', { method: 'POST', body: JSON.stringify({}) });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) {
        showNotification(data?.error || 'Missiyalarni tozalab bo‘lmadi', 'warning');
        return { success: false, error: data?.error || 'Xatolik' };
      }
      setDailyMissions([]);
      await syncBootstrap();
      showNotification("Avvalgi kunlik missiyalar o'chirildi", 'info');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Tarmoq xatoligi' };
    }
  }, [apiFetch, showNotification, syncBootstrap]);

  const submitDailyMission: EcoContextType['submitDailyMission'] = useCallback(
    async (missionId, payload) => {
      try {
        const res = await apiFetch(`/api/daily-missions/${encodeURIComponent(missionId)}/submit`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Missiya yuborilmadi', 'warning');
          return { success: false, code: data?.code, error: data?.error || 'Xatolik' };
        }
        if (data.submission) {
          setDailyMissionSubmissions(prev => [data.submission, ...prev]);
        }
        await syncBootstrap();
        triggerHaptic('success');
        showNotification(data.message || "Rasmingiz Maktab Sardoriga yuborildi!", 'success');
        return { success: true, submission: data.submission, message: data.message };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerHaptic]
  );

  const reviewDailyMissionSubmission: EcoContextType['reviewDailyMissionSubmission'] = useCallback(
    async (subId, action, adminNote) => {
      try {
        const res = await apiFetch(`/api/daily-missions/submissions/${encodeURIComponent(subId)}/review`, {
          method: 'POST',
          body: JSON.stringify({ action, adminNote }),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Tasdiqlash amalga oshmadi', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        if (action === 'approve') {
          triggerConfetti();
          showNotification("O'quvchi missiyasi tasdiqlandi, coin va chat xabari yuborildi!", 'success');
        } else {
          showNotification('Missiya rad etildi va o‘quvchiga xabar yuborildi.', 'info');
        }
        return { success: true, submission: data.submission };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const fetchChampionshipLive: EcoContextType['fetchChampionshipLive'] = useCallback(
    async ({ level, entity, region, district }) => {
      try {
        const qs = new URLSearchParams({ level, entity });
        if (region) qs.set('region', region);
        if (district) qs.set('district', district);
        const res = await apiFetch(`/api/championship/live?${qs.toString()}`);
        const data = await parseApiJson<ChampionshipLiveResponse>(res);
        if (res.ok && data?.success) {
          if (data.eligibility) setChampionshipMeta(data.eligibility);
          if (data.mySchoolSummary && data.mySchoolSummary.id) {
            void syncSchoolActivityStatsToFirestore({
              schoolId: data.mySchoolSummary.id,
              schoolName: data.mySchoolSummary.name,
              region: data.mySchoolSummary.region,
              district: data.mySchoolSummary.district,
              loggedInStudentsCount: data.mySchoolSummary.loggedInStudentsCount,
              activeUsersCount: data.mySchoolSummary.activeUsersCount,
              completedTestsCount: data.mySchoolSummary.completedTestsCount,
              totalXp: data.mySchoolSummary.totalXp,
              completedMissionsCount: data.mySchoolSummary.completedMissionsCount,
              verifiedReportsCount: data.mySchoolSummary.verifiedReportsCount,
              ecoEventsCount: data.mySchoolSummary.ecoEventsCount,
              realScore: Number(data.mySchoolSummary.realScore ?? data.mySchoolSummary.points ?? 0),
              captainUid: data.mySchoolSummary.captainUid,
              captainName: data.mySchoolSummary.captainName,
              periodKey: data.eligibility?.stageSchedule?.[level]?.periodKey,
            });
          }
          return data;
        }
        return null;
      } catch {
        return null;
      }
    },
    [apiFetch]
  );

  const fetchCaptainAwards: EcoContextType['fetchCaptainAwards'] = useCallback(
    async (params = {}) => {
      try {
        const qs = new URLSearchParams();
        if (params.stage) qs.set('stage', params.stage);
        if (params.status) qs.set('status', params.status);
        if (params.region) qs.set('region', params.region);
        if (params.district) qs.set('district', params.district);
        if (params.schoolId) qs.set('schoolId', params.schoolId);
        const res = await apiFetch(`/api/championship/captain-awards?${qs.toString()}`);
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          return { success: false, awards: [], error: data?.error || 'Mukofotlar yuklanmadi' };
        }
        return { success: true, awards: data.awards || [] };
      } catch (err: any) {
        return { success: false, awards: [], error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch]
  );

  const proposeCaptainAward: EcoContextType['proposeCaptainAward'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/championship/captain-awards/propose', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Taklif yuborishda xatolik', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        if (data.award) {
          void syncSchoolCaptainAwardToFirestore(data.award);
        }
        await syncBootstrap();
        showNotification(data.message || 'Taklif Super Adminga yuborildi!', 'success');
        return { success: true, award: data.award };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const reviewCaptainAward: EcoContextType['reviewCaptainAward'] = useCallback(
    async (awardId, payload) => {
      try {
        const res = await apiFetch(`/api/championship/captain-awards/${encodeURIComponent(awardId)}/review`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Tasdiqlashda xatolik', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        if (data.award) {
          void syncSchoolCaptainAwardToFirestore(data.award);
        }
        await syncBootstrap();
        if (payload.action === 'approve') triggerConfetti();
        showNotification(data.message || 'Qaror saqlandi!', 'success');
        return { success: true, award: data.award };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const notifyCaptainAward: EcoContextType['notifyCaptainAward'] = useCallback(
    async (awardId, customMessage) => {
      try {
        const res = await apiFetch(`/api/championship/captain-awards/${encodeURIComponent(awardId)}/notify`, {
          method: 'POST',
          body: JSON.stringify({ customMessage }),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Tabrik yuborishda xatolik', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        showNotification(data.message || 'Maktab sardoriga tabrik yuborildi!', 'success');
        return { success: true, award: data.award };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification]
  );

  const fetchMissionAdminDetail: EcoContextType['fetchMissionAdminDetail'] = useCallback(
    async (id) => {
      try {
        const res = await apiFetch(`/api/missions/${id}/admin-detail`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          return { success: false, error: data.error || 'Test tafsilotlari yuklanmadi' };
        }
        return { success: true, mission: data.mission };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch]
  );

  const checkMissionBotAdmin: EcoContextType['checkMissionBotAdmin'] = useCallback(
    async (missionId) => {
      try {
        const res = await apiFetch(`/api/missions/${encodeURIComponent(missionId)}/check-bot-admin`);
        const data = await parseApiJson<any>(res);
        if (!res.ok) {
          return {
            success: false,
            error: data?.error || 'Bot adminligini tekshirib bo‘lmadi',
          };
        }
        return {
          success: Boolean(data?.success),
          isAdmin: Boolean(data?.isAdmin),
          status: data?.status,
          chatHandle: data?.chatHandle,
          botUsername: data?.botUsername,
          message: data?.message,
          error: data?.error,
        };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch]
  );

  const startQuizSession: EcoContextType['startQuizSession'] = useCallback(
    async (missionId) => {
      try {
        const res = await apiFetch(`/api/missions/${missionId}/quiz/start`, {
          method: 'POST',
          body: JSON.stringify({}),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Testni boshlab bo‘lmadi', 'warning');
          return {
            success: false,
            error: data.error || 'Xatolik',
            limitReached: Boolean(data.limitReached),
            attemptsUsedToday: data.attemptsUsedToday,
            maxAttemptsPerDay: data.maxAttemptsPerDay,
          };
        }
        return data as ProctoredQuizStartResponse;
      } catch (err: any) {
        const errMsg = err?.message || 'Tarmoq xatoligi';
        showNotification(errMsg, 'warning');
        return { success: false, error: errMsg };
      }
    },
    [apiFetch, showNotification]
  );

  const submitQuizAnswer: EcoContextType['submitQuizAnswer'] = useCallback(
    async (missionId, payload) => {
      try {
        const res = await apiFetch(`/api/missions/${missionId}/quiz/answer`, {
          method: 'POST',
          timeoutMs: 25000,
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Javobni tekshirishda xatolik', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        if (data.finished) {
          await syncBootstrap();
          if (Number(data.awardedCoins || 0) > 0) {
            triggerConfetti();
            showNotification(data.message || 'Tabriklaymiz! EcoCoin va XP berildi!', 'success');
          } else if (data.isSuspicious) {
            showNotification(data.message || 'Shubhali urinish — mukofot berilmadi.', 'warning');
          } else if (data.passed) {
            showNotification(data.message || 'Test yakunlandi!', 'info');
          } else {
            showNotification(data.message || "O'tish baliga yetmadi", 'warning');
          }
        }
        return data as ProctoredQuizAnswerResponse;
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const reportQuizViolation: EcoContextType['reportQuizViolation'] = useCallback(
    async (missionId, payload) => {
      try {
        const res = await apiFetch(`/api/missions/${missionId}/quiz/violation`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          return { success: false, error: data.error || 'Xatolik' };
        }
        if (data.finished) {
          await syncBootstrap();
          showNotification(
            data.message || '3 marta qoidabuzarlik aniqlandi — test avtomatik yakunlandi.',
            'warning'
          );
        }
        return {
          ...(data as ProctoredQuizAnswerResponse),
          success: true,
          cancelled: Boolean(data.cancelled),
          finished: Boolean(data.finished),
          autoFinished: Boolean(data.autoFinished),
          warningCount: Number(data.warningCount || 0),
          maxViolations: Number(data.maxViolations || 3),
          message: data.message,
          noticeUz: data.noticeUz,
        };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const submitMission: EcoContextType['submitMission'] = useCallback(
    async (id, payload) => {
      try {
        const res = await apiFetch(`/api/missions/${id}/submit`, {
          method: 'POST',
          timeoutMs: 25000,
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Topshiriq bajarilmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        if (data.passed !== false) {
          await syncBootstrap();
          if (data.awardedCoins) {
            triggerConfetti();
          }
          showNotification(data.message || 'Topshiriq qabul qilindi!', 'success');
        } else {
          showNotification(data.message || "O'tish baliga yetmadi", 'warning');
        }
        return {
          success: true,
          passed: data.passed,
          scorePercent: data.scorePercent,
          correctCount: data.correctCount,
          totalCount: data.totalCount,
          passingPercent: data.passingPercent,
          results: data.results,
          message: data.message,
          awardedCoins: data.awardedCoins,
          awardedXp: data.awardedXp,
          verifiedCount: data.verifiedCount,
          targetReferrals: data.targetReferrals,
          needsDistrictReview: data.needsDistrictReview,
          explanation: data.explanation,
        };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const parseQuizFromText: EcoContextType['parseQuizFromText'] = useCallback(
    async (rawText) => {
      try {
        const res = await apiFetch('/api/missions/parse-quiz', {
          method: 'POST',
          timeoutMs: 30000,
          body: JSON.stringify({ rawText }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          return { success: false, error: data.error || 'Testlarni tahlil qilib bo‘lmadi' };
        }
        return { success: true, questions: data.questions || [], parser: data.parser };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch]
  );

  const reviewMissionSubmission: EcoContextType['reviewMissionSubmission'] = useCallback(
    async (subId, action, adminNote) => {
      try {
        const res = await apiFetch(`/api/missions/submissions/${subId}/review`, {
          method: 'POST',
          body: JSON.stringify({ action, adminNote }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Tasdiqlanmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        await syncBootstrap();
        if (action === 'approve') triggerConfetti();
        showNotification(action === 'approve' ? 'Missiya tasdiqlandi va EcoCoin berildi!' : 'Ariza rad etildi', action === 'approve' ? 'success' : 'info');
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  // Real-time WebSocket subscription for /ws/chat + instant live DB sync
  const [wsConnected, setWsConnected] = useState(false);
  const [liveSyncVersion, setLiveSyncVersion] = useState(0);
  const syncDebounceRef = useRef<number | null>(null);
  const chatListenersRef = useRef<
    Set<(event: { type: string; message?: EcoChatMessage; permission?: ChatPermissionRequest }) => void>
  >(new Set());

  const subscribeChatEvents: EcoContextType['subscribeChatEvents'] = useCallback((listener) => {
    chatListenersRef.current.add(listener);
    return () => {
      chatListenersRef.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setWsConnected(false);
      return;
    }

    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let closedByCleanup = false;

    const connect = () => {
      if (closedByCleanup) return;
      try {
        const tok = sessionTokenRef.current;
        const url = tok
          ? wsUrl(`/ws/chat?token=${encodeURIComponent(tok)}`)
          : wsUrl('/ws/chat?public=1');
        ws = new WebSocket(url);

        ws.onopen = () => {
          setWsConnected(true);
        };

        ws.onmessage = (evt) => {
          try {
            const payload = JSON.parse(evt.data);
            if (!payload || !payload.type) return;
            if (payload.type === 'db:updated') {
              if (payload.liveMetrics && typeof payload.liveMetrics === 'object') {
                hasServerMetricsRef.current = true;
                setLiveMetrics(payload.liveMetrics);
                try {
                  localStorage.setItem('ecohero_live_metrics', JSON.stringify(payload.liveMetrics));
                } catch {}
              }
              clearMapDataCache();
              if (syncDebounceRef.current) window.clearTimeout(syncDebounceRef.current);
              syncDebounceRef.current = window.setTimeout(() => {
                syncBootstrap();
                setLiveSyncVersion((v) => v + 1);
              }, 250);
              return;
            }
            chatListenersRef.current.forEach((cb) => {
              try {
                cb(payload);
              } catch {
                // isolate listener error
              }
            });
          } catch {
            // ignore non-json frames
          }
        };

        ws.onclose = () => {
          setWsConnected(false);
          if (!closedByCleanup) {
            reconnectTimer = window.setTimeout(connect, 3000);
          }
        };

        ws.onerror = () => {
          setWsConnected(false);
        };
      } catch {
        setWsConnected(false);
      }
    };

    connect();

    return () => {
      closedByCleanup = true;
      setWsConnected(false);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (syncDebounceRef.current) window.clearTimeout(syncDebounceRef.current);
      if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        try {
          ws.close();
        } catch {}
      }
    };
  }, [sessionToken, syncBootstrap]);

  const fetchRosterDirectory: EcoContextType['fetchRosterDirectory'] = useCallback(
    async (params = {}) => {
      try {
        const q = new URLSearchParams();
        if (params.region) q.set('region', params.region);
        if (params.district) q.set('district', params.district);
        if (params.schoolId) q.set('schoolId', params.schoolId);
        const suffix = q.toString() ? `?${q.toString()}` : '';
        const res = await apiFetch(`/api/roster/directory${suffix}`);
        const data = await res.json();
        if (!res.ok || !data.success) return null;
        return data as RosterDirectoryResponse;
      } catch {
        return null;
      }
    },
    [apiFetch]
  );

  const fetchDistrictUserGrowth: EcoContextType['fetchDistrictUserGrowth'] = useCallback(async () => {
    try {
      const res = await apiFetch('/api/leaderboards/district-user-growth');
      const data = await res.json();
      if (res.status === 403) {
        return {
          success: false,
          forbidden: true,
          error: data.error || "Bu reyting faqat Tuman Koordinatorlari va Super Admin uchun ko'rinadi.",
        };
      }
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || "Ma'lumot yuklanmadi" };
      }
      return { success: true, data: data as DistrictUserGrowthResponse };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Tarmoq xatoligi' };
    }
  }, [apiFetch]);

  const fetchChatThreads: EcoContextType['fetchChatThreads'] = useCallback(async () => {
    try {
      const res = await apiFetch('/api/chat/threads');
      const data = await res.json();
      if (!res.ok || !data.success) return [];
      return (data.threads || []) as ChatThreadSummary[];
    } catch {
      return [];
    }
  }, [apiFetch]);

  const fetchChatMessages: EcoContextType['fetchChatMessages'] = useCallback(
    async (channelId) => {
      try {
        const res = await apiFetch(`/api/chat/messages?channelId=${encodeURIComponent(channelId)}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          return { success: false, messages: [], error: data.error || 'Xabarlar yuklanmadi' };
        }
        return { success: true, messages: (data.messages || []) as EcoChatMessage[] };
      } catch (err: any) {
        return { success: false, messages: [], error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch]
  );

  const sendChatMessage: EcoContextType['sendChatMessage'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/chat/messages', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          if (data?.error) showNotification(data.error, 'warning');
          return {
            success: false,
            code: data?.code,
            error: data?.error || 'Xabar yuborilmadi',
          };
        }
        return { success: true, message: data.message as EcoChatMessage };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification]
  );

  const fetchChatPermissions: EcoContextType['fetchChatPermissions'] = useCallback(async () => {
    try {
      const res = await apiFetch('/api/chat/permissions');
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, allowStudentMessages: true, permissions: [] };
      }
      return {
        success: true,
        allowStudentMessages: data.allowStudentMessages !== false,
        permissions: (data.permissions || []) as ChatPermissionRequest[],
      };
    } catch {
      return { success: false, allowStudentMessages: true, permissions: [] };
    }
  }, [apiFetch]);

  const requestChatPermission: EcoContextType['requestChatPermission'] = useCallback(
    async (targetUid, note) => {
      try {
        const res = await apiFetch('/api/chat/permissions/request', {
          method: 'POST',
          body: JSON.stringify({ targetUid, note }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || "Ruxsat so'rovi yuborilmadi", 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        showNotification(
          data.alreadyExists
            ? 'Ruxsat so‘rovi allaqachon yuborilgan'
            : 'Suhbatlashish uchun ruxsat so‘rovi yuborildi!',
          'success'
        );
        return { success: true, permission: data.permission as ChatPermissionRequest };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification]
  );

  const respondChatPermission: EcoContextType['respondChatPermission'] = useCallback(
    async (permId, action) => {
      try {
        const res = await apiFetch(`/api/chat/permissions/${encodeURIComponent(permId)}/respond`, {
          method: 'POST',
          body: JSON.stringify({ action }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Javob saqlanmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        showNotification(
          action === 'approve'
            ? 'Suhbat ruxsati tasdiqlandi!'
            : action === 'block'
            ? 'Foydalanuvchi bloklandi'
            : 'So‘rov rad etildi',
          action === 'approve' ? 'success' : 'info'
        );
        return { success: true, permission: data.permission as ChatPermissionRequest };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification]
  );

  const updateChatSettings: EcoContextType['updateChatSettings'] = useCallback(
    async (allowStudentMessages) => {
      try {
        const res = await apiFetch('/api/chat/settings', {
          method: 'POST',
          body: JSON.stringify({ allowStudentMessages }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Sozlama saqlanmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        setUser(prev => ({ ...prev, allowStudentMessages: Boolean(data.allowStudentMessages) }));
        showNotification(
          data.allowStudentMessages
            ? "O'quvchilardan ruxsat so'rovlarini qabul qilish yoqildi"
            : "O'quvchilardan xabar qabul qilish o'chirildi",
          'info'
        );
        return { success: true, allowStudentMessages: Boolean(data.allowStudentMessages) };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification]
  );

  const fetchStudentRatingsCabinet: EcoContextType['fetchStudentRatingsCabinet'] = useCallback(
    async (params = {}) => {
      try {
        const q = new URLSearchParams();
        if (params.schoolId) q.set('schoolId', params.schoolId);
        if (params.region) q.set('region', params.region);
        if (params.district) q.set('district', params.district);
        const suffix = q.toString() ? `?${q.toString()}` : '';
        const res = await apiFetch(`/api/student-ratings/cabinet${suffix}`);
        const data = await res.json();
        if (!res.ok || !data.success) return null;
        return data as StudentRatingsCabinetResponse;
      } catch {
        return null;
      }
    },
    [apiFetch]
  );

  const fetchStudentRatingsManage: EcoContextType['fetchStudentRatingsManage'] = useCallback(
    async (params = {}) => {
      try {
        const q = new URLSearchParams();
        if (params.schoolId) q.set('schoolId', params.schoolId);
        if (params.region) q.set('region', params.region);
        if (params.district) q.set('district', params.district);
        const suffix = q.toString() ? `?${q.toString()}` : '';
        const res = await apiFetch(`/api/student-ratings/manage${suffix}`);
        const data = await res.json();
        if (!res.ok || !data.success) return null;
        return data as StudentRatingsManageResponse;
      } catch {
        return null;
      }
    },
    [apiFetch]
  );

  const updateSchoolStudentRatingConfig: EcoContextType['updateSchoolStudentRatingConfig'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/student-ratings/school/config', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Maktab reyting sozlamasi saqlanmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification(
          typeof payload.enabled === 'boolean'
            ? payload.enabled
              ? 'Maktab o‘quvchilar reytingi jonli rejimda yoqildi!'
              : 'Maktab o‘quvchilar reytingi o‘chirildi'
            : 'Maktab reyting sozlamalari saqlandi!',
          'success'
        );
        return { success: true, school: data.school };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const updateDistrictStudentRatingConfig: EcoContextType['updateDistrictStudentRatingConfig'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/student-ratings/district/config', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Tuman reyting sozlamasi saqlanmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification(
          typeof payload.enabled === 'boolean'
            ? payload.enabled
              ? 'Tuman o‘quvchilar oylik reytingi jonli rejimda yoqildi!'
              : 'Tuman o‘quvchilar oylik reytingi o‘chirildi'
            : 'Tuman reyting sozlamalari saqlandi!',
          'success'
        );
        return { success: true, district: data.district };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const awardSchoolTop1Student: EcoContextType['awardSchoolTop1Student'] = useCallback(
    async (params = {}) => {
      try {
        const res = await apiFetch('/api/student-ratings/school/award-top1', {
          method: 'POST',
          body: JSON.stringify(params),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Taqdirlash bajarilmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        await syncBootstrap();
        triggerConfetti();
        showNotification("Maktabning eng faol 1-o'rin o'quvchisi taqdirlandi!", 'success');
        return { success: true, award: data.award, school: data.school };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const awardDistrictTop3Students: EcoContextType['awardDistrictTop3Students'] = useCallback(
    async (params = {}) => {
      try {
        const res = await apiFetch('/api/student-ratings/district/award-top3', {
          method: 'POST',
          body: JSON.stringify(params),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showNotification(data.error || 'Taqdirlash bajarilmadi', 'warning');
          return { success: false, error: data.error || 'Xatolik' };
        }
        await syncBootstrap();
        triggerConfetti();
        showNotification("Tuman oylik reytingi TOP-3 o'quvchilari taqdirlandi!", 'success');
        return { success: true, award: data.award, district: data.district };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap, triggerConfetti]
  );

  const updateDistrictSchool: EcoContextType['updateDistrictSchool'] = useCallback(
    async (schoolId, updates) => {
      try {
        const res = await apiFetch(`/api/schools/${schoolId}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Maktab yangilanmadi', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification("Maktab ma'lumotlari saqlandi!", 'success');
        return { success: true, school: data.school };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const updateDistrictStudent: EcoContextType['updateDistrictStudent'] = useCallback(
    async (uid, updates) => {
      try {
        const res = await apiFetch(`/api/district/students/${uid}`, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "O'quvchi ma'lumotlari saqlanmadi", 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification("O'quvchi ma'lumotlari yangilandi!", 'success');
        return { success: true };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const updateDistrictAmbassadorStatus: EcoContextType['updateDistrictAmbassadorStatus'] = useCallback(
    async (ambassadorId, status, reason) => {
      try {
        const res = await apiFetch(`/api/district/ambassadors/${ambassadorId}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status, reason }),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "Eko-Elchi holati o'zgarmadi", 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification('Eko-Elchi holati yangilandi!', 'success');
        return { success: true };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const manageDistrictCaptain: EcoContextType['manageDistrictCaptain'] = useCallback(
    async (uid, payload) => {
      try {
        const res = await apiFetch(`/api/district/captains/${uid}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Maktab sardori amali bajarilmadi', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification(
          payload.action === 'reassign'
            ? 'Maktab sardori yangi maktabga biriktirildi!'
            : 'Maktab sardori vakolati olib tashlandi',
          'success'
        );
        return { success: true };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const performDistrictReportAction: EcoContextType['performDistrictReportAction'] = useCallback(
    async (reportId, action, payload = {}) => {
      try {
        const res = await apiFetch(`/api/district/reports/${reportId}/action`, {
          method: 'POST',
          body: JSON.stringify({ action, ...payload }),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Hisobot amali bajarilmadi', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification('Ekologik hisobot holati yangilandi!', 'success');
        return { success: true, report: data.report };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const reviewDistrictMedia: EcoContextType['reviewDistrictMedia'] = useCallback(
    async (submissionId, decision, moderatorNote, customCoins) => {
      try {
        const res = await apiFetch(`/api/district/media/${submissionId}/review`, {
          method: 'POST',
          body: JSON.stringify({ decision, moderatorNote, customCoins }),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Eko-media tekshirilmadi', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification('Eko-media qarori saqlandi!', 'success');
        return { success: true };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const sendDistrictAnnouncement: EcoContextType['sendDistrictAnnouncement'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/district/announcements', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "E'lon yuborilmadi", 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification(
          `E'lon ${data.announcement?.recipientsCount || 0} nafar ishtirokchiga yuborildi!`,
          'success'
        );
        return { success: true, announcement: data.announcement };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const fetchDistrictAuditLogs: EcoContextType['fetchDistrictAuditLogs'] = useCallback(async () => {
    try {
      const res = await apiFetch('/api/district/audit-logs');
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) return [];
      return (data.logs || []) as AuditLog[];
    } catch {
      return [];
    }
  }, [apiFetch]);

  const fetchRegionalCommandSummary: EcoContextType['fetchRegionalCommandSummary'] = useCallback(
    async (region) => {
      try {
        const q = region ? `?region=${encodeURIComponent(region)}` : '';
        const res = await apiFetch(`/api/regional/command-summary${q}`);
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) return null;
        return data as RegionalCommandSummaryResponse;
      } catch {
        return null;
      }
    },
    [apiFetch]
  );

  const manageRegionalCoordinator: EcoContextType['manageRegionalCoordinator'] = useCallback(
    async (uid, payload) => {
      try {
        const res = await apiFetch(`/api/regional/coordinators/${uid}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Koordinator amali bajarilmadi', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification('Koordinator vakolati yangilandi!', 'success');
        return { success: true };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const dispatchRegionalReport: EcoContextType['dispatchRegionalReport'] = useCallback(
    async (reportId, action, payload = {}) => {
      try {
        const res = await apiFetch(`/api/regional/reports/${reportId}/dispatch`, {
          method: 'POST',
          body: JSON.stringify({ action, ...payload }),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Ekologik nazorat amali bajarilmadi', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification(
          action === 'dispatch_to_district'
            ? 'Muammo tuman koordinatoriga qayta ishlash uchun yuborildi!'
            : 'Ekologik hisobot holati yangilandi!',
          'success'
        );
        return { success: true, report: data.report };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const fetchRegionalAnnouncements: EcoContextType['fetchRegionalAnnouncements'] = useCallback(async () => {
    try {
      const res = await apiFetch('/api/regional/announcements');
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) return [];
      return (data.announcements || []) as RegionalAnnouncementRecord[];
    } catch {
      return [];
    }
  }, [apiFetch]);

  const sendRegionalAnnouncement: EcoContextType['sendRegionalAnnouncement'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/regional/announcements', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || "E'lon yuborilmadi", 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification(
          `E'lon ${data.announcement?.recipientsCount || 0} nafar ishtirokchiga yuborildi!`,
          'success'
        );
        return { success: true, announcement: data.announcement };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const fetchRegionalAnalytics: EcoContextType['fetchRegionalAnalytics'] = useCallback(
    async (params = {}) => {
      try {
        const qs = new URLSearchParams();
        if (params.period) qs.set('period', params.period);
        if (params.district) qs.set('district', params.district);
        if (params.region) qs.set('region', params.region);
        const query = qs.toString() ? `?${qs.toString()}` : '';
        const res = await apiFetch(`/api/regional/analytics${query}`);
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) return null;
        return data as RegionalAnalyticsPeriodResponse;
      } catch {
        return null;
      }
    },
    [apiFetch]
  );

  const awardRegionalChampionship: EcoContextType['awardRegionalChampionship'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/regional/championship/award', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          showNotification(data?.error || 'Mukofotlashda xatolik', 'warning');
          return { success: false, error: data?.error || 'Xatolik' };
        }
        await syncBootstrap();
        showNotification("Chempionat g'olibi rasman taqdirlandi!", 'success');
        return { success: true, award: data.award };
      } catch (err: any) {
        showNotification(err?.message || 'Tarmoq xatoligi', 'warning');
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, syncBootstrap]
  );

  const askRegionalAiAnalyst: EcoContextType['askRegionalAiAnalyst'] = useCallback(
    async (payload) => {
      try {
        const res = await apiFetch('/api/regional/ai-analyst', {
          method: 'POST',
          body: JSON.stringify(payload),
          timeoutMs: 30000,
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          return { success: false, error: data?.error || 'AI tahlilchi javob bera olmadi' };
        }
        return {
          success: true,
          reply: data.reply,
          modelUsed: data.modelUsed,
          generatedAt: data.generatedAt,
        };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch]
  );

  const updateSiteSettings: EcoContextType['updateSiteSettings'] = useCallback(
    async (nextSettings) => {
      try {
        const merged = mergeSiteSettings(nextSettings);
        const res = await apiFetch('/api/admin/site-settings', {
          method: 'PUT',
          body: JSON.stringify(merged),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          return { success: false, error: data?.error || 'Saqlashda xatolik yuz berdi' };
        }
        const saved = mergeSiteSettings(data.settings);
        setSiteSettings(saved);
        try {
          localStorage.setItem('ecohero_site_settings', JSON.stringify(saved));
        } catch {}
        saveSiteSettingsToFirestore(saved).catch(() => {});
        showNotification('Dizayn va kontent sozlamalari saqlandi!', 'success');
        triggerHaptic('success');
        return { success: true, settings: saved };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Tarmoq xatoligi' };
      }
    },
    [apiFetch, showNotification, triggerHaptic]
  );

  const resetSiteSettings: EcoContextType['resetSiteSettings'] = useCallback(async () => {
    try {
      const res = await apiFetch('/api/admin/site-settings/reset', {
        method: 'POST',
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) {
        return { success: false, error: data?.error || 'Qayta tiklashda xatolik yuz berdi' };
      }
      const restored = mergeSiteSettings(data.settings);
      setSiteSettings(restored);
      setUserThemePresetId(null);
      try {
        localStorage.setItem('ecohero_site_settings', JSON.stringify(restored));
      } catch {}
      saveSiteSettingsToFirestore(restored).catch(() => {});
      showNotification('Sozlamalar standart holatga qaytarildi', 'info');
      triggerHaptic('medium');
      return { success: true, settings: restored };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Tarmoq xatoligi' };
    }
  }, [apiFetch, setUserThemePresetId, showNotification, triggerHaptic]);

  return (
    <EcoContext.Provider
      value={{
        user,
        studentsLeaderboard,
        switchRole,
        roleRequests,
        roleRequestModalOpen,
        targetRequestedRole,
        openRoleRequestModal,
        closeRoleRequestModal,
        submitRoleRequest,
        approveRoleRequest,
        rejectRoleRequest,
        loginUser,
        registerUser,
        loginWithGoogle,
        loginWithTelegramCode,
        createTelegramLinkToken,
        logoutUser,
        authModalOpen,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => setAuthModalOpen(false),
        reports,
        addReport,
        updateReportStatus,
        upvoteReport,
        schools,
        registerSchool,
        ambassadors,
        appointAmbassador,
        shopItems,
        transactions,
        verifyGiftSubscriptions,
        redeemShopItem,
        shopOrders,
        updateShopOrderStatus,
        checkVoucherCode,
        verifyAndForwardVoucher,
        startAdWatch,
        claimAdWatchReward,
        auditLogs,
        notifications,
        markNotificationRead,
        theme,
        toggleTheme,
        activeTab,
        setActiveTab,
        ratingIntent,
        openRatingTier,
        clearRatingIntent,
        isTelegramMiniApp,
        triggerHaptic,
        referrals,
        claimReferral,
        broadcasts,
        sendTelegramNotification,
        sendBroadcastAnnouncement,
        partners,
        sponsorshipProjects,
        sponsorshipProposals,
        submitSponsorshipProposal,
        updateProposalStatus,
        createSponsorshipProject,
        ecoAds,
        adWatchState,
        userAdState,
        checkSmartShopAd,
        verifyAdSubscription,
        recheckAdSubscriptions,
        createEcoAd,
        updateEcoAdStatus,
        recordAdImpression,
        recordAdClick,
        isOnboarded: Boolean(user.isOnboarded),
        onboardingModalOpen,
        openOnboardingModal,
        closeOnboardingModal,
        editProfileModalOpen,
        openEditProfileModal,
        closeEditProfileModal,
        completeOnboarding,
        updateUserProfile,
        claimDailyQuizReward,
        claimDailyStreakReward,
        monthlyWheelStatus:
          monthlyWheelStatus ||
          computeMonthlyWheelStatus(
            {
              monthlyStreakDates: user.monthlyStreakDates,
              monthlyWheelSpins: user.monthlyWheelSpins,
              lastStreakClaimDate: user.lastStreakClaimDate,
              storedStreakDays: user.streakDays ?? user.activityStats?.streakDays ?? 0,
            },
            serverDateKey
          ),
        spinMonthlyWheel,
        serverDateKey,
        dailyStreakModalOpen,
        openDailyStreakModal,
        closeDailyStreakModal,
        syncBootstrap,
        bootstrapReady,
        startupProgress: (() => {
          if (bootstrapReady) return 100;
          let pct = 22;
          if (firebaseAuthReady) pct += 22;
          if (telegramAuthReady) pct += 14;
          if (criticalServerDone) pct += 24;
          if (criticalFirestoreDone) pct += 14;
          return Math.min(96, pct);
        })(),
        updateShopItemPriceAndStock,
        updateShopItem,
        createShopItem,
        notification,
        showNotification,
        clearNotification,
        triggerConfetti,
        competitionScores,
        competitionPeriods,
        championshipResults,
        certificates,
        isOnline,
        isServerConnected,
        isCheckingConnection,
        checkServerHealth,
        isSuperAdmin: Boolean(isSuperAdminUser),
        sessionToken,
        apiFetch,
        registrationApplications,
        submitApplication,
        reviewApplication,
        manageUserRole,
        mediaSubmissions,
        uploadMediaFile,
        submitEcoMedia,
        moderateEcoMedia,
        ecoTasks,
        createEcoTask,
        updateEcoTask,
        advanceReportWorkflow,
        rewardSettings,
        updateRewardSettings,
        adjustUserCoins,
        analytics,
        fetchAnalytics,
        fetchLeaderboard,
        homePosts,
        monthlyAwards,
        appointAmbassadorHierarchical,
        appointSchoolCaptain,
        appointDistrictCoordinator,
        appointRegionalCoordinator,
        fetchDistrictLeaderboardDetails,
        awardMonthlyTop3,
        createHomePost,
        updateHomePost,
        deleteHomePost,
        wsConnected,
        liveSyncVersion,
        subscribeChatEvents,
        fetchRosterDirectory,
        fetchDistrictUserGrowth,
        updateDistrictSchool,
        updateDistrictStudent,
        updateDistrictAmbassadorStatus,
        manageDistrictCaptain,
        performDistrictReportAction,
        reviewDistrictMedia,
        sendDistrictAnnouncement,
        fetchDistrictAuditLogs,
        fetchRegionalCommandSummary,
        manageRegionalCoordinator,
        dispatchRegionalReport,
        fetchRegionalAnnouncements,
        sendRegionalAnnouncement,
        fetchRegionalAnalytics,
        awardRegionalChampionship,
        askRegionalAiAnalyst,
        fetchChatThreads,
        fetchChatMessages,
        sendChatMessage,
        fetchChatPermissions,
        requestChatPermission,
        respondChatPermission,
        updateChatSettings,
        liveMetrics,
        ecoMissions,
        missionSubmissions,
        missionCompletions,
        botUsername,
        verifiedReferralsCount,
        dailyMissions,
        dailyMissionSubmissions,
        dailyMissionCompletions,
        adminIntent,
        clearAdminIntent,
        openMissionInTab,
        createDailyMission,
        deleteDailyMission,
        clearDailyMissions,
        submitDailyMission,
        reviewDailyMissionSubmission,
        editReport,
        deleteReport,
        schoolReportAction,
        resolveReportWithAiVerification,
        updateEcoAd,
        deleteEcoAd,
        deleteShopItem,
        createMission,
        updateMission,
        deleteMission,
        fetchMissionAdminDetail,
        checkMissionBotAdmin,
        startQuizSession,
        submitQuizAnswer,
        reportQuizViolation,
        submitMission,
        parseQuizFromText,
        reviewMissionSubmission,
        fetchStudentRatingsCabinet,
        fetchStudentRatingsManage,
        updateSchoolStudentRatingConfig,
        updateDistrictStudentRatingConfig,
        awardSchoolTop1Student,
        awardDistrictTop3Students,
        weeklyChallenge,
        schoolTeamMission,
        championshipMeta,
        joinWeeklyChallenge,
        claimWeeklyChallenge,
        fetchChampionshipLive,
        fetchCaptainAwards,
        proposeCaptainAward,
        reviewCaptainAward,
        notifyCaptainAward,
        activeSessions,
        linkedAccounts,
        rolePermissions,
        roleSwitcherOpen,
        openRoleSwitcher,
        closeRoleSwitcher,
        profileSettingsOpen,
        profileSettingsInitialSection,
        openProfileSettings,
        closeProfileSettings,
        fetchActiveSessions,
        revokeSession,
        linkGoogleAccount,
        linkTelegramMiniApp,
        requestPhoneOtp,
        verifyPhoneOtp,
        siteSettings,
        language,
        setLanguage,
        t,
        userThemePresetId,
        setUserThemePresetId,
        resolvedThemeId,
        updateSiteSettings,
        resetSiteSettings,
        resolveSiteImage,
        refreshBootstrap: () => syncBootstrap(),
      }}
    >
      {children}
    </EcoContext.Provider>
  );
};

export const useEco = () => {
  const context = useContext(EcoContext);
  if (!context) {
    throw new Error('useEco must be used within an EcoProvider');
  }
  return context;
};
