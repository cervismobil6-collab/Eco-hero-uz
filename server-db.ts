import fs from 'fs';
import path from 'path';
import { calculateLevelFromXp } from './src/utils/level';
import { SiteSettingsConfig, SiteThemeId, NationalPatternId } from './src/types/eco';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from './src/config/siteSettingsDefaults';

export interface RewardSettingsRecord {
  id: string;
  welcomeBonus: number;
  dailyQuiz: number;
  referralInviter: number;
  referralInvitee: number;
  awarenessPost: number;
  wasteSorting: number;
  treeCareWatering: number;
  treePlanting: number;
  gardenProject: number;
  environmentalCampaign: number;
  schoolImprovement: number;
  problemVerified: number;
  problemResolved: number;
  ambassadorTaskBonus: number;
  duplicateWindowHours: number;
  updatedAt: string;
  updatedBy: string;
}

export interface SchoolStudentRatingConfig {
  schoolId: string;
  schoolName: string;
  region: string;
  district: string;
  enabled: boolean;
  minMembersThreshold: number;
  monthlyPrizeTitle: string;
  bonusCoins: number;
  activatedAt?: string;
  activatedByUid?: string;
  updatedAt: string;
}

export interface DistrictStudentRatingConfig {
  key: string;
  region: string;
  district: string;
  enabled: boolean;
  minMembersThreshold: number;
  top1Prize: string;
  top2Prize: string;
  top3Prize: string;
  bonuses: [number, number, number];
  activatedAt?: string;
  activatedByUid?: string;
  updatedAt: string;
}

export interface SchoolCaptainAwardRecord {
  id: string;
  stage: 'district' | 'regional' | 'national';
  periodKey: string;
  periodLabel: string;
  region: string;
  district: string;
  schoolId: string;
  schoolName: string;
  rank: 1 | 2 | 3;
  realScore: number;
  captainUid: string;
  captainName: string;
  captainEmail?: string;
  captainTelegramId?: string;
  prizeTitle: string;
  bonusCoins: number;
  bonusXp: number;
  badgeTitle: string;
  promoCode: string;
  note?: string;
  status: 'pending_super_admin' | 'approved' | 'rejected';
  proposedByUid: string;
  proposedByName: string;
  proposedByRole: string;
  proposedAt: string;
  reviewedByUid?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  credited?: boolean;
  notifiedCount?: number;
  lastNotifiedAt?: string;
}

export interface UserAdSubscriptionEntry {
  adId: string;
  channelHandle: string;
  isSubscribed: boolean;
  memberStatus?: string;
  subscribedAt?: string;
  unsubscribedAt?: string;
  lastCheckedAt: string;
}

export interface UserAdImpressionEntry {
  adId: string;
  shownAt: string;
}

export interface UserAdPerAdStat {
  shownCount: number;
  lastShownAt: string;
}

export interface UserAdStateRecord {
  userId: string;
  lastShownAdId: string | null;
  lastShownAt: string | null;
  nextAdId: string | null;
  totalShownCount: number;
  impressionHistory: UserAdImpressionEntry[];
  perAdStats: Record<string, UserAdPerAdStat>;
  subscriptions: Record<string, UserAdSubscriptionEntry>;
  updatedAt: string;
}

export interface UnifiedDatabase {
  users: Record<string, any>;
  schools: any[];
  reports: any[];
  ambassadors: any[];
  roleRequests: any[];
  registrationApplications: any[];
  mediaSubmissions: any[];
  ecoTasks: any[];
  rewardSettings: RewardSettingsRecord;
  siteSettings?: SiteSettingsConfig;
  shopItems: any[];
  shopOrders: any[];
  transactions: any[];
  partners: any[];
  sponsorshipProjects: any[];
  sponsorshipProposals: any[];
  ecoAds: any[];
  referrals: any[];
  broadcasts: any[];
  auditLogs: any[];
  notifications: any[];
  mapLayers?: any[];
  homePosts: any[];
  monthlyAwards: any[];
  schoolCaptainAwards: SchoolCaptainAwardRecord[];
  ratingConfigs: {
    schoolRatings: Record<string, SchoolStudentRatingConfig>;
    districtStudentRatings: Record<string, DistrictStudentRatingConfig>;
  };
  studentMonthlyAwards: any[];
  chatMessages: any[];
  chatPermissions: any[];
  adRewardClaims: { id: string; userId: string; adId: string; amount: number; claimedAt: string }[];
  userAdStates: Record<string, UserAdStateRecord>;
  ecoMissions: any[];
  missionSubmissions: any[];
  missionCompletions: Record<string, string[]>;
  dailyMissions: any[];
  dailyMissionSubmissions: any[];
  dailyMissionCompletions: Record<string, string[]>;
  botStarters: Record<
    string,
    {
      chatId: string;
      username?: string;
      firstName?: string;
      startedAt: string;
      lastSeenAt?: string;
      firstTimeRefEligible?: boolean;
      firstTimeRefCode?: string;
    }
  >;
  deletedIds: string[];
  weeklyChallenge: {
    weekKey: string;
    title: string;
    description: string;
    targetActions: number;
    rewardCoins: number;
    participants: Record<string, { uid: string; fullName: string; schoolId?: string; progress: number; joinedAt: string; claimed?: boolean }>;
  };
  registrationSessions: Record<string, any>;
  dailyQuizClaims: Record<string, string>; // key: uid -> YYYY-MM-DD
  dailyStreakClaims?: Record<string, string>; // key: uid -> YYYY-MM-DD (Asia/Tashkent)
  monthlyWheelSpins?: Record<string, Record<string, any>>; // key: uid -> YYYY-MM -> spinRecord
  rewardIdempotency?: Record<string, { type: 'streak' | 'wheel'; uid: string; dateOrMonthKey: string; response: any; createdAt: string }>;
  quizSessions?: Record<string, any>;
  quizDailyAttempts?: Record<string, Record<string, number>>;
  qrEcoScans: any[];
  schoolDuels: any[];
  certificates: any[];
  uidAliases: Record<string, string>;
  userRoles: Record<string, { uid: string; roles: string[]; activeRole: string; updatedAt: string }>;
  linkedAccounts: Record<string, any[]>;
  activeSessions: Record<string, any[]>;
  phoneOtps: Record<
    string,
    {
      phoneKey: string;
      phoneNumber: string;
      codeHash: string;
      uid?: string;
      targetAction: 'login' | 'link';
      channel: 'telegram' | 'web';
      createdAt: string;
      expiresAt: string;
      attempts: number;
    }
  >;
  telegramLinkTokens: Record<
    string,
    { code: string; uid: string; createdAt: string; expiresAt: string }
  >;
  telegramLoginTokens: Record<
    string,
    {
      token: string;
      code: string;
      uid: string;
      telegramId: string;
      createdAt: string;
      expiresAt: string;
    }
  >;
  meta: {
    version: number;
    updatedAt: string;
    lastTelegramUpdateId?: number;
    purgedDemoDataV2?: boolean;
    botProfileLastSyncedAt?: string;
    botProfilePackVersion?: string;
    botProfileLastResults?: Record<string, any>;
    indexNowLastPingAt?: string;
    indexNowResults?: Record<string, any>;
    botCatalogSubmissions?: Record<
      string,
      { submitted: boolean; submittedAt?: string; updatedBy?: string; note?: string }
    >;
  };
}

export function getPersistentDataDir(): string {
  const raw = String(process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || '').trim();
  if (!raw) return process.cwd();
  const resolved = path.resolve(raw);
  try {
    fs.mkdirSync(resolved, { recursive: true });
    return resolved;
  } catch (err: any) {
    console.error(`[CentralDB ENV ERROR] Could not create DATA_DIR (${resolved}):`, err?.message || err);
    return process.cwd();
  }
}

const DATA_ROOT_DIR = getPersistentDataDir();
const UNIFIED_DB_PATH = path.join(DATA_ROOT_DIR, 'server-unified-db.json');
const UNIFIED_DB_BACKUP_PATH = path.join(DATA_ROOT_DIR, 'server-unified-db.backup.json');
const UNIFIED_DB_SNAPSHOTS_DIR = path.join(DATA_ROOT_DIR, 'db-backups');
const UNIFIED_DB_NONEMPTY_PATH = path.join(UNIFIED_DB_SNAPSHOTS_DIR, 'snapshot-latest-nonempty.json');
const LEGACY_USERS_FILE = path.join(process.cwd(), 'registered-users.json');
const LEGACY_ROLE_REQUESTS_FILE = path.join(process.cwd(), 'role-requests.json');
const LEGACY_SESSIONS_FILE = path.join(process.cwd(), 'server-registration-sessions.json');

const REGION_COORDS: Record<string, { lat: number; lng: number }> = {
  "Toshkent shahri": { lat: 41.3111, lng: 69.2797 },
  "Toshkent viloyati": { lat: 41.05, lng: 69.35 },
  "Samarqand viloyati": { lat: 39.6542, lng: 66.9597 },
  "Farg'ona viloyati": { lat: 40.3864, lng: 71.7864 },
  "Andijon viloyati": { lat: 40.7821, lng: 72.3442 },
  "Namangan viloyati": { lat: 40.9983, lng: 71.6726 },
  "Buxoro viloyati": { lat: 39.7747, lng: 64.4286 },
  "Xorazm viloyati": { lat: 41.5503, lng: 60.6314 },
  "Qashqadaryo viloyati": { lat: 38.86, lng: 65.79 },
  "Surxondaryo viloyati": { lat: 37.2242, lng: 67.2783 },
  "Navoiy viloyati": { lat: 40.0844, lng: 65.3792 },
  "Jizzax viloyati": { lat: 40.1158, lng: 67.8422 },
  "Sirdaryo viloyati": { lat: 40.4915, lng: 68.7811 },
  "Qoraqalpog'iston Respublikasi": { lat: 42.4531, lng: 59.6103 },
};

const SCHOOL_CAMPUS_GALLERY = [
  "/assets/schools/tashkent_campus.jpg",
  "/assets/schools/samarkand_campus.jpg",
  "/assets/schools/fergana_campus.jpg",
  "/assets/schools/bukhara_campus.jpg",
  "/assets/schools/eco_courtyard.jpg",
];

function pickCampusPhotos(school: any): { logoUrl: string; verifiedPhotos: string[] } {
  const id = String(school?.id || "");
  const region = String(school?.region || "").toLowerCase();
  let primary = SCHOOL_CAMPUS_GALLERY[0];

  if (id.includes("samarkand") || region.includes("samarqand")) {
    primary = "/assets/schools/samarkand_campus.jpg";
  } else if (id.includes("margilan") || region.includes("farg") || region.includes("andijon") || region.includes("namangan")) {
    primary = "/assets/schools/fergana_campus.jpg";
  } else if (id.includes("bukhara") || region.includes("buxoro") || region.includes("xorazm") || region.includes("navoiy")) {
    primary = "/assets/schools/bukhara_campus.jpg";
  } else if (id.includes("urgench")) {
    primary = "/assets/schools/eco_courtyard.jpg";
  }

  const existingLogo = String(school?.logoUrl || "").trim();
  const useExistingLogo =
    existingLogo.length > 0 &&
    !existingLogo.includes("w=150") &&
    (existingLogo.startsWith("/assets/") || existingLogo.startsWith("/uploads/") || existingLogo.startsWith("https://"));

  const logoUrl = useExistingLogo ? existingLogo : primary;
  const existingVerified = Array.isArray(school?.verifiedPhotos)
    ? school.verifiedPhotos.filter(
        (u: any) => typeof u === "string" && u.trim().length > 0 && !u.includes("w=150")
      )
    : [];

  const verifiedPhotos =
    existingVerified.length > 0
      ? Array.from(new Set([logoUrl, ...existingVerified]))
      : Array.from(new Set([logoUrl, "/assets/schools/eco_courtyard.jpg"]));

  return { logoUrl, verifiedPhotos };
}

function enrichSchoolProfile(school: any): any {
  if (!school || typeof school !== "object") return school;
  const { logoUrl, verifiedPhotos } = pickCampusPhotos(school);
  const trees = Number(school.treesPlanted || 0);
  const cleanups = Number(school.cleanupsCompleted || 0);
  const coins = Number(school.totalCoins || 0);
  const computedGreen =
    typeof school.greenAreaSqm === "number" && school.greenAreaSqm > 0
      ? school.greenAreaSqm
      : Math.max(480, Math.round(trees * 7.5 + cleanups * 25 + 450));
  const computedEnvScore =
    typeof school.environmentalScore === "number" && school.environmentalScore > 0
      ? school.environmentalScore
      : Math.min(100, Math.max(38, Math.round(trees * 0.1 + cleanups * 0.9 + coins / 1200 + 22)));
  const address =
    typeof school.address === "string" && school.address.trim().length > 0
      ? school.address.trim()
      : `${school.district || "Markaz"}, ${school.region || "O'zbekiston"}`;

  return {
    ...school,
    logoUrl,
    verifiedPhotos,
    address,
    greenAreaSqm: computedGreen,
    environmentalScore: computedEnvScore,
  };
}

const SEED_SCHOOLS: any[] = [];

const SEED_REPORTS: any[] = [];

const SEED_AMBASSADORS: any[] = [];

const SEED_SHOP_ITEMS = [
  {
    id: "shop_phone_01",
    title: "Samsung Galaxy Smartfon (Eko-Ta'lim Nashri)",
    description: "Ekologik monitoring va o'quv dasturlari uchun maxsus smartfon. AI kamera orqali chiqindilarni suratga olish va darslarda foydalanish uchun.",
    priceCoins: 13500,
    category: "education",
    stock: 3,
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80",
    sponsorName: "IT Park & Yoshlar Ishlari Agentligi",
    features: ["128GB xotira", "AI foto-monitoring", "1 yil kafolat"],
  },
  {
    id: "shop_tablet_02",
    title: "Lenovo Tab Eko-Planshet 10.1 dyuym",
    description: "Elektron darsliklar, eko-loyihalar taqdimoti va onlayn ta'lim uchun zamonaviy yupqa planshet.",
    priceCoins: 10500,
    category: "education",
    stock: 4,
    imageUrl: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80",
    sponsorName: "Raqamli Texnologiyalar Vazirligi",
    features: ["10.1' IPS ekran", "Stilus bilan ishlash", "Qalin g'ilof sovg'a"],
  },
  {
    id: "shop_bike_03",
    title: "Trinx Tog' va Shahar Sport Velosipedi",
    description: "Ekologik toza transport tarafdorlari uchun chidamli alyuminiy ramali, 21 tezlikli zamonaviy velosiped.",
    priceCoins: 8200,
    category: "accessories",
    stock: 5,
    imageUrl: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80",
    sponsorName: "Ekologiya va Iqlim O'zgarishi Vazirligi",
    features: ["Alyuminiy korpus", "Diskli tormoz", "Quyoshli chiroq kiritilgan"],
  },
  {
    id: "shop_anc_04",
    title: "Sony / JBL Simsiz Shovqinsiz Quloqchin (ANC)",
    description: "Dars qilish va audio-kitoblar tinglash uchun shovqinni to'suvchi (Active Noise Cancellation) simsiz naushnik.",
    priceCoins: 4200,
    category: "accessories",
    stock: 8,
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
    sponsorName: "Sanfa Eko Mahsulotlari",
    features: ["35 soat quvvat", "ANC faol shovqin to'sish", "Ergonomik qulaylik"],
  },
  {
    id: "shop_tg_prem_05",
    title: "Telegram Premium 1 yillik rasmiy obunasi",
    description: "Katta hajmli ekologik foto-hisobotlar va videolarni tez yuklash uchun rasmiy Telegram Premium yillik obunasi.",
    priceCoins: 2200,
    category: "education",
    stock: 25,
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    sponsorName: "ECO HERO Jamg'armasi",
    features: ["12 oylik obuna", "4GB gacha fayl yuborish", "Yulduzcha statusi"],
  },
  {
    id: "shop_books_06",
    title: "'Jadidlar va Milliy Meros' 10 jildlik sara kitoblar to'plami",
    description: "O'zbekiston yoshlari uchun sara tarixiy, badiiy va ilmiy kitoblardan iborat maxsus nashr to'plami.",
    priceCoins: 1850,
    category: "education",
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80",
    sponsorName: "Asaxiy Books & Yoshlar Ittifoqi",
    features: ["10 ta sara jild", "Qattiq muqova", "Eko-qutida taqdim etiladi"],
  },
  {
    id: "shop_solar_helm_07",
    title: "Quyosh panelli velo-ekipirovka & Eko-Dubulg'a",
    description: "Xavfsiz velosiped haydash uchun yorug'lik qaytaruvchi va avtomatik miltillovchi quyosh quvvatli dubulg'a.",
    priceCoins: 1600,
    category: "accessories",
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80",
    sponsorName: "Yashil Makon Harakati",
    features: ["Quyosh batareyali", "Zarbaga chidamli", "O'lchami moslanadi"],
  },
  {
    id: "shop_tumbler_08",
    title: "Termo-krujka (Eco Tumbler) 500ml Harorat Sensorli",
    description: "Zanglamaydigan oziq-ovqat po'lati. Qopqog'ida LED harorat ko'rsatkichi. Ichimlikni 12 soat issiq va 24 soat sovuq saqlaydi.",
    priceCoins: 950,
    category: "accessories",
    stock: 35,
    imageUrl: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=600&q=80",
    sponsorName: "Yashil Makon Harakati",
    features: ["LED sensor qopqoq", "Vakuumli izolyatsiya", "ECO HERO logotipi"],
  },
  {
    id: "shop_tree_kit_09",
    title: "'Yashil Makon' Uyda daraxt ko'chatini o'stirish to'plami",
    description: "Biologik parchalanuvchi idish, ozuqaviy tuproq, tomchilatgich va Sharq archasi yoki eman urug'lari.",
    priceCoins: 650,
    category: "eco_home",
    stock: 40,
    imageUrl: "https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=600&q=80",
    sponsorName: "Ekologiya Vazirligi",
    features: ["Maxsus qo'llanma", "Barchasi tabiatdan", "98% unib chiqish kafolati"],
  },
  {
    id: "shop_bag_10",
    title: "ECO HERO Premium Paxta Eko-sumkasi",
    description: "100% tabiiy O'zbek paxtasidan tayyorlangan mustahkam ko'p martalik xarid sumkasi.",
    priceCoins: 500,
    category: "accessories",
    stock: 60,
    imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80",
    sponsorName: "Sanfa Eko Mahsulotlari",
    features: ["100% organik paxta", "15 kg gacha ko'taradi", "Mashinada yuviladi"],
  },
  {
    id: "shop_stationery_11",
    title: "Qayta ishlangan qog'ozdan daftar & urug'li qalamlar",
    description: "Ikkilamchi xomashyodan ishlab chiqarilgan daftar va ishlatib bo'lgach tuproqqa ekiladigan gulli qalam!",
    priceCoins: 380,
    category: "stationery",
    stock: 75,
    imageUrl: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80",
    sponsorName: "UzRecycle Jamg'armasi",
    features: ["80 varaq eko-qog'oz", "Unuvchi urug'li 3 dona qalam"],
  },
  {
    id: "shop_tshirt_12",
    title: "Cheklangan Seriyadagi Organik Eko-Futbolka",
    description: "ECO HERO eksklyuziv ramzi tushirilgan, bo'yoqlari tabiiy o'simlik ekstraktidan olingan futbolka.",
    priceCoins: 850,
    category: "accessories",
    stock: 0,
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80",
    sponsorName: "Sanfa Eko Mahsulotlari",
    features: ["100% organik paxta", "Cheklangan sonli nashr"],
  },
];

const SEED_PARTNERS = [
  {
    id: "part_01",
    name: "Ekologiya, atrof-muhitni muhofaza qilish va iqlim o'zgarishi vazirligi",
    category: "Davlat organi",
    logoText: "EKOLOGIYA",
    logoUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=120&q=80",
    description: "Respublika bo'ylab ekologik nazorat, 'Yashil Makon' dasturini muvofiqlashtirish va yoshlar tashabbuslarini qo'llab-quvvatlash.",
    website: "https://eco.gov.uz",
    projectsSupported: "500+ maktabda 'Yashil Patrul' to'garaklari",
    contactEmail: "info@eco.gov.uz",
    contactPhone: "+998 71 207-07-70",
    contactPerson: "Rustam Ergashev (Bosh mutaxassis)",
    region: "Respublika miqyosida",
    isVerified: true,
    totalDonationUZS: 350000000,
    sponsoredProductsCount: 4,
  },
  {
    id: "part_02",
    name: "Maktabgacha va maktab ta'limi vazirligi",
    category: "Ta'lim",
    logoText: "MAKTAB.UZ",
    logoUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=120&q=80",
    description: "10 000 dan ortiq umumta'lim maktablarida ECO HERO integratsiyasi va ekologik madaniyat darslari.",
    website: "https://uzedu.uz",
    projectsSupported: "Eko-Reyting va Maktab olimpiadalari",
    contactEmail: "aloqa@uzedu.uz",
    contactPhone: "+998 71 202-09-09",
    contactPerson: "Nigora Alimova (Ta'lim bo'limi mudiri)",
    region: "Respublika miqyosida",
    isVerified: true,
    totalDonationUZS: 200000000,
    sponsoredProductsCount: 3,
  },
  {
    id: "part_03",
    name: "Yoshlar ishlari agentligi",
    category: "Yoshlar tashkiloti",
    logoText: "YOSHLAR",
    logoUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=120&q=80",
    description: "Eko-loyihalar uchun grantlar, iqtidorli o'quvchilarga IT va ta'lim vaucherlari ajratish.",
    website: "https://yoshlar.gov.uz",
    projectsSupported: "Har oylik 50 mln so'mlik Eko-Grantlar",
    contactEmail: "grant@yoshlar.gov.uz",
    contactPhone: "+998 71 232-15-20",
    contactPerson: "Bobur Mirzayev (Grantlar koordinatori)",
    region: "Respublika miqyosida",
    isVerified: true,
    totalDonationUZS: 150000000,
    sponsoredProductsCount: 2,
  },
  {
    id: "part_04",
    name: "Sanfa Products & Recycling MCHJ",
    category: "Xususiy sektor",
    logoText: "SANFA",
    logoUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=120&q=80",
    description: "Plastik va qog'oz chiqindilarni qayta ishlash korxonasi, Eco Shop uchun sovg'alar va maktablarga saralash qutilari yetkazib beruvchi.",
    website: "https://sanfa.uz",
    projectsSupported: "Eko-do'kon sovg'alari va 200 ta saralash konteyneri",
    contactEmail: "partners@sanfa.uz",
    contactPhone: "+998 78 140-50-50",
    contactPerson: "Farrux Zokirov (Tijorat direktori)",
    region: "Toshkent shahri",
    isVerified: true,
    totalDonationUZS: 120000000,
    sponsoredProductsCount: 5,
  },
  {
    id: "part_05",
    name: "Green Climate Tech Uzbekistan",
    category: "Yashil texnologiyalar",
    logoText: "G-TECH",
    logoUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=120&q=80",
    description: "Maktablarga mini-quyosh panellari va tomchilatib sug'orish datchiklarini o'rnatuvchi xalqaro loyiha.",
    website: "https://greenclimate.uz",
    projectsSupported: "35 ta maktabda quyosh energiyasi laboratoriyalari",
    contactEmail: "info@greenclimate.uz",
    contactPhone: "+998 71 200-88-22",
    contactPerson: "Dr. Kamol Mahmudov",
    region: "Samarqand & Buxoro viloyatlari",
    isVerified: true,
    totalDonationUZS: 180000000,
    sponsoredProductsCount: 2,
  },
];

const SEED_SPONSORSHIP_PROJECTS = [
  {
    id: "proj_01",
    partnerId: "part_01",
    partnerName: "Ekologiya Vazirligi & Yashil Makon",
    partnerLogoText: "EKOLOGIYA",
    title: "100 000 Tup Daraxt: Maktablar Atrofida Yashil Xiyobonlar",
    description: "Respublikaning 250 ta umumta'lim maktabi hududida mevali va manzarali daraxtzorlar barpo etish, tomchilatib sug'orish quvurlarini o'rnatish.",
    category: "greening",
    targetAmountUZS: 250000000,
    raisedAmountUZS: 210000000,
    inKindItems: "25 000 tup chinor, qayrag'och va sharq archasi ko'chatlari",
    schoolsBenefited: 250,
    treesPlantedOrImpact: "78 400 tup ekildi",
    status: "active",
    startDate: "2026-10-01",
    endDate: "2026-12-15",
    imageUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "proj_02",
    partnerId: "part_04",
    partnerName: "Sanfa Products & Recycling",
    partnerLogoText: "SANFA",
    title: "Toza Maktab: 1 000 ta Chiqindi Saralash Boksini O'rnatish",
    description: "Har bir sinf xonasiga plastik, qog'oz va organik chiqindilar uchun rang-barang eko-bokslar o'rnatish hamda doimiy olib ketish logistikasi.",
    category: "equipment",
    targetAmountUZS: 120000000,
    raisedAmountUZS: 120000000,
    inKindItems: "1 000 dona maxsus eko-konteyner va 50 000 eko-qop",
    schoolsBenefited: 120,
    treesPlantedOrImpact: "45 tonna plastik qayta ishlandi",
    status: "active",
    startDate: "2026-09-15",
    endDate: "2026-12-30",
    imageUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "proj_03",
    partnerId: "part_05",
    partnerName: "Green Climate Tech Uzbekistan",
    partnerLogoText: "G-TECH",
    title: "Quyosh Energiyasi: 30 ta Maktab Eko-Laboratoriyasi",
    description: "Elektr ta'minoti tejamkorligini o'rgatish uchun maktab tomiga mini quyosh panellari o'rnatish va amaliy fizika darslariga integratsiya qilish.",
    category: "solar",
    targetAmountUZS: 180000000,
    raisedAmountUZS: 135000000,
    inKindItems: "30 komplekt quyosh panellari va akkumulyator tizimi",
    schoolsBenefited: 30,
    treesPlantedOrImpact: "Yiliga 12 000 kVt yashil elektr tejami",
    status: "active",
    startDate: "2026-10-10",
    endDate: "2027-03-01",
    imageUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "proj_04",
    partnerId: "part_03",
    partnerName: "Yoshlar Ishlari Agentligi",
    partnerLogoText: "YOSHLAR",
    title: "ECO SHOP: 10 000 ta Yoshlar Sovg'asi va Grantlar",
    description: "Faol eko-o'quvchilar uchun velosipedlar, planshetlar, kitoblar va IT ta'lim vaucherlarini xarid qilish uchun maxsus fond.",
    category: "shop_gifts",
    targetAmountUZS: 150000000,
    raisedAmountUZS: 150000000,
    inKindItems: "150 ta velosiped, 50 ta planshet, 3 000 ta kitob",
    schoolsBenefited: 420,
    treesPlantedOrImpact: "2 400 ta o'quvchi mukofotlandi",
    status: "completed",
    startDate: "2026-08-01",
    endDate: "2026-10-31",
    imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
  },
];

const SEED_SPONSORSHIP_PROPOSALS = [
  {
    id: "prop_01",
    companyName: "Artel Electronics MCHJ",
    contactPerson: "Umid Vohidov",
    contactEmail: "csr@artelgroup.org",
    contactPhone: "+998 71 202-22-20",
    sponsorshipType: "products",
    productDescription: "100 ta energiya tejovchi suv dispenserlari va filtrlar",
    targetSchoolsOrRegions: "Toshkent shahri va Toshkent viloyati maktablari",
    proposalDetails: "Maktablarda bir martalik plastik butilkalarni kamaytirish maqsadida toza ichimlik suvi dispenserlarini o'rnatib bermoqchimiz.",
    status: "approved",
    submittedAt: "2026-11-02T11:00:00Z",
    reviewedBy: "Super Admin",
    reviewedAt: "2026-11-03T14:20:00Z",
    adminNotes: "Loyiha tasdiqlandi, Eko-Bozor va maktablar ro'yxatiga kiritildi.",
  },
  {
    id: "prop_02",
    companyName: "Orient Finans Bank ATB",
    contactPerson: "Zilola Rahimova",
    contactEmail: "pr@ofb.uz",
    contactPhone: "+998 71 200-80-00",
    sponsorshipType: "funds",
    fundingAmountUZS: 50000000,
    targetSchoolsOrRegions: "Samarqand viloyati",
    proposalDetails: "Samarqand maktablarida 'Yashil Sinflar' tanlovi g'oliblari uchun maxsus mukofot jamg'armasi ajratish.",
    status: "pending",
    submittedAt: "2026-11-05T09:30:00Z",
  },
  {
    id: "prop_03",
    companyName: "Asaxiy Books MCHJ",
    contactPerson: "Firuz Allayev",
    contactEmail: "partner@asaxiy.uz",
    contactPhone: "+998 71 200-01-05",
    sponsorshipType: "products",
    productDescription: "2 000 dona ekologiya va ilmiy ommabop kitoblar to'plami",
    targetSchoolsOrRegions: "Barcha viloyatlar",
    proposalDetails: "ECO SHOP tizimiga o'quvchilar EcoCoin evaziga bepul olishi mumkin bo'lgan jahon bestseller kitoblarini joylashtirish.",
    status: "approved",
    submittedAt: "2026-11-01T15:00:00Z",
    reviewedBy: "Super Admin",
    reviewedAt: "2026-11-02T10:00:00Z",
    adminNotes: "Asaxiy kitoblari ECO SHOP omboriga ulandi.",
  },
];

const SEED_ECO_ADS = [
  {
    id: "ad_02",
    title: "Najot Ta'lim: Yashil Dasturchilar IT Granti",
    sponsorId: "part_03",
    sponsorName: "Yoshlar Ishlari Agentligi & Najot Ta'lim",
    sponsorLogo: "IT-EDU",
    type: "banner",
    placement: "shop_top",
    headline: "Tabiatni Sevuvchi O'quvchilar Uchun IT Ta'lim Grantlari!",
    subheadline: "100 ta eng faol ECO HERO foydalanuvchisiga dasturlash va sun'iy intellekt kurslariga to'liq grant beriladi.",
    imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    ctaText: "Grant shartlari",
    ctaUrl: "https://yoshlar.gov.uz/grants",
    isVerifiedSponsor: true,
    startDate: "2026-11-03",
    endDate: "2026-12-20",
    status: "active",
    impressionsCount: 2890,
    clicksCount: 245,
    complianceNote: "Ta'limiy stipendiya va bepul o'quv dasturlari haqidagi ijtimoiy reklama.",
  },
  {
    id: "ad_03",
    title: "Ekologiya Vazirligi: 'Yashil Makon' 2026 Kuzgi Mavsumi",
    sponsorId: "part_01",
    sponsorName: "Ekologiya Vazirligi",
    sponsorLogo: "EKOLOGIYA",
    type: "banner",
    placement: "home_middle",
    headline: "Har Bir Maktabga 100 Tup Ko'chat: Birgalikda Ko'kalamzorlashtiramiz!",
    subheadline: "Maktabingiz uchun bepul ko'chat olish arizasini topshiring va parvarishlang.",
    imageUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
    ctaText: "Ariza topshirish",
    ctaUrl: "https://eco.gov.uz/yashil-makon",
    isVerifiedSponsor: true,
    startDate: "2026-10-25",
    endDate: "2026-12-10",
    status: "active",
    impressionsCount: 5120,
    clicksCount: 618,
    complianceNote: "Ijtimoiy umummilliy loyiha. Tijoriy sotuv mavjud emas.",
  },
  {
    id: "ad_post_purchase_01",
    title: "Sanfa Eko-Hamkor: Sovg'a Xarididan Keyingi Maxsus E'lon",
    sponsorId: "part_04",
    sponsorName: "Sanfa Eko Mahsulotlari",
    sponsorLogo: "SANFA",
    type: "banner",
    placement: "post_purchase",
    headline: "Yutgan Sovg'angizni Olish Uchun Maktab Sardoringizga Murojaat Qiling!",
    subheadline: "Tabiatni asraganingiz uchun rahmat! Hamkorlarimizning yangi eko-loyihalari bilan tanishing.",
    imageUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80",
    ctaText: "Loyihalarni ko'rish",
    ctaUrl: "https://ecohero.uz",
    skipAfterSeconds: 15,
    isVerifiedSponsor: true,
    startDate: "2026-11-01",
    endDate: "2027-06-30",
    status: "active",
    impressionsCount: 0,
    clicksCount: 0,
    complianceNote: "15 soniyadan so'ng o'tkazib yuborish va vaucherni ko'rish mumkin.",
  },
  {
    id: "ad_earn_coins_01",
    title: "Reklama Ko'rib +100 EcoCoin Oling — Green Climate Tech",
    sponsorId: "part_05",
    sponsorName: "Green Climate Tech",
    sponsorLogo: "G-TECH",
    type: "banner",
    placement: "earn_coins",
    headline: "15 Soniya Reklama Ko'ring va Darhol +100 EcoCoin Qo'lga Kiriting!",
    subheadline: "Quyosh energiyasi va yashil maktab dasturlari homiyligida o'quvchilar uchun qo'shimcha tanga xizmati.",
    imageUrl: "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
    ctaText: "Hamkor sahifasi",
    ctaUrl: "https://greenclimate.uz",
    rewardCoins: 100,
    skipAfterSeconds: 15,
    isVerifiedSponsor: true,
    startDate: "2026-11-01",
    endDate: "2027-06-30",
    status: "active",
    impressionsCount: 0,
    clicksCount: 0,
    complianceNote: "To'liq 15 soniya tomosha qilingach balansingizga avtomatik +100 EcoCoin qo'shiladi.",
  },
];

const SEED_SHOP_ORDERS: any[] = [];

const SEED_ROLE_REQUESTS: any[] = [];

const SEED_TRANSACTIONS: any[] = [];

const SEED_AUDIT_LOGS: any[] = [];

const SEED_REFERRALS: any[] = [];

const DEFAULT_REWARD_SETTINGS: RewardSettingsRecord = {
  id: 'default',
  welcomeBonus: 100,
  dailyQuiz: 50,
  referralInviter: 100,
  referralInvitee: 50,
  awarenessPost: 40,
  wasteSorting: 80,
  treeCareWatering: 120,
  treePlanting: 180,
  gardenProject: 250,
  environmentalCampaign: 200,
  schoolImprovement: 150,
  problemVerified: 100,
  problemResolved: 220,
  ambassadorTaskBonus: 90,
  duplicateWindowHours: 24,
  updatedAt: '2026-11-01T08:00:00Z',
  updatedBy: 'super_admin_system',
};

const SEED_REGISTRATION_APPLICATIONS: any[] = [];

const SEED_MEDIA_SUBMISSIONS: any[] = [];

const SEED_ECO_TASKS: any[] = [];

const SEED_MAP_LAYERS = [
  { id: 'schools', label: 'Maktablar', description: "Tasdiqlangan maktablar va Digital Twin nuqtalari", category: 'infrastructure', enabledByDefault: true, isActive: true, requiresPaidApi: false },
  { id: 'problem_locations', label: 'Ekologik muammolar', description: "Barcha tasdiqlangan ekologik muammo nuqtalari", category: 'reports', enabledByDefault: true, isActive: true, requiresPaidApi: false },
  { id: 'waste_reports', label: 'Chiqindi hisobotlari', description: "Maishiy va plastik chiqindi muammolari", category: 'reports', enabledByDefault: true, isActive: true, requiresPaidApi: false },
  { id: 'water_reports', label: 'Suv muammolari', description: "Ariq, kanal va suv havzalari holati", category: 'reports', enabledByDefault: true, isActive: true, requiresPaidApi: false },
  { id: 'green_spaces', label: 'Yashil hududlar', description: "Maktablar va xiyobonlar yashil zonalari", category: 'ecology', enabledByDefault: true, isActive: true, requiresPaidApi: false },
  { id: 'trees', label: 'Daraxtlar', description: "Ekilgan daraxtlar va ko'kalamzorlashtirish nuqtalari", category: 'ecology', enabledByDefault: true, isActive: true, requiresPaidApi: false },
  { id: 'school_rankings', label: 'Maktab reytinglari', description: "Ekologik ball va o'rinlar qatlami", category: 'analytics', enabledByDefault: false, isActive: true, requiresPaidApi: false },
  { id: 'eco_heatmap', label: 'Eko issiqlik xaritasi', description: "Muammolar zichligi (WebGL Heatmap)", category: 'analytics', enabledByDefault: false, isActive: true, requiresPaidApi: false },
  { id: 'district_boundaries', label: 'Viloyat va tuman chegaralari', description: "O'zbekiston hududiy ma'muriy chegaralari", category: 'infrastructure', enabledByDefault: true, isActive: true, requiresPaidApi: false },
];

const SEED_HOME_POSTS = [
  {
    id: 'post_seed_bot_01',
    title: '@Ecoheros_bot Telegram botda yangi tezkor imkoniyatlar!',
    content: "Endi barcha o'quvchilar bot orqali ko'chat ekish hisoboti yuborishi, kunlik EcoCoin olishi va yutgan sovg'alarining QR vaucherlarini tekshirishi mumkin.",
    category: 'bot_news',
    imageUrl: '/assets/schools/eco_courtyard.jpg',
    ctaText: 'Botni ochish (@Ecoheros_bot)',
    ctaUrl: 'https://t.me/Ecoheros_bot',
    authorUid: 'user_tg_8832599080',
    authorName: 'EcoHero Markaziy Jamoasi',
    authorRole: 'super_admin',
    isPinned: true,
    status: 'active',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];

const SEED_USERS: Record<string, any> = {};

const SEED_CHAT_MESSAGES: any[] = [];

const SEED_ECO_MISSIONS = [
  {
    id: 'mission_task_trees_10',
    type: 'custom_task',
    title: "Daraxt ekish aksiyasi",
    description: "Maktab atrofida kamida 5 ta daraxt ko'chati ekishga yordam bering va rasm yoki video dalilini yuklang!",
    rewardCoins: 150,
    durationLabel: '3 kun',
    status: 'active',
    category: 'greening',
    ecoSubcategory: 'tree_planting',
    requiresProof: true,
    proofType: 'image',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_quiz_geography_03',
    type: 'quiz',
    title: 'Geografiya testi',
    description: "O'zbekiston va jahon geografiyasi bo'yicha bilimlaringizni sinab ko'ring.",
    rewardCoins: 40,
    passingPercent: 70,
    status: 'active',
    category: 'geography',
    questions: [
      {
        id: 'q_geo_1',
        question: "O'zbekiston hududi bo'ylab oqib o'tadigan eng uzun daryo qaysi?",
        options: ['Chirchiq', 'Sirdaryo', 'Zarafshon', 'Surxondaryo'],
        correctIndex: 1,
        explanation: "Sirdaryo Markaziy Osiyodagi eng uzun daryo bo'lib, uzunligi 3000 km dan oshadi.",
      },
      {
        id: 'q_geo_2',
        question: "Dunyo okeanining eng chuqur botig'i qaysi?",
        options: ['Mariana botig‘i', 'Yava botig‘i', 'Puerto-Riko botig‘i', 'Tonga botig‘i'],
        correctIndex: 0,
        explanation: 'Tinch okeanidagi Mariana botig‘i ~11 022 metr chuqurlikka ega.',
      },
      {
        id: 'q_geo_3',
        question: "O'zbekiston nechta davlat bilan chegaradosh?",
        options: ['4 ta', '5 ta', '6 ta', '7 ta'],
        correctIndex: 1,
        explanation: "O'zbekiston Qozog'iston, Qirg'iziston, Tojikiston, Afg'oniston va Turkmaniston bilan chegaradosh.",
      },
      {
        id: 'q_geo_4',
        question: "Yer sharidagi eng katta qit'a qaysi?",
        options: ['Afrika', 'Shimoliy Amerika', 'Yevrosiyo', 'Avstraliya'],
        correctIndex: 2,
        explanation: 'Yevrosiyo quruqlikning uchdan bir qismidan ko‘prog‘ini egallaydi.',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 1.2).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_quiz_english_04',
    type: 'quiz',
    title: 'Ingliz tili: A2 daraja',
    description: "Grammar va vocabulary bo'yicha amaliy test sinovi.",
    rewardCoins: 35,
    passingPercent: 70,
    status: 'active',
    category: 'english',
    questions: [
      {
        id: 'q_eng_1',
        question: 'Choose the correct form: "She ___ to school every morning."',
        options: ['go', 'goes', 'going', 'gone'],
        correctIndex: 1,
        explanation: 'Present Simple tense adds -es to verbs for third-person singular subjects (she/he/it).',
      },
      {
        id: 'q_eng_2',
        question: 'What is the opposite of "pollute"?',
        options: ['Destroy', 'Protect', 'Waste', 'Burn'],
        correctIndex: 1,
        explanation: '"Protect" means to keep nature safe from harm or pollution.',
      },
      {
        id: 'q_eng_3',
        question: 'Complete the sentence: "We ___ plant more trees next spring."',
        options: ['will', 'was', 'did', 'has'],
        correctIndex: 0,
        explanation: '"Will" expresses a future intention or plan.',
      },
      {
        id: 'q_eng_4',
        question: 'Which word means "qayta ishlash"?',
        options: ['Reuse', 'Recycle', 'Reduce', 'Refuse'],
        correctIndex: 1,
        explanation: '"Recycle" means converting waste materials into reusable products.',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 1.4).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_quiz_literature_05',
    type: 'quiz',
    title: '“Alisher Navoiy” asari',
    description: "Buyuk adib asarlari va hayoti bo'yicha test sinovidan o'ting.",
    rewardCoins: 45,
    passingPercent: 70,
    status: 'active',
    category: 'literature',
    questions: [
      {
        id: 'q_lit_1',
        question: 'Alisher Navoiy qaysi mashhur besh doston majmuasining muallifi hisoblanadi?',
        options: ['Shohnoma', 'Xamsa', 'Boburnoma', 'Qutadg‘u bilig'],
        correctIndex: 1,
        explanation: 'Navoiy turkiy tilda ilk bor to‘liq "Xamsa" yaratgan buyuk mutafakkirdir.',
      },
      {
        id: 'q_lit_2',
        question: '"Xamsa" ning birinchi dostoni qaysi?',
        options: ['Farhod va Shirin', 'Layli va Majnun', 'Hayrat ul-abror', 'Sab’ai sayyor'],
        correctIndex: 2,
        explanation: '"Hayrat ul-abror" ("Yaxshi kishilarning hayratlanishi") falsafiy-axloqiy dostondir.',
      },
      {
        id: 'q_lit_3',
        question: 'Alisher Navoiy nechanchi yilda Hirotda tavallud topgan?',
        options: ['1441-yil 9-fevral', '1483-yil 14-fevral', '1336-yil 9-aprel', '1501-yil'],
        correctIndex: 0,
        explanation: 'Alisher Navoiy 1441-yil 9-fevralda Hirot shahrida tug‘ilgan.',
      },
      {
        id: 'q_lit_4',
        question: 'Navoiy o‘zbek tilining boyligini isbotlash uchun yozgan ilmiy asari qaysi?',
        options: ['Muhokamat ul-lug‘atayn', 'Mahbub ul-qulub', 'Lison ut-tayr', 'Majolis un-nafois'],
        correctIndex: 0,
        explanation: '"Muhokamat ul-lug‘atayn" asarida turkiy va forsiy tillar qiyoslab tahlil qilingan.',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 1.6).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_quiz_plastic_01',
    type: 'quiz',
    title: 'Plastik va Chiqindilarni Saralash',
    description: "5 ta savolga javob bering. Kamida 70% natija ko'rsatsangiz +100 EcoCoin olasiz!",
    rewardCoins: 100,
    passingPercent: 70,
    status: 'active',
    category: 'ecology',
    questions: [
      {
        id: 'q_pl_1',
        question: "Tabiatda oddiy plastik butilka to'liq chirib yo'q bo'lishi uchun o'rtacha necha yil kerak bo'ladi?",
        options: ['5 - 10 yil', '50 yil', '400 - 450 yil', '1 yil'],
        correctIndex: 2,
        explanation: "Plastik butilkalar tabiatda 400–450 yilgacha saqlanib qoladi, shu sababli ularni saralab qayta ishlash juda muhim.",
      },
      {
        id: 'q_pl_2',
        question: 'Qayta ishlash uchun chiqindilarni qaysi rangdagi qutilarga saralash tavsiya etiladi?',
        options: [
          'Barchasini bitta qora qopga solish',
          'Plastik, qog‘oz, shisha va organik chiqindilarni alohida qutilarga',
          'Faqat metallarni ajratish',
          'Suv ariqlariga tashlash',
        ],
        correctIndex: 1,
        explanation: 'Chiqindilarni alohida turlarga ajratish qayta ishlash samaradorligini 3 baravar oshiradi.',
      },
      {
        id: 'q_pl_3',
        question: '1 tonna makulatura (qog‘oz) qayta ishlansa, taxminan nechta katta daraxt saqlab qolinadi?',
        options: ['1 ta daraxt', '5 ta daraxt', '17 ta daraxt', '100 ta daraxt'],
        correctIndex: 2,
        explanation: '1 tonna qog‘ozni qayta ishlash 17 ta katta daraxt va 26 000 litr suvni tejaydi.',
      },
      {
        id: 'q_pl_4',
        question: 'Qaysi chiqindi turi tuproq va yerosti suvlarini og‘ir metallar bilan eng ko‘p zaharlaydi?',
        options: ['Barg xazoni', 'Ishlatilgan batareykalar', 'Karton quti', 'Yog‘och qipig‘i'],
        correctIndex: 1,
        explanation: 'Bitta kichik batareyka 20 kvadrat metr tuproq yoki 400 litr suvni og‘ir metallar bilan ifloslantiradi.',
      },
      {
        id: 'q_pl_5',
        question: 'Plastik paketlardan foydalanishni kamaytirishning eng samarali usuli qaysi?',
        options: [
          'Har safar yangi yupqa paket olish',
          'Paketni yoqib yuborish',
          'Ko‘p martalik mato xalta (eko-sumka) ishlatish',
          'Paketni daryoga tashlash',
        ],
        correctIndex: 2,
        explanation: 'Bitta eko-sumka yiliga o‘rtacha 300–500 ta bir martalik plastik paket o‘rnini bosadi.',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_quiz_yashil_02',
    type: 'quiz',
    title: 'Yashil Makon va Suvni Asrash',
    description: "Tabiat, daraxt ekish va suv resurslari bo'yicha 5 ta test. O'tish bali: 70%.",
    rewardCoins: 120,
    passingPercent: 70,
    status: 'active',
    category: 'ecology',
    questions: [
      {
        id: 'q_ym_1',
        question: 'Yangi ekilgan ko‘chatlarni kunning qaysi vaqtida sug‘orish eng foydali?',
        options: [
          'Tush payti quyosh tik kelganda',
          'Ertalab barvaqt yoki kechki salqinda',
          'Faqat yomg‘ir yog‘ganda',
          'Yarim tunda issiq suv bilan',
        ],
        correctIndex: 1,
        explanation: 'Ertalab yoki kechqurun sug‘orilganda suv bug‘lanib ketmaydi va ildizga to‘liq yetib boradi.',
      },
      {
        id: 'q_ym_2',
        question: 'Bitta katta sog‘lom daraxt bir yilda o‘rtacha qancha karbonat angidrid (CO2) gazini yutadi?',
        options: ['1 kg', '22 kg gacha', '500 gram', 'Yutmaydi'],
        correctIndex: 1,
        explanation: 'Bitta yetuk daraxt yiliga ~22 kg CO2 yutib, 2 kishiga yetarli kislorod ishlab chiqaradi.',
      },
      {
        id: 'q_ym_3',
        question: 'O‘zbekistonda suvni eng tejamkor yetkazib beradigan sug‘orish usuli qaysi?',
        options: [
          'Tomchilatib sug‘orish',
          'Ariqdan to‘liq oqizib yuborish',
          'Yo‘llarga sepish',
          'Chelaklab peshinda quyish',
        ],
        correctIndex: 0,
        explanation: 'Tomchilatib sug‘orish suv sarfini 50–65% gacha tejaydi va daraxt o‘sishini tezlashtiradi.',
      },
      {
        id: 'q_ym_4',
        question: 'Kuzda to‘kilgan daraxt barglarini (xazonni) nima qilish to‘g‘ri hisoblanadi?',
        options: [
          'Kuchli olovda yoqib yuborish',
          'Kompost (tabiiy o‘g‘it) tayyorlash',
          'Plastik bilan aralashtirish',
          'Ariqqa tashlab ko‘mish',
        ],
        correctIndex: 1,
        explanation: 'Barglarni yoqish zaharli tutun chiqaradi; ulardan kompost tayyorlansa tuproq unumdorligini oshiradi.',
      },
      {
        id: 'q_ym_5',
        question: 'Maktab hududida havo haroratini yozda 3–5°C ga pasaytirish uchun eng yaxshi chora nima?',
        options: [
          'Ko‘proq asfalt yotqizish',
          'Soya beruvchi daraxtlar va yashil hudud barpo etish',
          'Derazalarni yopib qo‘yish',
          'Plastik soya qo‘yish',
        ],
        correctIndex: 1,
        explanation: 'Daraxt soyasi va transpiratsiya tabiiy konditsioner vazifasini bajaradi.',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 2.5).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_quiz_biology_07',
    type: 'quiz',
    title: 'Biologiya: Botanika va Hujayra',
    description: "O'simliklar dunyosi, fotosintez va tirik organizmlar bo'yicha bilim testi.",
    rewardCoins: 45,
    passingPercent: 70,
    status: 'active',
    category: 'biology',
    questions: [
      {
        id: 'q_bio_1',
        question: "O'simlik barglarida fotosintez jarayoni qaysi organoidda kechadi?",
        options: ['Mitoxondriya', 'Xloroplast', 'Ribosoma', 'Vakuola'],
        correctIndex: 1,
        explanation: 'Xloroplast tarkibidagi xlorofill quyosh nurini yutib, fotosintezni amalga oshiradi.',
      },
      {
        id: 'q_bio_2',
        question: 'Fotosintez jarayonida o‘simliklar atmosferaga qaysi gazni ajratib chiqaradi?',
        options: ['Azot', 'Kislorod', 'Metan', 'Karbonat angidrid'],
        correctIndex: 1,
        explanation: 'O‘simliklar CO2 va suvdan organik modda hamda kislorod hosil qiladi.',
      },
      {
        id: 'q_bio_3',
        question: 'Tirik organizmlarning irsiy axboroti qayerda saqlanadi?',
        options: ['DNK molekulasida', 'Hujayra qobig‘ida', 'Kraxmalda', 'Suvda'],
        correctIndex: 0,
        explanation: 'Irsiy belgilar DNK (dezoksiribonuklein kislota) da saqlanadi.',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 2.2).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_quiz_russian_06',
    type: 'quiz',
    title: 'Rus tili: Grammatika va lug‘at',
    description: "Rus tilidan asosiy so'z birikmalari va grammatik qoidalar testi.",
    rewardCoins: 40,
    passingPercent: 70,
    status: 'active',
    category: 'russian',
    questions: [
      {
        id: 'q_rus_1',
        question: 'Выберите правильный перевод слова "Tabiat":',
        options: ['Город', 'Природа', 'Дерево', 'Школа'],
        correctIndex: 1,
        explanation: '"Природа" означает "tabiat".',
      },
      {
        id: 'q_rus_2',
        question: 'Укажите верное окончание: "Мы сажаем молодые ___".',
        options: ['деревья', 'дерево', 'дереву', 'деревьев'],
        correctIndex: 0,
        explanation: 'Во множественном числе винительного падежа правильно "молодые деревья".',
      },
      {
        id: 'q_rus_3',
        question: 'Какое слово означает "ekologiya"?',
        options: ['Биология', 'Экология', 'География', 'История'],
        correctIndex: 1,
        explanation: 'Слово "Экология" переводится как ekologiya.',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 2.3).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_quiz_math_08',
    type: 'quiz',
    title: 'Matematika: Tezkor hisoblash',
    description: "Foizlar, geometriya va amaliy masalalar bo'yicha bilim sinovi.",
    rewardCoins: 50,
    passingPercent: 70,
    status: 'active',
    category: 'math',
    questions: [
      {
        id: 'q_math_1',
        question: 'Maktab bog‘iga 80 ta ko‘chat ekildi va ularning 75% i tutib ketdi. Nechta ko‘chat ko‘kardi?',
        options: ['50 ta', '60 ta', '65 ta', '70 ta'],
        correctIndex: 1,
        explanation: '80 × 0.75 = 60 ta ko‘chat.',
      },
      {
        id: 'q_math_2',
        question: 'Uchburchakning ichki burchaklari yig‘indisi necha gradusga teng?',
        options: ['90°', '180°', '270°', '360°'],
        correctIndex: 1,
        explanation: 'Har qanday Yevklid uchburchagining ichki burchaklari yig‘indisi 180° ga teng.',
      },
      {
        id: 'q_math_3',
        question: '2x + 14 = 50 tenglamaning yechimi nechaga teng?',
        options: ['16', '18', '20', '32'],
        correctIndex: 1,
        explanation: '2x = 36, demak x = 18.',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 2.4).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_quiz_logic_09',
    type: 'quiz',
    title: 'Mantiqiy savollar va jumboqlar',
    description: "Fikrlash tezligi va mantiqiy tahlil qobiliyatini oshiruvchi savollar.",
    rewardCoins: 55,
    passingPercent: 70,
    status: 'active',
    category: 'logic',
    questions: [
      {
        id: 'q_log_1',
        question: 'Ketma-ketlikni davom ettiring: 2, 6, 12, 20, 30, ...',
        options: ['38', '40', '42', '44'],
        correctIndex: 2,
        explanation: 'Har bir qadamda +4, +6, +8, +10, +12 qo‘shilmoqda: 30 + 12 = 42.',
      },
      {
        id: 'q_log_2',
        question: 'Bir daraxtda 12 ta qush bor edi. 3 tasi uchib ketdi, yana 5 tasi qo‘ndi. Daraxtda nechta qush qoldi?',
        options: ['9 ta', '12 ta', '14 ta', '15 ta'],
        correctIndex: 2,
        explanation: '12 - 3 + 5 = 14 ta qush.',
      },
      {
        id: 'q_log_3',
        question: 'Yilning qaysi oylarida 28 kun bor?',
        options: ['Faqat fevralda', 'Hech qaysisida', 'Barcha 12 oyda', 'Faqat yanvarda'],
        correctIndex: 2,
        explanation: 'Barcha oylar kamida 28 kunga ega!',
      },
    ],
    createdAt: new Date(Date.now() - 86400000 * 2.6).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_channel_official_01',
    type: 'channel_subscribe',
    title: 'ECO HERO Rasmiy Kanaliga Obuna',
    description: "Rasmiy Telegram kanalimizga obuna bo'ling va tekshiruvdan so'ng 100 EcoCoin oling!",
    rewardCoins: 100,
    durationLabel: '1 daqiqa',
    status: 'active',
    category: 'telegram',
    channelUsername: '@Ecoheros_uz',
    channelUrl: 'https://t.me/Ecoheros_uz',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_referral_invite_10',
    type: 'referral_invite',
    title: "10 nafar do'stingizni taklif qiling",
    description: "Shaxsiy taklif havolangiz orqali kamida 10 nafar yangi foydalanuvchini ECO HERO platformasiga qo'shing va 500 EcoCoin yuting!",
    rewardCoins: 500,
    targetReferrals: 10,
    durationLabel: 'Muddatsiz',
    status: 'active',
    category: 'referral',
    createdAt: new Date(Date.now() - 86400000 * 1.9).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_task_cleanup_01',
    type: 'custom_task',
    title: 'Hududni tozalash aksiyasi',
    description: "Maktab hovlisi, park yoki mahallangiz hududini chiqindilardan tozalang va rasm yoki video dalil yuklang.",
    rewardCoins: 180,
    durationLabel: '3 kun',
    status: 'active',
    category: 'ecology',
    ecoSubcategory: 'area_cleanup',
    requiresProof: true,
    proofType: 'image',
    createdAt: new Date(Date.now() - 86400000 * 1.8).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
  {
    id: 'mission_task_waste_sort_01',
    type: 'custom_task',
    title: 'Chiqindilarni saralash',
    description: "Plastik, qog'oz va shisha chiqindilarni alohida idishlarga saralab qayta ishlashga topshiring (rasm yoki video yuklang).",
    rewardCoins: 140,
    durationLabel: '2 kun',
    status: 'active',
    category: 'recycle',
    ecoSubcategory: 'waste_sorting',
    requiresProof: true,
    proofType: 'image',
    createdAt: new Date(Date.now() - 86400000 * 1.7).toISOString(),
    createdByName: 'ECO HERO Admin',
  },
];

const SEED_DAILY_MISSIONS = [
  {
    id: 'daily_mission_plastic_01',
    title: '5 dona plastik butilkani saralash',
    description: "Maktab yoki uy atrofidagi plastik idishlarni to'plab qayta ishlash qutisiga tashlang va rasm yuklang.",
    rewardCoins: 50,
    status: 'active',
    createdAt: new Date().toISOString(),
    createdByName: 'Super Admin',
  },
  {
    id: 'daily_mission_watering_02',
    title: "Ko'chat va gullarni sug'orish",
    description: "Maktab hovlisidagi daraxt yoki xona gullarini sug'orib, parvarish qiling va rasmga olib yuboring.",
    rewardCoins: 80,
    status: 'active',
    createdAt: new Date().toISOString(),
    createdByName: 'Super Admin',
  },
  {
    id: 'daily_mission_cleanup_03',
    title: 'Toza sinf va qog‘oz yig‘ish',
    description: "Sinf xonasi va maktab hududidagi keraksiz qog'oz chiqindilarini yig'ib makulaturaga topshiring.",
    rewardCoins: 40,
    status: 'active',
    createdAt: new Date().toISOString(),
    createdByName: 'Super Admin',
  },
];

function createDefaultDatabase(): UnifiedDatabase {
  return {
    users: { ...SEED_USERS },
    schools: [...SEED_SCHOOLS],
    reports: [...SEED_REPORTS],
    ambassadors: [...SEED_AMBASSADORS],
    roleRequests: [...SEED_ROLE_REQUESTS],
    registrationApplications: [...SEED_REGISTRATION_APPLICATIONS],
    mediaSubmissions: [...SEED_MEDIA_SUBMISSIONS],
    ecoTasks: [...SEED_ECO_TASKS],
    rewardSettings: { ...DEFAULT_REWARD_SETTINGS },
    siteSettings: mergeSiteSettings(null),
    shopItems: [...SEED_SHOP_ITEMS],
    shopOrders: [...SEED_SHOP_ORDERS],
    transactions: [...SEED_TRANSACTIONS],
    partners: [...SEED_PARTNERS],
    sponsorshipProjects: [...SEED_SPONSORSHIP_PROJECTS],
    sponsorshipProposals: [...SEED_SPONSORSHIP_PROPOSALS],
    ecoAds: [...SEED_ECO_ADS],
    referrals: [...SEED_REFERRALS],
    broadcasts: [],
    auditLogs: [...SEED_AUDIT_LOGS],
    notifications: [],
    mapLayers: [...SEED_MAP_LAYERS],
    homePosts: [...SEED_HOME_POSTS],
    monthlyAwards: [],
    schoolCaptainAwards: [],
    ratingConfigs: {
      schoolRatings: {},
      districtStudentRatings: {},
    },
    studentMonthlyAwards: [],
    chatMessages: [...SEED_CHAT_MESSAGES],
    chatPermissions: [],
    adRewardClaims: [],
    userAdStates: {},
    ecoMissions: [...SEED_ECO_MISSIONS],
    missionSubmissions: [],
    missionCompletions: {},
    dailyMissions: [...SEED_DAILY_MISSIONS],
    dailyMissionSubmissions: [],
    dailyMissionCompletions: {},
    botStarters: {},
    deletedIds: ['ad_01'],
    weeklyChallenge: createDefaultWeeklyChallenge(),
    registrationSessions: {},
    dailyQuizClaims: {},
    dailyStreakClaims: {},
    monthlyWheelSpins: {},
    rewardIdempotency: {},
    quizSessions: {},
    quizDailyAttempts: {},
    qrEcoScans: [],
    schoolDuels: [],
    certificates: [],
    uidAliases: {},
    userRoles: {},
    linkedAccounts: {},
    activeSessions: {},
    phoneOtps: {},
    telegramLinkTokens: {},
    telegramLoginTokens: {},
    meta: {
      version: 2,
      updatedAt: new Date().toISOString(),
    },
  };
}

export function getCurrentWeekWindow(now = new Date()): {
  weekKey: string;
  endIso: string;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  secondsRemaining: number;
} {
  const tashkentMs = now.getTime() + 5 * 3600 * 1000;
  const tDate = new Date(tashkentMs);
  const utcDay = tDate.getUTCDay(); // 0=Sun..6=Sat
  const diffToMon = (utcDay + 6) % 7;
  const monday = new Date(Date.UTC(tDate.getUTCFullYear(), tDate.getUTCMonth(), tDate.getUTCDate() - diffToMon));
  const nextMonday = new Date(monday.getTime() + 7 * 86400 * 1000);
  const weekKey = monday.toISOString().slice(0, 10);
  const remainingMs = Math.max(0, nextMonday.getTime() - tashkentMs);
  const daysRemaining = Math.floor(remainingMs / (24 * 3600 * 1000));
  const hoursRemaining = Math.floor((remainingMs % (24 * 3600 * 1000)) / (3600 * 1000));
  const minutesRemaining = Math.floor((remainingMs % (3600 * 1000)) / (60 * 1000));
  const secondsRemaining = Math.floor((remainingMs % (60 * 1000)) / 1000);
  return {
    weekKey,
    endIso: new Date(nextMonday.getTime() - 5 * 3600 * 1000).toISOString(),
    daysRemaining,
    hoursRemaining,
    minutesRemaining,
    secondsRemaining,
  };
}

export function createDefaultWeeklyChallenge() {
  const { weekKey } = getCurrentWeekWindow();
  return {
    weekKey,
    title: "Haftalik Yashil Harakat Chellenji",
    description: "Shu hafta davomida kamida 3 ta eko-harakat (missiya, quiz yoki muammo xabari) bajaring va +250 EcoCoin bonusi yuting!",
    targetActions: 3,
    rewardCoins: 250,
    participants: {},
  };
}

const DEMO_USER_IDS = new Set([
  'user_regional_tashkent',
  'user_district_shayxontohur',
  'user_district_chilonzor',
  'user_district_yunusobod',
  'user_school_admin_17',
  'user_school_admin_19',
  'user_school_admin_41',
  'user_ambassador_01',
  'user_ambassador_02',
  'user_ambassador_03',
  'user_ambassador_04',
  'user_ambassador_05',
  'user_ambassador_06',
  'user_student_01',
  'user_student_17_2',
  'user_student_17_3',
  'user_student_chilonzor_1',
  'user_web_1794568950988',
]);

const DEMO_SCHOOL_IDS = new Set([
  'school_tashkent_17',
  'school_tashkent_19',
  'school_tashkent_41',
  'school_tashkent_132',
  'school_samarkand_42',
  'school_margilan_pres',
  'school_bukhara_10',
  'school_andijan_5',
  'school_urgench_2',
  'school_toshkent_shahri_yunusobod_tumani_17',
  'school_chilonzor_101',
]);

const DEMO_REPORT_IDS = new Set(['rep_001', 'rep_002', 'rep_003', 'rep_004', 'rep_005', 'rep_006']);
const DEMO_ORDER_IDS = new Set(['ord_001', 'ord_002', 'ord_003']);
const DEMO_MEDIA_IDS = new Set(['media_seed_01', 'media_seed_02', 'media_seed_03', 'media_1794568951139_5s00']);
const DEMO_APP_IDS = new Set(['app_seed_01', 'app_seed_02', 'app_1794568951160_156l']);

function isDemoOrSmokeId(id?: string): boolean {
  const s = String(id || '');
  return (
    s.startsWith('user_smoke_') ||
    s.startsWith('user_school_admin_179475') ||
    s.startsWith('user_ambassador_179475') ||
    s.startsWith('user_district_coordinator_179475') ||
    s.startsWith('app_1794756') ||
    s.startsWith('hpost_1794756') ||
    s.startsWith('tx_1794756') ||
    s.startsWith('tx_1794568') ||
    s.startsWith('log_1794756') ||
    s.startsWith('log_1794568') ||
    s.startsWith('log_1794644') ||
    s.startsWith('notif_1794756') ||
    s.startsWith('notif_17947559') ||
    s.startsWith('notif_1794644') ||
    s.startsWith('notif_1794568')
  );
}

function purgeDemoRecordsFromDb(db: any): { db: UnifiedDatabase; changed: boolean } {
  if (db?.meta?.purgedDemoDataV2) {
    return { db, changed: false };
  }

  const cleanUsers: Record<string, any> = {};
  for (const [uid, u] of Object.entries(db.users || {}) as [string, any][]) {
    if (DEMO_USER_IDS.has(uid) || isDemoOrSmokeId(uid)) continue;
    if (u?.fullName === 'Test Student') continue;
    cleanUsers[uid] = u;
  }

  const cleanSchools = (Array.isArray(db.schools) ? db.schools : [])
    .filter((s: any) => !DEMO_SCHOOL_IDS.has(s?.id))
    .map((s: any) => enrichSchoolProfile(s));

  const cleanReports = (Array.isArray(db.reports) ? db.reports : []).filter(
    (r: any) => !DEMO_REPORT_IDS.has(r?.id) && !DEMO_USER_IDS.has(r?.reporterUid)
  );

  const cleanAmbassadors = (Array.isArray(db.ambassadors) ? db.ambassadors : []).filter(
    (a: any) => !DEMO_USER_IDS.has(a?.id) && !isDemoOrSmokeId(a?.id)
  );

  const cleanRoleRequests = (Array.isArray(db.roleRequests) ? db.roleRequests : []).filter(
    (r: any) => !String(r?.id || '').startsWith('req_demo_') && !DEMO_USER_IDS.has(r?.userId)
  );

  const cleanApps = (Array.isArray(db.registrationApplications) ? db.registrationApplications : []).filter(
    (a: any) => !DEMO_APP_IDS.has(a?.id) && !isDemoOrSmokeId(a?.id) && !DEMO_USER_IDS.has(a?.userId)
  );

  const cleanMedia = (Array.isArray(db.mediaSubmissions) ? db.mediaSubmissions : []).filter(
    (m: any) => !DEMO_MEDIA_IDS.has(m?.id) && !DEMO_USER_IDS.has(m?.userId)
  );

  const cleanTasks = (Array.isArray(db.ecoTasks) ? db.ecoTasks : []).filter(
    (t: any) => t?.id !== 'task_seed_01' && !DEMO_USER_IDS.has(t?.assigneeUid)
  );

  const cleanOrders = (Array.isArray(db.shopOrders) ? db.shopOrders : []).filter(
    (o: any) => !DEMO_ORDER_IDS.has(o?.id) && !DEMO_USER_IDS.has(o?.userId)
  );

  const cleanTransactions = (Array.isArray(db.transactions) ? db.transactions : []).filter(
    (t: any) => !String(t?.id || '').startsWith('tx_seed_') && !isDemoOrSmokeId(t?.id) && !DEMO_USER_IDS.has(t?.userId)
  );

  const cleanReferrals = (Array.isArray(db.referrals) ? db.referrals : []).filter(
    (r: any) => r?.id !== 'ref_rec_01' && !DEMO_USER_IDS.has(r?.referrerUid)
  );

  const cleanAuditLogs = (Array.isArray(db.auditLogs) ? db.auditLogs : []).filter(
    (l: any) => l?.id !== 'log_001' && l?.id !== 'log_002' && !isDemoOrSmokeId(l?.id)
  );

  const cleanNotifications = (Array.isArray(db.notifications) ? db.notifications : []).filter(
    (n: any) => !isDemoOrSmokeId(n?.id) && !DEMO_USER_IDS.has(n?.userId) && !isDemoOrSmokeId(n?.userId)
  );

  const cleanChatMessages = (Array.isArray(db.chatMessages) ? db.chatMessages : []).filter(
    (m: any) => !String(m?.id || '').startsWith('msg_seed_') && !DEMO_USER_IDS.has(m?.senderUid)
  );

  const cleanHomePosts = (Array.isArray(db.homePosts) ? db.homePosts : [])
    .filter((p: any) => p?.id !== 'post_seed_channel_02' && p?.id !== 'post_seed_web_03' && !isDemoOrSmokeId(p?.id))
    .map((p: any) => {
      if (p?.id === 'post_seed_bot_01') {
        const { schoolId: _si, schoolName: _sn, region: _rg, district: _dt, ...rest } = p;
        return { ...rest, imageUrl: '/assets/schools/eco_courtyard.jpg', authorUid: 'user_tg_8832599080' };
      }
      return p;
    });

  const cleanRegSessions: Record<string, any> = {};
  for (const [sid, sess] of Object.entries(db.registrationSessions || {})) {
    if (sid === '9999990001') continue;
    cleanRegSessions[sid] = sess;
  }

  return {
    changed: true,
    db: {
      ...db,
      users: cleanUsers,
      schools: cleanSchools,
      reports: cleanReports,
      ambassadors: cleanAmbassadors,
      roleRequests: cleanRoleRequests,
      registrationApplications: cleanApps,
      mediaSubmissions: cleanMedia,
      ecoTasks: cleanTasks,
      shopOrders: cleanOrders,
      transactions: cleanTransactions,
      referrals: cleanReferrals,
      auditLogs: cleanAuditLogs,
      notifications: cleanNotifications,
      chatMessages: cleanChatMessages,
      homePosts: cleanHomePosts,
      registrationSessions: cleanRegSessions,
      meta: {
        ...(db.meta || { version: 2 }),
        purgedDemoDataV2: true,
        updatedAt: new Date().toISOString(),
      },
    },
  };
}

const CYRILLIC_TO_LATIN_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh',
  ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: "o'", қ: 'q', ғ: "g'", һ: 'h',
};

export function normalizeUzText(input?: string | null): string {
  const raw = String(input || '').trim().toLowerCase();
  if (!raw) return '';
  let out = '';
  for (const ch of raw) {
    out += CYRILLIC_TO_LATIN_MAP[ch] !== undefined ? CYRILLIC_TO_LATIN_MAP[ch] : ch;
  }
  return out
    .replace(/[\u02BB\u02BC\u2018\u2019\u201B\u0060\u00B4']/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeRegionKey(region?: string | null): string {
  const text = normalizeUzText(region);
  if (!text) return '';
  const noQuotes = text.replace(/'/g, '');
  if (noQuotes.includes('toshkent') && (noQuotes.includes('sh.') || noQuotes.includes('shahar') || noQuotes.includes('shahri'))) {
    return 'toshkent_sh';
  }
  if (noQuotes.includes('toshkent') && noQuotes.includes('vil')) {
    return 'toshkent_vil';
  }
  return noQuotes
    .replace(/\b(viloyati|viloyat|vil|shahri|shahar|sh|respublikasi|respublika)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function normalizeDistrictKey(district?: string | null): string {
  const text = normalizeUzText(district);
  if (!text) return '';
  return text
    .replace(/'/g, '')
    .replace(/\b(tumani|tuman|tum|t|shahri|shahar|sh)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function extractSchoolIdentity(
  schoolName?: string | null,
  explicitNumber?: string | null
): {
  isPlaceholder: boolean;
  kind: 'general' | 'lyceum' | 'college' | 'presidential';
  number: string;
  nameSlug: string;
} {
  const clean = normalizeUzText(schoolName);
  const cleanNoQuotes = clean.replace(/'/g, '');
  const isPlaceholder =
    !cleanNoQuotes ||
    cleanNoQuotes === 'maktab kiritilmagan' ||
    cleanNoQuotes === 'school_new' ||
    cleanNoQuotes === 'school_custom';

  const kind: 'general' | 'lyceum' | 'college' | 'presidential' =
    /\b(litsey|akademik)\b/.test(cleanNoQuotes)
      ? 'lyceum'
      : /\b(kollej|texnikum|kasb)\b/.test(cleanNoQuotes)
      ? 'college'
      : /\bprezident\b/.test(cleanNoQuotes)
      ? 'presidential'
      : 'general';

  const explicitStr = String(explicitNumber || '').trim();
  const explicitMatch = explicitStr.match(/\d+/);
  const nameNumMatch = cleanNoQuotes.match(/(?:^|\D)(\d{1,5})(?:\D|$)/);
  const number = explicitMatch ? explicitMatch[0] : nameNumMatch ? nameNumMatch[1] : '';

  const strippedWords = cleanNoQuotes
    .replace(/\b(sonli|son|umumiy|orta|talim|ixtisoslashtirilgan|davlat|maktabi|maktab|idum|idumi|umi|sh|tumani|tuman|viloyati|viloyat)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  const nameSlug = strippedWords || cleanNoQuotes.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'school';

  return {
    isPlaceholder,
    kind,
    number,
    nameSlug,
  };
}

export function getSchoolCanonicalKey(school: {
  name?: string;
  schoolName?: string;
  number?: string;
  schoolNumber?: string;
  region?: string;
  district?: string;
}): string {
  const name = school?.name || school?.schoolName || '';
  const ident = extractSchoolIdentity(name, school?.number || school?.schoolNumber);
  if (ident.isPlaceholder) return '';
  const regKey = normalizeRegionKey(school?.region || 'Toshkent shahri') || 'toshkent_sh';
  const distKey = normalizeDistrictKey(school?.district || 'Markaziy tumani') || 'markaziy';
  const targetPart = ident.number ? `num_${ident.number}` : `name_${ident.nameSlug}`;
  return `${regKey}__${distKey}__${ident.kind}__${targetPart}`;
}

function getDbRichnessScore(parsed: any): number {
  if (!parsed || typeof parsed !== 'object') return 0;
  const users = Object.keys(parsed.users || {}).length;
  const schools = Array.isArray(parsed.schools) ? parsed.schools.length : 0;
  const starters = Object.keys(parsed.botStarters || {}).length;
  const reports = Array.isArray(parsed.reports) ? parsed.reports.length : 0;
  const media = Array.isArray(parsed.mediaSubmissions) ? parsed.mediaSubmissions.length : 0;
  const txs = Array.isArray(parsed.transactions) ? parsed.transactions.length : 0;
  return users * 100 + schools * 30 + starters * 10 + reports * 5 + media * 5 + txs;
}

function listRecentSnapshotFiles(): string[] {
  try {
    if (!fs.existsSync(UNIFIED_DB_SNAPSHOTS_DIR)) return [];
    const files = fs
      .readdirSync(UNIFIED_DB_SNAPSHOTS_DIR)
      .filter((f) => f.endsWith('.json') && f !== 'snapshot-latest-nonempty.json')
      .sort()
      .reverse();
    return files.map((f) => path.join(UNIFIED_DB_SNAPSHOTS_DIR, f));
  } catch {
    return [];
  }
}

function readValidDbJson(filePath: string): any | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size === 0) return null;
    const raw = fs.readFileSync(filePath, 'utf-8').trim();
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function loadUnifiedDatabase(): { db: UnifiedDatabase; needsSave: boolean } {
  const defaults = createDefaultDatabase();

  const candidatePaths = [
    UNIFIED_DB_PATH,
    UNIFIED_DB_BACKUP_PATH,
    UNIFIED_DB_NONEMPTY_PATH,
    ...listRecentSnapshotFiles(),
  ];

  let parsed = readValidDbJson(UNIFIED_DB_PATH);
  let recoveredFromBackup = false;

  const primaryScore = getDbRichnessScore(parsed);
  if (!parsed || primaryScore === 0) {
    let bestParsed = parsed;
    let bestScore = primaryScore;
    let bestPath = UNIFIED_DB_PATH;
    for (const candPath of candidatePaths.slice(1)) {
      const cand = readValidDbJson(candPath);
      const score = getDbRichnessScore(cand);
      if (cand && score > bestScore) {
        bestParsed = cand;
        bestScore = score;
        bestPath = candPath;
      }
    }
    if (bestParsed && bestScore > primaryScore) {
      console.warn(
        `[CentralDB] Asosiy baza bo'sh/kam — ${path.basename(bestPath)} (score=${bestScore}) dan avtomatik tiklanmoqda!`
      );
      parsed = bestParsed;
      recoveredFromBackup = true;
    }
  }

  if (parsed) {
    try {
      const rawDeletedIds = Array.isArray(parsed.deletedIds) ? parsed.deletedIds.map(String) : [];
      const deletedSet = new Set<string>(rawDeletedIds);
      const hadRetiredMissing = !deletedSet.has('ad_01');
      deletedSet.add('ad_01');
      const hadRetiredAdInDb =
        Array.isArray(parsed.ecoAds) && parsed.ecoAds.some((a: any) => String(a?.id || '') === 'ad_01');
      const hasShopArray = Array.isArray(parsed.shopItems);
      const loadedShopItems = (hasShopArray ? parsed.shopItems : defaults.shopItems).filter(
        (i: any) => !deletedSet.has(String(i?.id || ''))
      );
      const hasAdsArray = Array.isArray(parsed.ecoAds);
      const loadedAds = (hasAdsArray ? [...parsed.ecoAds] : [...defaults.ecoAds]).filter(
        (a: any) => !deletedSet.has(String(a?.id || ''))
      );
      if (!loadedAds.some((a: any) => a.placement === 'post_purchase')) {
        const seedPost = SEED_ECO_ADS.find((a) => a.placement === 'post_purchase');
        if (seedPost && !deletedSet.has(seedPost.id)) loadedAds.push(seedPost);
      }
      if (!loadedAds.some((a: any) => a.placement === 'earn_coins')) {
        const seedEarn = SEED_ECO_ADS.find((a) => a.placement === 'earn_coins');
        if (seedEarn && !deletedSet.has(seedEarn.id)) loadedAds.push(seedEarn);
      }
      const loadedOrders = (Array.isArray(parsed.shopOrders) ? parsed.shopOrders : []).map((o: any) => {
        if (o.itemImageUrl) return o;
        const matched = loadedShopItems.find((i: any) => i.id === o.itemId);
        return {
          ...o,
          itemImageUrl:
            matched?.imageUrl ||
            'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80',
        };
      });

      const currentWeek = getCurrentWeekWindow().weekKey;
      const parsedWeekly =
        parsed.weeklyChallenge && parsed.weeklyChallenge.weekKey === currentWeek
          ? parsed.weeklyChallenge
          : createDefaultWeeklyChallenge();

      const hydrated = {
        ...defaults,
        ...parsed,
        users: { ...(parsed.users || {}) },
        schools: (Array.isArray(parsed.schools) ? parsed.schools : []).map((s: any) => enrichSchoolProfile(s)),
        reports: Array.isArray(parsed.reports) ? parsed.reports : [],
        ambassadors: Array.isArray(parsed.ambassadors) ? parsed.ambassadors : [],
        roleRequests: Array.isArray(parsed.roleRequests) ? parsed.roleRequests : [],
        registrationApplications: Array.isArray(parsed.registrationApplications) ? parsed.registrationApplications : [],
        mediaSubmissions: Array.isArray(parsed.mediaSubmissions) ? parsed.mediaSubmissions : [],
        ecoTasks: Array.isArray(parsed.ecoTasks) ? parsed.ecoTasks : [],
        rewardSettings: {
          ...DEFAULT_REWARD_SETTINGS,
          ...(parsed.rewardSettings || {}),
        },
        shopItems: loadedShopItems,
        shopOrders: loadedOrders,
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        partners: Array.isArray(parsed.partners) && parsed.partners.length > 0 ? parsed.partners : defaults.partners,
        sponsorshipProjects: Array.isArray(parsed.sponsorshipProjects) && parsed.sponsorshipProjects.length > 0 ? parsed.sponsorshipProjects : defaults.sponsorshipProjects,
        sponsorshipProposals: Array.isArray(parsed.sponsorshipProposals) ? parsed.sponsorshipProposals : defaults.sponsorshipProposals,
        ecoAds: loadedAds,
        referrals: Array.isArray(parsed.referrals) ? parsed.referrals : [],
        broadcasts: Array.isArray(parsed.broadcasts) ? parsed.broadcasts : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
        mapLayers: Array.isArray(parsed.mapLayers) && parsed.mapLayers.length > 0 ? parsed.mapLayers : defaults.mapLayers,
        homePosts: (() => {
          const hasHomePostsArray = Array.isArray(parsed.homePosts);
          return (hasHomePostsArray ? parsed.homePosts : defaults.homePosts).filter(
            (p: any) => !deletedSet.has(String(p?.id || ''))
          );
        })(),
        monthlyAwards: Array.isArray(parsed.monthlyAwards) ? parsed.monthlyAwards : [],
        schoolCaptainAwards: Array.isArray(parsed.schoolCaptainAwards) ? parsed.schoolCaptainAwards : [],
        ratingConfigs: {
          schoolRatings:
            parsed.ratingConfigs?.schoolRatings && typeof parsed.ratingConfigs.schoolRatings === 'object'
              ? parsed.ratingConfigs.schoolRatings
              : {},
          districtStudentRatings:
            parsed.ratingConfigs?.districtStudentRatings &&
            typeof parsed.ratingConfigs.districtStudentRatings === 'object'
              ? parsed.ratingConfigs.districtStudentRatings
              : {},
        },
        studentMonthlyAwards: Array.isArray(parsed.studentMonthlyAwards) ? parsed.studentMonthlyAwards : [],
        chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : [],
        chatPermissions: Array.isArray(parsed.chatPermissions) ? parsed.chatPermissions : [],
        adRewardClaims: Array.isArray(parsed.adRewardClaims) ? parsed.adRewardClaims : [],
        userAdStates:
          parsed.userAdStates && typeof parsed.userAdStates === 'object' ? parsed.userAdStates : {},
        ecoMissions: (() => {
          const hasMissionsArray = Array.isArray(parsed.ecoMissions);
          const existingMissions = hasMissionsArray
            ? parsed.ecoMissions.filter(
                (m: any) =>
                  !deletedSet.has(String(m?.id || '')) &&
                  !(m.id === 'mission_quiz_01' && !m.updatedAt && (!Array.isArray(m.questions) || m.questions.length <= 1))
              )
            : defaults.ecoMissions.filter((m: any) => !deletedSet.has(String(m?.id || '')));
          if (!hasMissionsArray) return existingMissions;
          const merged = [...existingMissions];
          for (const seedM of SEED_ECO_MISSIONS) {
            if (!deletedSet.has(seedM.id) && !merged.some((m: any) => m.id === seedM.id)) {
              merged.push(seedM);
            }
          }
          return merged;
        })(),
        missionSubmissions: Array.isArray(parsed.missionSubmissions) ? parsed.missionSubmissions : [],
        missionCompletions:
          parsed.missionCompletions && typeof parsed.missionCompletions === 'object'
            ? parsed.missionCompletions
            : {},
        dailyMissions: Array.isArray(parsed.dailyMissions)
          ? parsed.dailyMissions.filter((m: any) => !deletedSet.has(String(m?.id || '')))
          : SEED_DAILY_MISSIONS.filter((m: any) => !deletedSet.has(String(m?.id || ''))),
        dailyMissionSubmissions: Array.isArray(parsed.dailyMissionSubmissions) ? parsed.dailyMissionSubmissions : [],
        dailyMissionCompletions:
          parsed.dailyMissionCompletions && typeof parsed.dailyMissionCompletions === 'object'
            ? parsed.dailyMissionCompletions
            : {},
        botStarters:
          parsed.botStarters && typeof parsed.botStarters === 'object' ? parsed.botStarters : {},
        deletedIds: Array.from(deletedSet),
        weeklyChallenge: parsedWeekly,
        registrationSessions: parsed.registrationSessions || {},
        dailyQuizClaims: parsed.dailyQuizClaims || {},
        dailyStreakClaims:
          parsed.dailyStreakClaims && typeof parsed.dailyStreakClaims === 'object'
            ? parsed.dailyStreakClaims
            : {},
        monthlyWheelSpins:
          parsed.monthlyWheelSpins && typeof parsed.monthlyWheelSpins === 'object'
            ? parsed.monthlyWheelSpins
            : {},
        rewardIdempotency:
          parsed.rewardIdempotency && typeof parsed.rewardIdempotency === 'object'
            ? parsed.rewardIdempotency
            : {},
        quizSessions:
          parsed.quizSessions && typeof parsed.quizSessions === 'object' ? parsed.quizSessions : {},
        quizDailyAttempts:
          parsed.quizDailyAttempts && typeof parsed.quizDailyAttempts === 'object'
            ? parsed.quizDailyAttempts
            : {},
        qrEcoScans: Array.isArray(parsed.qrEcoScans) ? parsed.qrEcoScans : [],
        schoolDuels: Array.isArray(parsed.schoolDuels) ? parsed.schoolDuels : [],
        certificates: Array.isArray(parsed.certificates) ? parsed.certificates : [],
        uidAliases:
          parsed.uidAliases && typeof parsed.uidAliases === 'object' ? parsed.uidAliases : {},
        userRoles:
          parsed.userRoles && typeof parsed.userRoles === 'object' ? parsed.userRoles : {},
        linkedAccounts:
          parsed.linkedAccounts && typeof parsed.linkedAccounts === 'object' ? parsed.linkedAccounts : {},
        activeSessions:
          parsed.activeSessions && typeof parsed.activeSessions === 'object' ? parsed.activeSessions : {},
        phoneOtps:
          parsed.phoneOtps && typeof parsed.phoneOtps === 'object' ? parsed.phoneOtps : {},
        telegramLinkTokens:
          parsed.telegramLinkTokens && typeof parsed.telegramLinkTokens === 'object'
            ? parsed.telegramLinkTokens
            : {},
        telegramLoginTokens:
          parsed.telegramLoginTokens && typeof parsed.telegramLoginTokens === 'object'
            ? parsed.telegramLoginTokens
            : {},
        siteSettings: sanitizeSiteSettingsPayload(parsed.siteSettings),
      };

      const { db: purgedDb, changed } = purgeDemoRecordsFromDb(hydrated);
      return { db: purgedDb, needsSave: changed || recoveredFromBackup || hadRetiredMissing || hadRetiredAdInDb };
    } catch (e) {
      console.error('[CentralDB] Error loading unified DB, using defaults:', e);
    }
  }

  return { db: defaults, needsSave: true };
}

const loadedDbResult = loadUnifiedDatabase();
export const centralDb: UnifiedDatabase = loadedDbResult.db;

let highWaterUserCount = Object.keys(centralDb.users || {}).length;
let highWaterSchoolCount = (centralDb.schools || []).length;
let highWaterStarterCount = Object.keys(centralDb.botStarters || {}).length;
let lastRollingSnapshotHour = '';

export function saveCentralDb(options?: { allowShrink?: boolean }) {
  try {
    const curUsers = Object.keys(centralDb.users || {}).length;
    const curSchools = (centralDb.schools || []).length;
    const curStarters = Object.keys(centralDb.botStarters || {}).length;

    // Zero-wipe safety shield: never let accidental empty state overwrite non-empty backups
    if (
      !options?.allowShrink &&
      ((highWaterUserCount > 0 && curUsers === 0) ||
        (highWaterStarterCount > 0 && curStarters === 0) ||
        (highWaterSchoolCount > 0 && curSchools === 0))
    ) {
      console.error(
        `[CentralDB SAFETY SHIELD] Blocked accidental empty overwrite (users: ${highWaterUserCount}->${curUsers}, starters: ${highWaterStarterCount}->${curStarters}, schools: ${highWaterSchoolCount}->${curSchools}).`
      );
      return;
    }

    highWaterUserCount = Math.max(highWaterUserCount, curUsers);
    highWaterSchoolCount = Math.max(highWaterSchoolCount, curSchools);
    highWaterStarterCount = Math.max(highWaterStarterCount, curStarters);

    centralDb.meta.updatedAt = new Date().toISOString();
    const serialized = JSON.stringify(centralDb, null, 2);
    if (!serialized || serialized.length < 20) return;

    const tmpPath = `${UNIFIED_DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, serialized, 'utf-8');
    fs.renameSync(tmpPath, UNIFIED_DB_PATH);

    const backupTmpPath = `${UNIFIED_DB_BACKUP_PATH}.tmp`;
    fs.writeFileSync(backupTmpPath, serialized, 'utf-8');
    fs.renameSync(backupTmpPath, UNIFIED_DB_BACKUP_PATH);

    if (curUsers > 0 || curSchools > 0 || curStarters > 0) {
      try {
        fs.mkdirSync(UNIFIED_DB_SNAPSHOTS_DIR, { recursive: true });
        const nonEmptyTmp = `${UNIFIED_DB_NONEMPTY_PATH}.tmp`;
        fs.writeFileSync(nonEmptyTmp, serialized, 'utf-8');
        fs.renameSync(nonEmptyTmp, UNIFIED_DB_NONEMPTY_PATH);

        const hourKey = centralDb.meta.updatedAt.slice(0, 13).replace(/[:T]/g, '-');
        if (hourKey !== lastRollingSnapshotHour) {
          lastRollingSnapshotHour = hourKey;
          const snapPath = path.join(UNIFIED_DB_SNAPSHOTS_DIR, `snapshot-${hourKey}.json`);
          fs.writeFileSync(snapPath, serialized, 'utf-8');

          const allSnaps = fs
            .readdirSync(UNIFIED_DB_SNAPSHOTS_DIR)
            .filter((f) => f.startsWith('snapshot-20') && f.endsWith('.json'))
            .sort();
          if (allSnaps.length > 12) {
            for (const stale of allSnaps.slice(0, allSnaps.length - 12)) {
              try {
                fs.unlinkSync(path.join(UNIFIED_DB_SNAPSHOTS_DIR, stale));
              } catch {}
            }
          }
        }
      } catch (snapErr: any) {
        console.warn('[CentralDB] Rolling snapshot warning:', snapErr?.message || snapErr);
      }
    }
  } catch (e) {
    console.error('[CentralDB] Failed to save unified database:', e);
  }
}

export function normalizeSchoolNumber(schoolName?: string, explicitNumber?: string): string {
  const ident = extractSchoolIdentity(schoolName, explicitNumber);
  return ident.number || '';
}

export function getSchoolLiveStudentCount(school: any): number {
  const usersList = Object.values(centralDb.users || {});
  const targetId = String(school?.id || '').trim();
  const targetKey = getSchoolCanonicalKey(school);
  const seenUids = new Set<string>();

  for (const u of usersList as any[]) {
    if (!u || typeof u !== 'object') continue;
    const uid = String(u.uid || u.userId || '').trim();
    if (!uid || seenUids.has(uid)) continue;

    if (targetId && u.schoolId && String(u.schoolId).trim() === targetId) {
      seenUids.add(uid);
      continue;
    }

    if (targetKey) {
      const userSchoolKey = getSchoolCanonicalKey({
        schoolName: u.schoolName,
        schoolNumber: u.schoolNumber,
        region: u.region,
        district: u.district,
      });
      if (userSchoolKey && userSchoolKey === targetKey) {
        seenUids.add(uid);
      }
    }
  }
  return seenUids.size;
}

export function getDistrictLiveParticipantCount(region?: string, district?: string): number {
  const targetDistKey = normalizeDistrictKey(district);
  const targetRegKey = normalizeRegionKey(region);
  if (!targetDistKey) return 0;

  const usersList = Object.values(centralDb.users || {});
  const seenUids = new Set<string>();
  for (const u of usersList as any[]) {
    if (!u || typeof u !== 'object') continue;
    const uDistKey = normalizeDistrictKey(u.district);
    const uRegKey = normalizeRegionKey(u.region);
    if (uDistKey !== targetDistKey) continue;
    if (targetRegKey && uRegKey && uRegKey !== targetRegKey) continue;
    seenUids.add(String(u.uid));
  }
  return seenUids.size;
}

function extractNumericTelegramId(raw?: unknown): string {
  if (raw === undefined || raw === null) return '';
  const s = String(raw).trim();
  if (!s) return '';
  if (s.startsWith('user_tg_')) {
    const sub = s.slice('user_tg_'.length).trim();
    return /^-?\d{4,}$/.test(sub) ? sub : '';
  }
  return /^-?\d{4,}$/.test(s) ? s : '';
}

function ensureBotStarterRecord(
  chatIdRaw: unknown,
  username?: string,
  firstName?: string,
  seenAt?: string
): boolean {
  const key = extractNumericTelegramId(chatIdRaw);
  if (!key) return false;
  if (!centralDb.botStarters || typeof centralDb.botStarters !== 'object') {
    centralDb.botStarters = {};
  }
  const existing = centralDb.botStarters[key];
  const nowIso = seenAt || new Date().toISOString();
  if (!existing) {
    centralDb.botStarters[key] = {
      chatId: key,
      username: username || '',
      firstName: firstName || '',
      startedAt: nowIso,
      lastSeenAt: nowIso,
    };
    return true;
  }
  let updated = false;
  if (username && !existing.username) {
    existing.username = username;
    updated = true;
  }
  if (firstName && !existing.firstName) {
    existing.firstName = firstName;
    updated = true;
  }
  if (seenAt && (!existing.lastSeenAt || seenAt > existing.lastSeenAt)) {
    existing.lastSeenAt = seenAt;
    updated = true;
  }
  return updated;
}

export function reconcileAllUsersAndBotStarters(): boolean {
  let changed = false;
  if (!centralDb.users || typeof centralDb.users !== 'object') {
    centralDb.users = {};
    changed = true;
  }
  if (!centralDb.botStarters || typeof centralDb.botStarters !== 'object') {
    centralDb.botStarters = {};
    changed = true;
  }

  // 1. Sync Telegram IDs from registered users -> botStarters
  for (const u of Object.values(centralDb.users) as any[]) {
    if (!u || typeof u !== 'object') continue;
    const tgId =
      extractNumericTelegramId(u.telegramId) ||
      extractNumericTelegramId(u.telegramChatId) ||
      extractNumericTelegramId(u.chatId) ||
      extractNumericTelegramId(u.uid);
    if (tgId) {
      if (!u.telegramId) {
        u.telegramId = Number(tgId) || tgId;
        u.telegramChatId = tgId;
        u.chatId = tgId;
        changed = true;
      }
      if (
        ensureBotStarterRecord(
          tgId,
          u.telegramUsername,
          u.fullName,
          u.lastUpdated || u.registrationDate || u.createdAt
        )
      ) {
        changed = true;
      }
    }
  }

  // 2. Backfill botStarters from active/saved registration sessions
  for (const [chatKey, sess] of Object.entries(centralDb.registrationSessions || {}) as [string, any][]) {
    const sessTs = sess?.updatedAt ? new Date(Number(sess.updatedAt)).toISOString() : undefined;
    if (ensureBotStarterRecord(chatKey, sess?.username, sess?.fullName, sessTs)) {
      changed = true;
    }
  }

  // 3. Reconstruct any missing users/starters from child collections
  const ensureRecoveredUserFromChild = (params: {
    uid?: string;
    telegramId?: unknown;
    fullName?: string;
    username?: string;
    phoneNumber?: string;
    schoolId?: string;
    schoolName?: string;
    schoolNumber?: string;
    region?: string;
    district?: string;
    role?: string;
    createdAt?: string;
  }) => {
    const tgId = extractNumericTelegramId(params.telegramId) || extractNumericTelegramId(params.uid);
    if (tgId) {
      if (ensureBotStarterRecord(tgId, params.username, params.fullName, params.createdAt)) {
        changed = true;
      }
    }
    const rawUid = String(params.uid || (tgId ? `user_tg_${tgId}` : '')).trim();
    if (!rawUid || rawUid === 'system' || rawUid === 'anonymous') return;
    const existing = findUserByAnyIdentifier({
      uid: rawUid,
      telegramId: tgId || undefined,
      phoneNumber: params.phoneNumber,
    });
    if (existing) {
      if (tgId && !existing.telegramId) {
        existing.telegramId = Number(tgId) || tgId;
        existing.telegramChatId = tgId;
        existing.chatId = tgId;
        changed = true;
      }
      const existingIdent = extractSchoolIdentity(existing.schoolName);
      const childIdent = extractSchoolIdentity(params.schoolName, params.schoolNumber);
      if (existingIdent.isPlaceholder && !childIdent.isPlaceholder && params.schoolName) {
        existing.schoolId = params.schoolId || existing.schoolId;
        existing.schoolName = params.schoolName;
        existing.schoolNumber = params.schoolNumber || childIdent.number || '';
        existing.region = params.region || existing.region || 'Toshkent shahri';
        existing.district = params.district || existing.district || 'Shayxontohur tumani';
        changed = true;
      }
      return;
    }
    // Only materialize a user profile if child record carries a meaningful identity (name or school or telegram)
    if (!params.fullName && !tgId && !params.schoolName) return;
    const canonUid = resolveCanonicalUid(rawUid) || rawUid;
    centralDb.users[canonUid] = syncUserStatsConsistency({
      uid: canonUid,
      userId: canonUid,
      fullName: params.fullName || 'Eko-Qahramon',
      email: tgId ? `${tgId}@telegram.ecohero.uz` : `${canonUid}@ecohero.uz`,
      ...(tgId ? { telegramId: Number(tgId) || tgId, telegramChatId: tgId, chatId: tgId, telegramAuth: true } : {}),
      ...(params.username ? { telegramUsername: params.username } : {}),
      ...(params.phoneNumber ? { phoneNumber: params.phoneNumber } : {}),
      schoolId: params.schoolId || 'school_new',
      schoolName: params.schoolName || 'Maktab kiritilmagan',
      schoolNumber: params.schoolNumber || '',
      region: params.region || 'Toshkent shahri',
      district: params.district || '',
      role: params.role || 'student',
      approvedRoles: [params.role || 'student'],
      ecoCoins: 0,
      ecoXP: 0,
      level: 1,
      isOnboarded: Boolean(params.schoolName && params.schoolName !== 'Maktab kiritilmagan'),
      recoveredFromChildRecords: true,
      registrationDate: params.createdAt || new Date().toISOString(),
    });
    changed = true;
  };

  for (const r of centralDb.reports || []) {
    if (!r || typeof r !== 'object') continue;
    ensureRecoveredUserFromChild({
      uid: r.reporterUid || r.authorUid,
      telegramId: r.authorTelegramId || r.telegramId,
      fullName: r.reporterName || r.authorName,
      schoolId: r.schoolId,
      schoolName: r.schoolName || r.authorSchool,
      region: r.region,
      district: r.district,
      createdAt: r.createdAt,
    });
  }
  for (const m of centralDb.mediaSubmissions || []) {
    if (!m || typeof m !== 'object') continue;
    ensureRecoveredUserFromChild({
      uid: m.userId,
      telegramId: m.telegramId,
      fullName: m.userName,
      schoolId: m.schoolId,
      schoolName: m.schoolName,
      region: m.region,
      district: m.district,
      role: m.userRole,
      createdAt: m.createdAt,
    });
  }
  for (const app of centralDb.registrationApplications || []) {
    if (!app || typeof app !== 'object') continue;
    ensureRecoveredUserFromChild({
      uid: app.userId,
      telegramId: app.telegramId,
      fullName: app.fullName,
      username: app.telegramUsername,
      phoneNumber: app.contactInfo,
      schoolId: app.schoolId,
      schoolName: app.officialSchoolName,
      schoolNumber: app.schoolNumber,
      region: app.region,
      district: app.district,
      createdAt: app.createdAt,
    });
  }
  for (const rr of centralDb.roleRequests || []) {
    if (!rr || typeof rr !== 'object') continue;
    ensureRecoveredUserFromChild({
      uid: rr.userId,
      telegramId: rr.telegramId,
      fullName: rr.fullName,
      schoolId: rr.schoolId,
      schoolName: rr.schoolName,
      region: rr.region,
      district: rr.district,
      createdAt: rr.createdAt,
    });
  }
  for (const amb of centralDb.ambassadors || []) {
    if (!amb || typeof amb !== 'object') continue;
    ensureRecoveredUserFromChild({
      uid: amb.uid || amb.id,
      telegramId: amb.telegramId,
      fullName: amb.fullName,
      schoolId: amb.schoolId,
      schoolName: amb.schoolName,
      region: amb.region,
      district: amb.district,
      role: 'ambassador',
      createdAt: amb.joinedAt || amb.createdAt,
    });
  }
  for (const ord of centralDb.shopOrders || []) {
    if (!ord || typeof ord !== 'object') continue;
    ensureRecoveredUserFromChild({
      uid: ord.userId,
      fullName: ord.userName,
      schoolId: ord.schoolId,
      schoolName: ord.schoolName,
      createdAt: ord.createdAt,
    });
  }
  for (const tok of Object.values(centralDb.telegramLoginTokens || {}) as any[]) {
    if (tok?.telegramId && ensureBotStarterRecord(tok.telegramId, undefined, undefined, tok.createdAt)) {
      changed = true;
    }
  }
  for (const scan of centralDb.qrEcoScans || []) {
    if (!scan || typeof scan !== 'object') continue;
    ensureRecoveredUserFromChild({
      uid: scan.studentUid,
      fullName: scan.studentName,
      schoolId: scan.schoolId,
      schoolName: scan.schoolName,
      createdAt: scan.createdAt,
    });
  }
  for (const ref of centralDb.referrals || []) {
    if (!ref || typeof ref !== 'object') continue;
    if (ensureBotStarterRecord(ref.referrerUid, undefined, undefined, ref.createdAt)) changed = true;
    if (ensureBotStarterRecord(ref.referredUid, undefined, ref.referredName, ref.createdAt)) changed = true;
  }
  for (const log of centralDb.auditLogs || []) {
    if (!log || typeof log !== 'object') continue;
    if (ensureBotStarterRecord(log.actorUid, undefined, log.actorName, log.timestamp)) changed = true;
  }

  return changed;
}

export function reconcileSchoolsAndStudents(persistIfChanged = false): boolean {
  let changed = reconcileAllUsersAndBotStarters();
  if (!Array.isArray(centralDb.schools)) {
    centralDb.schools = [];
    changed = true;
  }

  // 1. Deduplicate existing schools by canonical key (region + district + schoolKind + schoolNumber/name)
  const canonicalMap = new Map<string, any>();
  const idRedirectMap = new Map<string, { targetId: string; targetName: string }>();
  const dedupedSchools: any[] = [];

  for (const rawSchool of centralDb.schools) {
    if (!rawSchool || typeof rawSchool !== 'object') continue;
    const school = enrichSchoolProfile(rawSchool);
    const canonKey = getSchoolCanonicalKey(school) || String(school.id || '');
    const existing = canonicalMap.get(canonKey);

    if (!existing) {
      canonicalMap.set(canonKey, school);
      dedupedSchools.push(school);
    } else {
      changed = true;
      idRedirectMap.set(String(school.id), { targetId: String(existing.id), targetName: String(existing.name) });
      existing.totalCoins = Math.max(Number(existing.totalCoins || 0), 0) + Math.max(Number(school.totalCoins || 0), 0);
      existing.treesPlanted = Number(existing.treesPlanted || 0) + Number(school.treesPlanted || 0);
      existing.cleanupsCompleted = Number(existing.cleanupsCompleted || 0) + Number(school.cleanupsCompleted || 0);
      if ((!existing.ambassadorName || existing.ambassadorName === 'Tayinlanmagan') && school.ambassadorName && school.ambassadorName !== 'Tayinlanmagan') {
        existing.ambassadorName = school.ambassadorName;
      }
      if (!existing.adminEmail && school.adminEmail) existing.adminEmail = school.adminEmail;
      if (String(school.name || '').length > String(existing.name || '').length && /maktab|litsey|kollej/i.test(String(school.name))) {
        if (!/maktab|litsey|kollej/i.test(String(existing.name))) {
          existing.name = school.name;
        }
      }
    }
  }

  if (dedupedSchools.length !== centralDb.schools.length) {
    centralDb.schools = dedupedSchools;
    changed = true;
  }

  const schoolById = new Map<string, any>();
  for (const s of centralDb.schools) {
    schoolById.set(String(s.id), s);
  }

  // 2. Ensure every user with a real schoolName points to their canonical school in centralDb.schools
  for (const u of Object.values(centralDb.users || {}) as any[]) {
    if (!u || typeof u !== 'object') continue;
    const oldSid = String(u.schoolId || '').trim();
    if (oldSid && idRedirectMap.has(oldSid)) {
      const redir = idRedirectMap.get(oldSid)!;
      u.schoolId = redir.targetId;
      u.schoolName = redir.targetName;
      changed = true;
    }

    const sName = String(u.schoolName || '').trim();
    const ident = extractSchoolIdentity(sName, u.schoolNumber);
    const isCentralHq = oldSid === 'central_hq' || normalizeUzText(sName).includes('markaziy boshqarma');
    if (ident.isPlaceholder || isCentralHq) continue;

    const currentSchool = oldSid && schoolById.get(oldSid);
    if (!currentSchool || oldSid === 'school_custom' || oldSid === 'school_new') {
      const linked = findOrCreateSchoolInternal(
        {
          schoolId: currentSchool ? currentSchool.id : undefined,
          schoolName: sName,
          schoolNumber: u.schoolNumber,
          region: u.region || 'Toshkent shahri',
          district: u.district || 'Shayxontohur tumani',
        },
        false
      );
      if (linked) {
        if (u.schoolId !== linked.id || u.schoolName !== linked.name) {
          u.schoolId = linked.id;
          u.schoolName = linked.name;
          u.schoolNumber = linked.number || ident.number || u.schoolNumber || '';
          changed = true;
        }
        schoolById.set(String(linked.id), linked);
      }
    }
  }

  // 2b. Recover missing schools referenced by child records (reports, media, applications, ambassadors)
  const schoolCandidates = [
    ...(centralDb.reports || []).map((r: any) => ({
      schoolId: r?.schoolId,
      schoolName: r?.schoolName || r?.authorSchool,
      region: r?.region,
      district: r?.district,
    })),
    ...(centralDb.mediaSubmissions || []).map((m: any) => ({
      schoolId: m?.schoolId,
      schoolName: m?.schoolName,
      region: m?.region,
      district: m?.district,
    })),
    ...(centralDb.registrationApplications || []).map((a: any) => ({
      schoolId: a?.schoolId,
      schoolName: a?.officialSchoolName,
      schoolNumber: a?.schoolNumber,
      region: a?.region,
      district: a?.district,
    })),
    ...(centralDb.ambassadors || []).map((amb: any) => ({
      schoolId: amb?.schoolId,
      schoolName: amb?.schoolName,
      region: amb?.region,
      district: amb?.district,
      ambassadorName: amb?.fullName,
    })),
  ];
  for (const cand of schoolCandidates) {
    const sName = String(cand.schoolName || '').trim();
    const ident = extractSchoolIdentity(sName, (cand as any).schoolNumber);
    if (ident.isPlaceholder || normalizeUzText(sName).includes('markaziy boshqarma')) continue;
    const sid = String(cand.schoolId || '').trim();
    if (!sid || !schoolById.has(sid)) {
      const linked = findOrCreateSchoolInternal(
        {
          schoolId: sid && sid !== 'school_new' && sid !== 'school_custom' ? sid : undefined,
          schoolName: sName,
          schoolNumber: (cand as any).schoolNumber,
          region: cand.region || 'Toshkent shahri',
          district: cand.district || 'Shayxontohur tumani',
          ambassadorName: (cand as any).ambassadorName,
        },
        false
      );
      if (linked) {
        schoolById.set(String(linked.id), linked);
        changed = true;
      }
    }
  }

  // 3. Re-point duplicate schoolIds in child records
  if (idRedirectMap.size > 0) {
    const collections = [
      centralDb.reports,
      centralDb.mediaSubmissions,
      centralDb.ecoTasks,
      centralDb.shopOrders,
      centralDb.ambassadors,
      centralDb.registrationApplications,
      centralDb.roleRequests,
      centralDb.qrEcoScans,
    ];
    for (const arr of collections) {
      for (const item of arr || []) {
        if (!item || typeof item !== 'object') continue;
        const redir = item.schoolId ? idRedirectMap.get(String(item.schoolId)) : null;
        if (redir) {
          item.schoolId = redir.targetId;
          if ('schoolName' in item) item.schoolName = redir.targetName;
          changed = true;
        }
      }
    }
  }

  // 4. Sync exact live student counts on every school
  for (const s of centralDb.schools) {
    const liveCount = getSchoolLiveStudentCount(s);
    if (s.registeredStudentsCount !== liveCount || s.studentsCount !== liveCount) {
      s.registeredStudentsCount = liveCount;
      s.studentsCount = liveCount;
      changed = true;
    }
  }

  if (changed && persistIfChanged) {
    recalculateSchoolRanks();
    saveCentralDb();
  }
  return changed;
}

export interface DetectedBotUserEntry {
  key: string;
  uid: string;
  telegramId: string;
  username: string;
  fullName: string;
  phoneNumber: string;
  role: string;
  schoolId: string;
  schoolName: string;
  region: string;
  district: string;
  ecoCoins: number;
  isOnboarded: boolean;
  hasTelegramBot: boolean;
  sources: string[];
  startedAt: string;
  lastSeenAt: string;
}

export function getDetectedBotUsersReport() {
  reconcileSchoolsAndStudents(false);
  const metrics = computeLiveMetrics();

  const byKey = new Map<string, DetectedBotUserEntry>();
  const touchEntry = (
    key: string,
    patch: Partial<DetectedBotUserEntry>,
    sourceLabel: string
  ) => {
    const cur = byKey.get(key) || {
      key,
      uid: patch.uid || '',
      telegramId: patch.telegramId || '',
      username: patch.username || '',
      fullName: patch.fullName || 'Noma\'lum foydalanuvchi',
      phoneNumber: patch.phoneNumber || '',
      role: patch.role || 'student',
      schoolId: patch.schoolId || '',
      schoolName: patch.schoolName || '',
      region: patch.region || '',
      district: patch.district || '',
      ecoCoins: Number(patch.ecoCoins || 0),
      isOnboarded: Boolean(patch.isOnboarded),
      hasTelegramBot: Boolean(patch.hasTelegramBot || patch.telegramId),
      sources: [],
      startedAt: patch.startedAt || '',
      lastSeenAt: patch.lastSeenAt || '',
    };

    if (patch.uid && !cur.uid) cur.uid = patch.uid;
    if (patch.telegramId && !cur.telegramId) cur.telegramId = patch.telegramId;
    if (patch.username && !cur.username) cur.username = patch.username;
    if (
      patch.fullName &&
      (!cur.fullName || cur.fullName === 'Noma\'lum foydalanuvchi' || cur.fullName === 'Eko-Qahramon')
    ) {
      cur.fullName = patch.fullName;
    }
    if (patch.phoneNumber && !cur.phoneNumber) cur.phoneNumber = patch.phoneNumber;
    if (patch.role && cur.role === 'student') cur.role = patch.role;
    if (patch.schoolId && (!cur.schoolId || cur.schoolId === 'school_new')) cur.schoolId = patch.schoolId;
    if (
      patch.schoolName &&
      (!cur.schoolName || cur.schoolName === 'Maktab kiritilmagan')
    ) {
      cur.schoolName = patch.schoolName;
    }
    if (patch.region && !cur.region) cur.region = patch.region;
    if (patch.district && !cur.district) cur.district = patch.district;
    if (typeof patch.ecoCoins === 'number') {
      cur.ecoCoins = Math.max(cur.ecoCoins, patch.ecoCoins);
    }
    if (patch.isOnboarded) cur.isOnboarded = true;
    if (patch.hasTelegramBot || patch.telegramId) cur.hasTelegramBot = true;
    if (patch.startedAt && (!cur.startedAt || patch.startedAt < cur.startedAt)) {
      cur.startedAt = patch.startedAt;
    }
    if (patch.lastSeenAt && (!cur.lastSeenAt || patch.lastSeenAt > cur.lastSeenAt)) {
      cur.lastSeenAt = patch.lastSeenAt;
    }
    if (!cur.sources.includes(sourceLabel)) {
      cur.sources.push(sourceLabel);
    }
    byKey.set(key, cur);
  };

  for (const [chatId, st] of Object.entries(centralDb.botStarters || {}) as [string, any][]) {
    if (!chatId) continue;
    touchEntry(
      `tg:${chatId}`,
      {
        telegramId: String(chatId),
        username: st?.username || '',
        fullName: st?.firstName || st?.username || `TG #${chatId}`,
        hasTelegramBot: true,
        startedAt: st?.startedAt || '',
        lastSeenAt: st?.lastSeenAt || st?.startedAt || '',
      },
      'botStarters'
    );
  }

  for (const u of Object.values(centralDb.users || {}) as any[]) {
    if (!u || typeof u !== 'object') continue;
    const tgId =
      extractNumericTelegramId(u.telegramId) ||
      extractNumericTelegramId(u.telegramChatId) ||
      extractNumericTelegramId(u.chatId) ||
      extractNumericTelegramId(u.uid);
    const key = tgId ? `tg:${tgId}` : `uid:${u.uid}`;
    touchEntry(
      key,
      {
        uid: String(u.uid || ''),
        telegramId: tgId,
        username: u.telegramUsername || '',
        fullName: u.fullName || '',
        phoneNumber: u.phoneNumber || '',
        role: u.role || 'student',
        schoolId: u.schoolId || '',
        schoolName: u.schoolName || '',
        region: u.region || '',
        district: u.district || '',
        ecoCoins: Number(u.ecoCoins || 0),
        isOnboarded: Boolean(u.isOnboarded),
        hasTelegramBot: Boolean(tgId || u.telegramAuth || u.telegramUsername),
        startedAt: u.registrationDate || u.createdAt || '',
        lastSeenAt: u.lastUpdated || u.registrationDate || '',
      },
      'users'
    );
  }

  for (const [chatKey, sess] of Object.entries(centralDb.registrationSessions || {}) as [string, any][]) {
    const tgId = extractNumericTelegramId(chatKey);
    if (!tgId) continue;
    touchEntry(
      `tg:${tgId}`,
      {
        telegramId: tgId,
        fullName: sess?.fullName || '',
        phoneNumber: sess?.phoneNumber || '',
        schoolName: sess?.schoolName || '',
        region: sess?.region || '',
        district: sess?.district || '',
        hasTelegramBot: true,
        lastSeenAt: sess?.updatedAt ? new Date(Number(sess.updatedAt)).toISOString() : '',
      },
      'sessions'
    );
  }

  const recordChildPresence = (uidRaw: unknown, tgRaw: unknown, nameRaw: unknown, schoolNameRaw: unknown, tsRaw: unknown, src: string) => {
    const tgId = extractNumericTelegramId(tgRaw) || extractNumericTelegramId(uidRaw);
    const uidStr = String(uidRaw || '').trim();
    if (!tgId && !uidStr) return;
    const key = tgId ? `tg:${tgId}` : `uid:${uidStr}`;
    touchEntry(
      key,
      {
        uid: uidStr,
        telegramId: tgId,
        fullName: nameRaw ? String(nameRaw) : '',
        schoolName: schoolNameRaw ? String(schoolNameRaw) : '',
        hasTelegramBot: Boolean(tgId),
        lastSeenAt: tsRaw ? String(tsRaw) : '',
      },
      src
    );
  };

  for (const r of centralDb.reports || []) {
    recordChildPresence(r?.reporterUid, r?.authorTelegramId, r?.reporterName, r?.schoolName, r?.createdAt, 'reports');
  }
  for (const m of centralDb.mediaSubmissions || []) {
    recordChildPresence(m?.userId, m?.telegramId, m?.userName, m?.schoolName, m?.createdAt, 'media');
  }
  for (const a of centralDb.registrationApplications || []) {
    recordChildPresence(a?.userId, a?.telegramId, a?.fullName, a?.officialSchoolName, a?.createdAt, 'applications');
  }
  for (const o of centralDb.shopOrders || []) {
    recordChildPresence(o?.userId, undefined, o?.userName, o?.schoolName, o?.createdAt, 'shopOrders');
  }

  const users = Array.from(byKey.values()).sort((a, b) => {
    const tA = Date.parse(a.lastSeenAt || a.startedAt || '') || 0;
    const tB = Date.parse(b.lastSeenAt || b.startedAt || '') || 0;
    return tB - tA;
  });

  const persistentVolumeActive = Boolean(
    String(process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || '').trim()
  );

  return {
    users,
    summary: {
      botUsersCount: metrics.botUsersCount,
      totalDetectedUsers: users.length,
      registeredUsersCount: metrics.totalUsers,
      onboardedUsersCount: users.filter((u) => u.isOnboarded).length,
      botOnlyVisitorsCount: users.filter((u) => u.hasTelegramBot && !u.isOnboarded).length,
      totalSchools: metrics.totalSchools,
      persistentVolumeActive,
      dataDir: DATA_ROOT_DIR,
      snapshotsCount: listRecentSnapshotFiles().length,
      lastUpdatedAt: centralDb.meta?.updatedAt || new Date().toISOString(),
    },
  };
}

export function getLiveSchoolsList(includeAdminEmail = false): any[] {
  reconcileSchoolsAndStudents(false);
  recalculateSchoolRanks();
  return (centralDb.schools || []).map((s: any) => {
    const liveStudents = getSchoolLiveStudentCount(s);
    const enriched = {
      ...s,
      registeredStudentsCount: liveStudents,
      studentsCount: liveStudents,
    };
    if (includeAdminEmail) return enriched;
    const { adminEmail: _ae, ...rest } = enriched;
    return rest;
  });
}

export function computeLiveMetrics() {
  reconcileSchoolsAndStudents(false);
  const usersList = Object.values(centralDb.users || {});
  const schoolsList = centralDb.schools || [];
  const reportsList = centralDb.reports || [];
  const mediaList = centralDb.mediaSubmissions || [];
  const ambassadorsList = centralDb.ambassadors || [];
  const roleRequestsList = centralDb.roleRequests || [];
  const regAppsList = centralDb.registrationApplications || [];
  const shopOrdersList = centralDb.shopOrders || [];
  const regSessions = centralDb.registrationSessions || {};

  const resolvedReports = reportsList.filter((r: any) =>
    ['resolved', 'RESOLVED'].includes(String(r?.status || ''))
  ).length;

  const userTrees = usersList.reduce((acc: number, u: any) => acc + Number(u?.treesPlanted || 0), 0);
  const schoolTrees = schoolsList.reduce((acc: number, s: any) => acc + Number(s?.treesPlanted || 0), 0);
  const approvedTreeMedia = mediaList.filter(
    (m: any) =>
      m?.status === 'APPROVED' &&
      (m?.activityCategory === 'tree_planting' || m?.activityCategory === 'school_garden')
  ).length;
  const treesPlanted = Math.max(schoolTrees, userTrees + approvedTreeMedia);

  const activeAmbassadors = new Set([
    ...ambassadorsList.filter((a: any) => a?.status !== 'revoked').map((a: any) => a.uid || a.id),
    ...usersList.filter((u: any) => u?.role === 'ambassador').map((u: any) => u.uid),
  ]).size;

  const botUserIds = new Set<string>();
  for (const starterKey of Object.keys(centralDb.botStarters || {})) {
    if (starterKey) botUserIds.add(String(starterKey));
  }
  for (const u of usersList as any[]) {
    if (u?.telegramId || u?.telegramChatId || u?.chatId || u?.telegramAuth || u?.telegramUsername) {
      const key = String(u.telegramId || u.telegramChatId || u.chatId || u.uid);
      botUserIds.add(key);
    }
  }
  for (const chatKey of Object.keys(regSessions)) {
    if (chatKey) botUserIds.add(String(chatKey));
  }

  const districtKeys = new Set<string>();
  const regionKeys = new Set<string>();
  for (const s of schoolsList as any[]) {
    const regKey = normalizeRegionKey(s?.region);
    const distKey = normalizeDistrictKey(s?.district);
    if (regKey) regionKeys.add(regKey);
    if (distKey) districtKeys.add(`${regKey}__${distKey}`);
  }
  for (const u of usersList as any[]) {
    const regKey = normalizeRegionKey(u?.region);
    const distKey = normalizeDistrictKey(u?.district);
    if (regKey) regionKeys.add(regKey);
    if (distKey) districtKeys.add(`${regKey}__${distKey}`);
  }

  const schoolCaptainsCount = (usersList as any[]).filter((u: any) => u?.role === 'school_admin').length;
  const pendingApplicationsCount =
    roleRequestsList.filter((r: any) => r?.status === 'pending').length +
    regAppsList.filter((a: any) => a?.status === 'pending').length;

  return {
    totalSchools: schoolsList.length,
    totalUsers: usersList.length,
    botUsersCount: botUserIds.size,
    totalDistricts: districtKeys.size,
    totalRegions: regionKeys.size,
    schoolCaptainsCount,
    pendingApplicationsCount,
    shopOrdersCount: shopOrdersList.length,
    resolvedReports,
    totalReports: reportsList.length,
    treesPlanted,
    activeAmbassadors,
  };
}

export function recalculateSchoolRanks() {
  const sorted = [...centralDb.schools].sort((a, b) => (b.totalCoins || 0) - (a.totalCoins || 0));
  sorted.forEach((s, idx) => {
    s.ratingRank = idx + 1;
  });
}

function findOrCreateSchoolInternal(
  params: {
    schoolId?: string;
    schoolName: string;
    schoolNumber?: string;
    region: string;
    district: string;
    coinsDelta?: number;
    incrementStudents?: boolean;
    treesDelta?: number;
    cleanupsDelta?: number;
    ambassadorName?: string;
    adminEmail?: string;
  },
  shouldSave = true
) {
  const cleanName = String(params.schoolName || '').trim();
  const region = String(params.region || 'Toshkent shahri').trim();
  const district = String(params.district || 'Markaziy tumani').trim();
  const ident = extractSchoolIdentity(cleanName, params.schoolNumber);

  if (ident.isPlaceholder) {
    return null;
  }

  const targetRegKey = normalizeRegionKey(region);
  const targetDistKey = normalizeDistrictKey(district);
  const targetCanonKey = getSchoolCanonicalKey({
    schoolName: cleanName,
    schoolNumber: params.schoolNumber,
    region,
    district,
  });

  let school = centralDb.schools.find((s) => {
    if (
      params.schoolId &&
      params.schoolId !== 'school_custom' &&
      params.schoolId !== 'school_new' &&
      s.id === params.schoolId &&
      normalizeRegionKey(s.region) === targetRegKey &&
      (!targetDistKey || normalizeDistrictKey(s.district) === targetDistKey)
    ) {
      return true;
    }
    const sCanonKey = getSchoolCanonicalKey(s);
    if (sCanonKey && targetCanonKey && sCanonKey === targetCanonKey) {
      return true;
    }
    return false;
  });

  if (!school) {
    const slugRegion = targetRegKey || 'toshkent_sh';
    const slugDistrict = targetDistKey || 'markaziy';
    const slugSchool = ident.number ? `${ident.kind}_${ident.number}` : `${ident.kind}_${ident.nameSlug}`;
    const id = `school_${slugRegion}_${slugDistrict}_${slugSchool}`.slice(0, 80);
    const coords = REGION_COORDS[region] || { lat: 41.2995, lng: 69.2401 };
    const jitter = () => (Math.random() - 0.5) * 0.02;

    const cleanLower = normalizeUzText(cleanName);
    const hasSchoolWord = /\b(maktab|litsey|kollej|texnikum|idum|idumi)\b/.test(cleanLower);
    const displayName = hasSchoolWord
      ? cleanName
      : `${region.split(' ')[0]} ${district.split(' ')[0]} ${ident.number ? `${ident.number}-maktab` : `${cleanName}-maktab`}`;

    school = enrichSchoolProfile({
      id,
      name: displayName,
      number: ident.number || cleanName.slice(0, 20),
      region,
      district,
      address: `${district}, ${region}`,
      totalCoins: Math.max(0, params.coinsDelta || 0),
      registeredStudentsCount: params.incrementStudents ? 1 : 0,
      studentsCount: params.incrementStudents ? 1 : 0,
      treesPlanted: params.treesDelta || 0,
      cleanupsCompleted: params.cleanupsDelta || 0,
      ambassadorName: params.ambassadorName || 'Tayinlanmagan',
      adminEmail: params.adminEmail || '',
      ratingRank: centralDb.schools.length + 1,
      status: 'active',
      createdAt: new Date().toISOString(),
      lat: coords.lat + jitter(),
      lng: coords.lng + jitter(),
    });
    centralDb.schools.push(school);
  } else {
    if (params.coinsDelta) {
      school.totalCoins = (school.totalCoins || 0) + params.coinsDelta;
    }
    if (params.treesDelta) {
      school.treesPlanted = (school.treesPlanted || 0) + params.treesDelta;
    }
    if (params.cleanupsDelta) {
      school.cleanupsCompleted = (school.cleanupsCompleted || 0) + params.cleanupsDelta;
    }
    if (params.ambassadorName && (!school.ambassadorName || school.ambassadorName === 'Tayinlanmagan')) {
      school.ambassadorName = params.ambassadorName;
    }
    const liveCount = getSchoolLiveStudentCount(school);
    school.registeredStudentsCount = Math.max(liveCount, params.incrementStudents ? 1 : 0);
    school.studentsCount = school.registeredStudentsCount;
  }

  if (shouldSave) {
    recalculateSchoolRanks();
    saveCentralDb();
  }
  return school;
}

export function findOrCreateSchool(params: {
  schoolId?: string;
  schoolName: string;
  schoolNumber?: string;
  region: string;
  district: string;
  coinsDelta?: number;
  incrementStudents?: boolean;
  treesDelta?: number;
  cleanupsDelta?: number;
  ambassadorName?: string;
  adminEmail?: string;
}) {
  return findOrCreateSchoolInternal(params, true);
}

function stripOversizedDataUrls(value: any): any {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') {
    if (value.startsWith('data:image/') && value.length > 4000) return '';
    return value;
  }
  if (Array.isArray(value)) return value.map(stripOversizedDataUrls);
  if (typeof value === 'object') {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) out[k] = stripOversizedDataUrls(v);
    }
    return out;
  }
  return value;
}

export function exportCompactBackupSnapshot() {
  reconcileSchoolsAndStudents(false);
  const metrics = computeLiveMetrics();
  const compactUsers: Record<string, any> = {};
  for (const [uid, u] of Object.entries(centralDb.users || {})) {
    compactUsers[uid] = stripOversizedDataUrls(u);
  }
  return {
    id: 'primary_v1',
    version: 2,
    totalUsers: metrics.totalUsers,
    totalSchools: metrics.totalSchools,
    botUsersCount: metrics.botUsersCount,
    usersMap: compactUsers,
    schoolsList: stripOversizedDataUrls(centralDb.schools || []),
    botStartersMap: centralDb.botStarters || {},
    reportsList: stripOversizedDataUrls((centralDb.reports || []).slice(0, 1000)),
    mediaList: stripOversizedDataUrls((centralDb.mediaSubmissions || []).slice(0, 1000)),
    transactionsList: (centralDb.transactions || []).slice(0, 2000),
    extraCollections: stripOversizedDataUrls({
      ambassadors: centralDb.ambassadors || [],
      ecoTasks: centralDb.ecoTasks || [],
      shopOrders: centralDb.shopOrders || [],
      roleRequests: centralDb.roleRequests || [],
      registrationApplications: centralDb.registrationApplications || [],
      referrals: centralDb.referrals || [],
      certificates: centralDb.certificates || [],
      schoolDuels: centralDb.schoolDuels || [],
      qrEcoScans: centralDb.qrEcoScans || [],
      dailyQuizClaims: centralDb.dailyQuizClaims || {},
      dailyStreakClaims: centralDb.dailyStreakClaims || {},
      monthlyWheelSpins: centralDb.monthlyWheelSpins || {},
      missionSubmissions: centralDb.missionSubmissions || [],
      missionCompletions: centralDb.missionCompletions || {},
      dailyMissions: centralDb.dailyMissions || [],
      dailyMissionSubmissions: centralDb.dailyMissionSubmissions || [],
      dailyMissionCompletions: centralDb.dailyMissionCompletions || {},
      uidAliases: centralDb.uidAliases || {},
      weeklyChallenge: centralDb.weeklyChallenge || createDefaultWeeklyChallenge(),
      ratingConfigs: centralDb.ratingConfigs || { schoolRatings: {}, districtStudentRatings: {} },
      studentMonthlyAwards: centralDb.studentMonthlyAwards || [],
      monthlyAwards: centralDb.monthlyAwards || [],
      schoolCaptainAwards: centralDb.schoolCaptainAwards || [],
      adRewardClaims: centralDb.adRewardClaims || [],
      userAdStates: centralDb.userAdStates || {},
    }),
  };
}

export function mergeDatabaseSnapshotNonDestructive(rawSnapshot: any): {
  restoredUsers: number;
  restoredSchools: number;
  restoredStarters: number;
  changed: boolean;
} {
  if (!rawSnapshot || typeof rawSnapshot !== 'object') {
    return { restoredUsers: 0, restoredSchools: 0, restoredStarters: 0, changed: false };
  }

  // Support both compact UltraSnapshot format (usersMap/schoolsList/botStartersMap) and raw UnifiedDatabase JSON (users/schools/botStarters)
  const snapshot = {
    botStartersMap: rawSnapshot.botStartersMap || rawSnapshot.botStarters,
    schoolsList: rawSnapshot.schoolsList || rawSnapshot.schools,
    usersMap: rawSnapshot.usersMap || rawSnapshot.users,
    reportsList: rawSnapshot.reportsList || rawSnapshot.reports,
    mediaList: rawSnapshot.mediaList || rawSnapshot.mediaSubmissions,
    transactionsList: rawSnapshot.transactionsList || rawSnapshot.transactions,
    extraCollections: rawSnapshot.extraCollections || {
      ambassadors: rawSnapshot.ambassadors,
      ecoTasks: rawSnapshot.ecoTasks,
      shopOrders: rawSnapshot.shopOrders,
      roleRequests: rawSnapshot.roleRequests,
      registrationApplications: rawSnapshot.registrationApplications,
      referrals: rawSnapshot.referrals,
      certificates: rawSnapshot.certificates,
      schoolDuels: rawSnapshot.schoolDuels,
      qrEcoScans: rawSnapshot.qrEcoScans,
      missionSubmissions: rawSnapshot.missionSubmissions,
      dailyMissions: rawSnapshot.dailyMissions,
      dailyMissionSubmissions: rawSnapshot.dailyMissionSubmissions,
      dailyMissionCompletions: rawSnapshot.dailyMissionCompletions,
      monthlyAwards: rawSnapshot.monthlyAwards,
      schoolCaptainAwards: rawSnapshot.schoolCaptainAwards,
      studentMonthlyAwards: rawSnapshot.studentMonthlyAwards,
      adRewardClaims: rawSnapshot.adRewardClaims,
      userAdStates: rawSnapshot.userAdStates,
      uidAliases: rawSnapshot.uidAliases,
      dailyQuizClaims: rawSnapshot.dailyQuizClaims,
      dailyStreakClaims: rawSnapshot.dailyStreakClaims,
      monthlyWheelSpins: rawSnapshot.monthlyWheelSpins,
      missionCompletions: rawSnapshot.missionCompletions,
    },
  };

  let changed = false;
  let restoredUsers = 0;
  let restoredSchools = 0;
  let restoredStarters = 0;

  if (snapshot.botStartersMap && typeof snapshot.botStartersMap === 'object') {
    if (!centralDb.botStarters) centralDb.botStarters = {};
    for (const [k, starter] of Object.entries(snapshot.botStartersMap) as [string, any][]) {
      if (!k || !starter) continue;
      if (!centralDb.botStarters[k]) {
        centralDb.botStarters[k] = starter;
        restoredStarters += 1;
        changed = true;
      }
    }
  }

  if (Array.isArray(snapshot.schoolsList)) {
    for (const remoteSchool of snapshot.schoolsList) {
      if (!remoteSchool || typeof remoteSchool !== 'object') continue;
      const beforeLen = centralDb.schools.length;
      const linked = findOrCreateSchoolInternal(
        {
          schoolId: remoteSchool.id,
          schoolName: remoteSchool.name,
          schoolNumber: remoteSchool.number,
          region: remoteSchool.region || 'Toshkent shahri',
          district: remoteSchool.district || 'Markaziy tumani',
          ambassadorName: remoteSchool.ambassadorName,
          adminEmail: remoteSchool.adminEmail,
        },
        false
      );
      if (linked) {
        if (centralDb.schools.length > beforeLen) {
          restoredSchools += 1;
          changed = true;
        }
        linked.totalCoins = Math.max(Number(linked.totalCoins || 0), Number(remoteSchool.totalCoins || 0));
        linked.treesPlanted = Math.max(Number(linked.treesPlanted || 0), Number(remoteSchool.treesPlanted || 0));
        linked.cleanupsCompleted = Math.max(Number(linked.cleanupsCompleted || 0), Number(remoteSchool.cleanupsCompleted || 0));
      }
    }
  }

  if (snapshot.usersMap && typeof snapshot.usersMap === 'object') {
    for (const [uid, remoteUser] of Object.entries(snapshot.usersMap) as [string, any][]) {
      if (!remoteUser || typeof remoteUser !== 'object') continue;
      const existing =
        centralDb.users[uid] ||
        findUserByAnyIdentifier({
          uid: remoteUser.uid || uid,
          telegramId: remoteUser.telegramId || remoteUser.chatId,
          phoneNumber: remoteUser.phoneNumber,
          email: isSyntheticEmail(remoteUser.email) ? undefined : remoteUser.email,
        });

      if (!existing) {
        const cleanUser = syncUserStatsConsistency({ ...remoteUser, uid: remoteUser.uid || uid });
        centralDb.users[cleanUser.uid] = cleanUser;
        restoredUsers += 1;
        changed = true;
      } else {
        const mergedCoins = Math.max(Number(existing.ecoCoins || 0), Number(remoteUser.ecoCoins || 0));
        const mergedEarned = Math.max(
          Number(existing.totalCoinsEarned || 0),
          Number(remoteUser.totalCoinsEarned || 0)
        );
        const mergedXp = Math.max(Number(existing.ecoXP || 0), Number(remoteUser.ecoXP || 0));
        const shouldPreferRemoteSchool =
          (!existing.schoolName || existing.schoolName === 'Maktab kiritilmagan') &&
          remoteUser.schoolName &&
          remoteUser.schoolName !== 'Maktab kiritilmagan';

        if (
          mergedCoins > Number(existing.ecoCoins || 0) ||
          mergedEarned > Number(existing.totalCoinsEarned || 0) ||
          (!existing.isOnboarded && remoteUser.isOnboarded) ||
          shouldPreferRemoteSchool
        ) {
          centralDb.users[existing.uid] = syncUserStatsConsistency({
            ...remoteUser,
            ...existing,
            ecoCoins: mergedCoins,
            totalCoinsEarned: mergedEarned,
            ecoXP: mergedXp,
            reportsCount: Math.max(Number(existing.reportsCount || 0), Number(remoteUser.reportsCount || 0)),
            cleanupsCount: Math.max(Number(existing.cleanupsCount || 0), Number(remoteUser.cleanupsCount || 0)),
            treesPlanted: Math.max(Number(existing.treesPlanted || 0), Number(remoteUser.treesPlanted || 0)),
            streakDays: Math.max(Number(existing.streakDays || 0), Number(remoteUser.streakDays || 0)),
            bestStreakDays: Math.max(Number(existing.bestStreakDays || 0), Number(remoteUser.bestStreakDays || 0)),
            isOnboarded: Boolean(existing.isOnboarded || remoteUser.isOnboarded),
            welcomeBonusClaimed: Boolean(existing.welcomeBonusClaimed || remoteUser.welcomeBonusClaimed),
            ...(shouldPreferRemoteSchool
              ? {
                  schoolId: remoteUser.schoolId,
                  schoolName: remoteUser.schoolName,
                  schoolNumber: remoteUser.schoolNumber,
                  region: remoteUser.region || existing.region,
                  district: remoteUser.district || existing.district,
                }
              : {}),
          });
          changed = true;
        }
      }
    }
  }

  const mergeArrayById = (targetKey: keyof UnifiedDatabase, incomingArr: any[]) => {
    if (!Array.isArray(incomingArr) || incomingArr.length === 0) return;
    const targetArr = Array.isArray(centralDb[targetKey]) ? (centralDb[targetKey] as any[]) : [];
    const seen = new Set(targetArr.map((item) => String(item?.id || '')));
    for (const item of incomingArr) {
      const id = String(item?.id || '');
      if (id && !seen.has(id)) {
        seen.add(id);
        targetArr.push(item);
        changed = true;
      }
    }
    (centralDb as any)[targetKey] = targetArr;
  };

  if (Array.isArray(snapshot.reportsList)) mergeArrayById('reports', snapshot.reportsList);
  if (Array.isArray(snapshot.mediaList)) mergeArrayById('mediaSubmissions', snapshot.mediaList);
  if (Array.isArray(snapshot.transactionsList)) mergeArrayById('transactions', snapshot.transactionsList);

  const extra = snapshot.extraCollections;
  if (extra && typeof extra === 'object') {
    if (Array.isArray(extra.ambassadors)) mergeArrayById('ambassadors', extra.ambassadors);
    if (Array.isArray(extra.ecoTasks)) mergeArrayById('ecoTasks', extra.ecoTasks);
    if (Array.isArray(extra.shopOrders)) mergeArrayById('shopOrders', extra.shopOrders);
    if (Array.isArray(extra.roleRequests)) mergeArrayById('roleRequests', extra.roleRequests);
    if (Array.isArray(extra.registrationApplications)) {
      mergeArrayById('registrationApplications', extra.registrationApplications);
    }
    if (Array.isArray(extra.referrals)) mergeArrayById('referrals', extra.referrals);
    if (Array.isArray(extra.certificates)) mergeArrayById('certificates', extra.certificates);
    if (Array.isArray(extra.schoolDuels)) mergeArrayById('schoolDuels', extra.schoolDuels);
    if (Array.isArray(extra.qrEcoScans)) mergeArrayById('qrEcoScans', extra.qrEcoScans);
    if (Array.isArray(extra.missionSubmissions)) mergeArrayById('missionSubmissions', extra.missionSubmissions);
    if (Array.isArray(extra.dailyMissions)) mergeArrayById('dailyMissions', extra.dailyMissions);
    if (Array.isArray(extra.dailyMissionSubmissions)) {
      mergeArrayById('dailyMissionSubmissions', extra.dailyMissionSubmissions);
    }
    if (Array.isArray(extra.monthlyAwards)) mergeArrayById('monthlyAwards', extra.monthlyAwards);
    if (Array.isArray(extra.schoolCaptainAwards)) mergeArrayById('schoolCaptainAwards', extra.schoolCaptainAwards);
    if (Array.isArray(extra.studentMonthlyAwards)) mergeArrayById('studentMonthlyAwards', extra.studentMonthlyAwards);
    if (Array.isArray(extra.adRewardClaims)) mergeArrayById('adRewardClaims', extra.adRewardClaims);
    if (extra.userAdStates && typeof extra.userAdStates === 'object') {
      if (!centralDb.userAdStates) centralDb.userAdStates = {};
      for (const [uid, st] of Object.entries(extra.userAdStates) as [string, any][]) {
        if (!uid || !st || typeof st !== 'object') continue;
        const existing = centralDb.userAdStates[uid];
        if (!existing) {
          centralDb.userAdStates[uid] = st;
          changed = true;
        } else {
          const existingTs = Date.parse(String(existing.updatedAt || existing.lastShownAt || '')) || 0;
          const incomingTs = Date.parse(String(st.updatedAt || st.lastShownAt || '')) || 0;
          if (incomingTs > existingTs) {
            centralDb.userAdStates[uid] = {
              ...existing,
              ...st,
              subscriptions: { ...(existing.subscriptions || {}), ...(st.subscriptions || {}) },
              perAdStats: { ...(existing.perAdStats || {}), ...(st.perAdStats || {}) },
            };
            changed = true;
          }
        }
      }
    }

    if (extra.uidAliases && typeof extra.uidAliases === 'object') {
      centralDb.uidAliases = { ...extra.uidAliases, ...(centralDb.uidAliases || {}) };
    }
    if (extra.dailyQuizClaims && typeof extra.dailyQuizClaims === 'object') {
      centralDb.dailyQuizClaims = { ...extra.dailyQuizClaims, ...(centralDb.dailyQuizClaims || {}) };
    }
    if (extra.dailyStreakClaims && typeof extra.dailyStreakClaims === 'object') {
      centralDb.dailyStreakClaims = { ...extra.dailyStreakClaims, ...(centralDb.dailyStreakClaims || {}) };
    }
    if (extra.monthlyWheelSpins && typeof extra.monthlyWheelSpins === 'object') {
      if (!centralDb.monthlyWheelSpins) centralDb.monthlyWheelSpins = {};
      for (const [uid, spins] of Object.entries(extra.monthlyWheelSpins) as [string, any][]) {
        if (uid && spins && typeof spins === 'object') {
          centralDb.monthlyWheelSpins[uid] = { ...spins, ...(centralDb.monthlyWheelSpins[uid] || {}) };
        }
      }
    }
    if (extra.missionCompletions && typeof extra.missionCompletions === 'object') {
      for (const [uid, arr] of Object.entries(extra.missionCompletions) as [string, any][]) {
        if (!Array.isArray(arr)) continue;
        centralDb.missionCompletions[uid] = Array.from(
          new Set([...(centralDb.missionCompletions[uid] || []), ...arr])
        );
      }
    }
    if (extra.dailyMissionCompletions && typeof extra.dailyMissionCompletions === 'object') {
      for (const [uid, arr] of Object.entries(extra.dailyMissionCompletions) as [string, any][]) {
        if (!Array.isArray(arr)) continue;
        centralDb.dailyMissionCompletions[uid] = Array.from(
          new Set([...(centralDb.dailyMissionCompletions[uid] || []), ...arr])
        );
      }
    }
  }

  if (reconcileSchoolsAndStudents(false)) {
    changed = true;
  }

  if (changed) {
    recalculateSchoolRanks();
    saveCentralDb();
  }

  return { restoredUsers, restoredSchools, restoredStarters, changed };
}

// Reconcile canonical schools and exact student counts right on boot
const reconciledOnBoot = reconcileSchoolsAndStudents(false);
if (!fs.existsSync(UNIFIED_DB_PATH) || loadedDbResult.needsSave || reconciledOnBoot) {
  recalculateSchoolRanks();
  saveCentralDb();
}

export function phoneMatchKey(phone?: string | null): string {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  if (digits.length >= 9) {
    return digits.slice(-9);
  }
  return digits;
}

export function isSyntheticEmail(email?: string | null): boolean {
  const clean = String(email || '').trim().toLowerCase();
  return !clean || clean.endsWith('@telegram.ecohero.uz') || clean.endsWith('@ecohero.uz');
}

export function resolveCanonicalUid(uid?: string | null): string {
  let current = String(uid || '').trim();
  if (!current) return '';
  const seen = new Set<string>();
  const aliases = centralDb.uidAliases || {};
  while (aliases[current] && !seen.has(current)) {
    seen.add(current);
    current = String(aliases[current]).trim();
  }
  return current;
}

export function syncUserStatsConsistency(u: any): any {
  if (!u || typeof u !== 'object') return u;
  const totalEarned = Math.max(Number(u.totalCoinsEarned || 0), Number(u.activityStats?.totalCoinsEarned || 0), Number(u.ecoCoins || 0));
  const reportsCount = Math.max(Number(u.reportsCount || 0), Number(u.activityStats?.reportsCount || 0));
  const cleanupsCount = Math.max(Number(u.cleanupsCount || 0), Number(u.activityStats?.cleanupsCount || 0));
  const treesPlanted = Math.max(Number(u.treesPlanted || 0), Number(u.activityStats?.treesPlanted || 0));
  const streakDays = Math.max(0, Number(u.streakDays ?? u.activityStats?.streakDays ?? 0));
  const bestStreakDays = Math.max(streakDays, Number(u.bestStreakDays || 0));
  const previousStreakDays = Math.max(0, Number(u.previousStreakDays || 0));
  const totalStreakClaims = Math.max(0, Number(u.totalStreakClaims || 0));
  const computedXp = Math.max(Number(u.ecoXP || 0), totalEarned * 4);
  const computedLevel = calculateLevelFromXp(computedXp);

  u.totalCoinsEarned = totalEarned;
  u.reportsCount = reportsCount;
  u.cleanupsCount = cleanupsCount;
  u.treesPlanted = treesPlanted;
  u.streakDays = streakDays;
  u.bestStreakDays = bestStreakDays;
  u.previousStreakDays = previousStreakDays;
  u.totalStreakClaims = totalStreakClaims;
  u.ecoXP = computedXp;
  u.level = computedLevel;
  u.activityStats = {
    ...(u.activityStats || {}),
    reportsCount,
    cleanupsCount,
    treesPlanted,
    streakDays,
    totalCoinsEarned: totalEarned,
  };
  return u;
}

export const ALL_USER_ROLES = [
  'student',
  'ambassador',
  'school_admin',
  'district_coordinator',
  'regional_coordinator',
  'moderator',
  'super_admin',
  'sponsor',
] as const;

export const DEFAULT_ROLE_PERMISSIONS = [
  {
    role: 'super_admin',
    labelUz: 'Super Admin',
    descriptionUz: 'Platforma bo‘yicha to‘liq boshqaruv, rollar, moliya va tizim xavfsizligi',
    permissions: ['all', 'manage_roles', 'manage_rewards', 'manage_shop', 'manage_ads', 'manage_missions', 'moderate_all', 'audit_logs'],
  },
  {
    role: 'regional_coordinator',
    labelUz: 'Viloyat Admin',
    descriptionUz: 'Viloyat tumanlari, maktablari va ekologik ko‘rsatkichlarini boshqarish',
    permissions: ['view_region', 'manage_districts', 'review_district_apps', 'publish_regional_announcements'],
  },
  {
    role: 'district_coordinator',
    labelUz: 'Tuman Ekolog',
    descriptionUz: 'Tuman maktablari, ekologik missiyalar va muammolarni tekshirish',
    permissions: ['view_district', 'review_missions', 'review_school_apps', 'award_district_top3'],
  },
  {
    role: 'school_admin',
    labelUz: 'Maktab Rahbari',
    descriptionUz: 'Maktab o‘quvchilari, Eko-Elchilar va kundalik topshiriqlarni boshqarish',
    permissions: ['view_school', 'assign_tasks', 'verify_vouchers', 'review_ambassador_apps'],
  },
  {
    role: 'ambassador',
    labelUz: 'Eco Elchi',
    descriptionUz: 'Maktab eko-patruli, topshiriqlarni hal etish va media hisobotlar',
    permissions: ['resolve_assigned_reports', 'submit_media', 'team_chat'],
  },
  {
    role: 'moderator',
    labelUz: 'Moderator',
    descriptionUz: 'Umumiy ekologik muammolar va media dalillarni tekshirish',
    permissions: ['moderate_reports', 'moderate_media', 'verify_vouchers'],
  },
  {
    role: 'sponsor',
    labelUz: 'Homiy',
    descriptionUz: 'Ekologik sovg‘alar, loyihalar va reklama kampaniyalarini boshqarish',
    permissions: ['manage_sponsorship', 'view_shop_orders', 'view_sponsor_ads'],
  },
  {
    role: 'student',
    labelUz: 'O‘quvchi',
    descriptionUz: 'Missiyalar, muammolar xabar berish, reyting va Eco Bozor',
    permissions: ['submit_reports', 'complete_missions', 'redeem_shop', 'referrals'],
  },
];

const BOOTSTRAPPED_ADMIN_EMAILS = new Set(['diyorbekormonov44@gmail.com']);
const BOOTSTRAPPED_ADMIN_TG_IDS = new Set(['8832599080']);

export function isPermanentSuperAdminRecord(u: any): boolean {
  if (!u || typeof u !== 'object') return false;
  if (u.role === 'super_admin') return true;
  if (Array.isArray(u.approvedRoles) && u.approvedRoles.includes('super_admin')) return true;
  const tgId = String(u.telegramId ?? u.chatId ?? u.telegramChatId ?? '').trim();
  if (tgId && BOOTSTRAPPED_ADMIN_TG_IDS.has(tgId)) return true;
  const email = String(u.email || '').trim().toLowerCase();
  if (email && BOOTSTRAPPED_ADMIN_EMAILS.has(email) && u.isVerified !== false) return true;
  return false;
}

export function sanitizeUsername(raw?: string | null): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 30);
  return cleaned;
}

export function isUsernameAvailable(username: string, excludeUid?: string): boolean {
  const clean = sanitizeUsername(username);
  if (!clean || clean.length < 3) return false;
  for (const u of Object.values(centralDb.users || {}) as any[]) {
    if (!u || (excludeUid && u.uid === excludeUid)) continue;
    const uName = sanitizeUsername(u.username);
    const tgName = sanitizeUsername(u.telegramUsername);
    if (uName === clean || (!u.username && tgName === clean)) {
      return false;
    }
  }
  return true;
}

export function syncUnifiedUserMetadata(u: any): any {
  if (!u || typeof u !== 'object' || !u.uid) return u;
  const isSuper = isPermanentSuperAdminRecord(u);
  const rawApproved = Array.isArray(u.approvedRoles) ? u.approvedRoles : [];
  const mergedRoles = isSuper
    ? [...ALL_USER_ROLES]
    : Array.from(
        new Set<string>([
          'student',
          ...rawApproved.filter((r: any) => ALL_USER_ROLES.includes(r)),
          ...(u.role && ALL_USER_ROLES.includes(u.role) ? [u.role] : []),
        ])
      );

  const preferredActive =
    u.activeRole && mergedRoles.includes(u.activeRole)
      ? u.activeRole
      : u.role && mergedRoles.includes(u.role)
      ? u.role
      : isSuper
      ? 'super_admin'
      : 'student';

  u.approvedRoles = mergedRoles;
  u.role = preferredActive;
  u.activeRole = preferredActive;
  if (isSuper) {
    u.isVerified = true;
    u.isOnboarded = true;
  }

  // Derive normalized username if explicitly provided
  if (u.username) {
    u.username = sanitizeUsername(u.username);
  }

  // Linked providers & linkedAccounts map
  const providers: ('google' | 'telegram' | 'phone' | 'password')[] = [];
  const linkedRecords: any[] = [];
  const nowIso = new Date().toISOString();

  if (u.email && !isSyntheticEmail(u.email)) {
    const isFbLinked = Array.isArray(u.linkedUids)
      ? u.linkedUids.some((id: string) => id && !String(id).startsWith('user_'))
      : !String(u.uid).startsWith('user_');
    if (isFbLinked || u.googleLinked) {
      providers.push('google');
      linkedRecords.push({
        id: `${u.uid}_google`,
        uid: u.uid,
        provider: 'google',
        identifier: String(u.email).toLowerCase(),
        displayName: u.fullName || String(u.email),
        verified: true,
        linkedAt: u.registrationDate || nowIso,
        lastUsedAt: u.lastUpdated || nowIso,
      });
    }
  }

  if (u.passwordHash) {
    providers.push('password');
    linkedRecords.push({
      id: `${u.uid}_password`,
      uid: u.uid,
      provider: 'password',
      identifier: !isSyntheticEmail(u.email) ? String(u.email).toLowerCase() : u.phoneNumber || u.uid,
      displayName: !isSyntheticEmail(u.email) ? String(u.email).toLowerCase() : 'Parolli kirish',
      verified: true,
      linkedAt: u.registrationDate || nowIso,
      lastUsedAt: u.lastUpdated || nowIso,
    });
  }

  if (phoneMatchKey(u.phoneNumber).length >= 9) {
    providers.push('phone');
    linkedRecords.push({
      id: `${u.uid}_phone`,
      uid: u.uid,
      provider: 'phone',
      identifier: String(u.phoneNumber).trim(),
      displayName: String(u.phoneNumber).trim(),
      verified: Boolean(u.phoneVerified || u.isOnboarded || u.telegramId),
      linkedAt: u.registrationDate || nowIso,
      lastUsedAt: u.lastUpdated || nowIso,
    });
  }

  if (u.telegramId || u.telegramChatId || u.chatId) {
    providers.push('telegram');
    const tgIdStr = String(u.telegramId ?? u.telegramChatId ?? u.chatId);
    linkedRecords.push({
      id: `${u.uid}_telegram`,
      uid: u.uid,
      provider: 'telegram',
      identifier: tgIdStr,
      displayName: u.telegramUsername
        ? u.telegramUsername.startsWith('@')
          ? u.telegramUsername
          : `@${u.telegramUsername}`
        : `Telegram #${tgIdStr}`,
      verified: true,
      linkedAt: u.registrationDate || nowIso,
      lastUsedAt: u.lastUpdated || nowIso,
    });
  }

  u.linkedProviders = Array.from(new Set(providers));

  if (!centralDb.userRoles) centralDb.userRoles = {};
  centralDb.userRoles[u.uid] = {
    uid: u.uid,
    roles: mergedRoles,
    activeRole: preferredActive,
    updatedAt: nowIso,
  };

  if (!centralDb.linkedAccounts) centralDb.linkedAccounts = {};
  centralDb.linkedAccounts[u.uid] = linkedRecords;

  return u;
}

export function detectClientDeviceInfo(
  req?: { headers?: Record<string, any>; ip?: string; socket?: any },
  explicitMeta?: { platform?: 'android' | 'telegram' | 'pwa' | 'web'; deviceName?: string; loginMethod?: string }
): {
  deviceName: string;
  platform: 'android' | 'telegram' | 'pwa' | 'web';
  loginMethod: 'google' | 'telegram' | 'phone' | 'password' | 'session';
  userAgent: string;
  ipMasked: string;
} {
  const ua = String(req?.headers?.['user-agent'] || '').trim();
  const uaLower = ua.toLowerCase();
  const headerPlatform = String(req?.headers?.['x-client-platform'] || '').trim().toLowerCase();
  const platform: 'android' | 'telegram' | 'pwa' | 'web' =
    explicitMeta?.platform ||
    (headerPlatform === 'telegram' || uaLower.includes('telegram')
      ? 'telegram'
      : headerPlatform === 'pwa'
      ? 'pwa'
      : headerPlatform === 'android' || uaLower.includes('android')
      ? 'android'
      : 'web');

  let deviceName = explicitMeta?.deviceName || '';
  if (!deviceName) {
    if (platform === 'telegram') {
      deviceName = uaLower.includes('android')
        ? 'Telegram Android Mini App'
        : uaLower.includes('iphone') || uaLower.includes('ios')
        ? 'Telegram iOS Mini App'
        : 'Telegram Mini App';
    } else if (uaLower.includes('android')) {
      deviceName = platform === 'pwa' ? 'Android PWA Ilova' : 'Android Qurilma';
    } else if (uaLower.includes('iphone') || uaLower.includes('ipad')) {
      deviceName = platform === 'pwa' ? 'iPhone / iPad PWA' : 'iOS Brauzer';
    } else if (uaLower.includes('windows')) {
      deviceName = 'Windows Kompyuter';
    } else if (uaLower.includes('macintosh') || uaLower.includes('mac os')) {
      deviceName = 'Mac Kompyuter';
    } else if (uaLower.includes('linux')) {
      deviceName = 'Linux Brauzer';
    } else {
      deviceName = 'Veb Brauzer';
    }
  }

  const rawIp = String(req?.headers?.['x-forwarded-for'] || req?.ip || req?.socket?.remoteAddress || '')
    .split(',')[0]
    .trim();
  const ipMasked = rawIp
    ? rawIp.includes('.')
      ? rawIp.split('.').slice(0, 2).join('.') + '.*.*'
      : rawIp.slice(0, 12) + '***'
    : 'Noma’lum IP';

  const methodRaw = String(explicitMeta?.loginMethod || 'session');
  const loginMethod = (
    ['google', 'telegram', 'phone', 'password', 'session'].includes(methodRaw) ? methodRaw : 'session'
  ) as 'google' | 'telegram' | 'phone' | 'password' | 'session';

  return {
    deviceName,
    platform,
    loginMethod,
    userAgent: ua.slice(0, 220),
    ipMasked,
  };
}

export function recordActiveSession(
  uid: string,
  req?: { headers?: Record<string, any>; ip?: string; socket?: any },
  explicitMeta?: {
    sessionId?: string;
    platform?: 'android' | 'telegram' | 'pwa' | 'web';
    deviceName?: string;
    loginMethod?: 'google' | 'telegram' | 'phone' | 'password' | 'session';
  }
) {
  const canonicalUid = resolveCanonicalUid(uid) || uid;
  if (!centralDb.activeSessions) centralDb.activeSessions = {};
  const list = Array.isArray(centralDb.activeSessions[canonicalUid])
    ? centralDb.activeSessions[canonicalUid]
    : [];
  const info = detectClientDeviceInfo(req, explicitMeta);
  const nowIso = new Date().toISOString();

  if (explicitMeta?.sessionId) {
    const existing = list.find((s: any) => s && s.id === explicitMeta.sessionId && !s.revoked);
    if (existing) {
      existing.lastActiveAt = nowIso;
      existing.deviceName = info.deviceName;
      existing.platform = info.platform;
      if (info.loginMethod !== 'session') existing.loginMethod = info.loginMethod;
      centralDb.activeSessions[canonicalUid] = list;
      return existing;
    }
  }

  const sessionId = explicitMeta?.sessionId || `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const record = {
    id: sessionId,
    uid: canonicalUid,
    deviceName: info.deviceName,
    platform: info.platform,
    loginMethod: info.loginMethod,
    userAgent: info.userAgent,
    ipMasked: info.ipMasked,
    createdAt: nowIso,
    lastActiveAt: nowIso,
    revoked: false,
  };

  // Deduplicate identical active device+platform+method entries older than current if list > 12
  const updated = [record, ...list.filter((s: any) => s && s.id !== sessionId)].slice(0, 20);
  centralDb.activeSessions[canonicalUid] = updated;
  return record;
}

export function revokeUserSession(
  uid: string,
  target: string,
  keepSessionId?: string
): { revokedCount: number } {
  const canonicalUid = resolveCanonicalUid(uid) || uid;
  if (!centralDb.activeSessions) centralDb.activeSessions = {};
  const list = Array.isArray(centralDb.activeSessions[canonicalUid])
    ? centralDb.activeSessions[canonicalUid]
    : [];
  let revokedCount = 0;

  for (const sess of list) {
    if (!sess || sess.revoked) continue;
    if (target === 'others') {
      if (!keepSessionId || sess.id !== keepSessionId) {
        sess.revoked = true;
        revokedCount += 1;
      }
    } else if (sess.id === target) {
      sess.revoked = true;
      revokedCount += 1;
    }
  }
  centralDb.activeSessions[canonicalUid] = list;
  saveCentralDb();
  return { revokedCount };
}

export function findUserByAnyIdentifier(identifier: {
  uid?: string;
  telegramId?: string | number;
  chatId?: string | number;
  email?: string;
  phoneNumber?: string;
  username?: string;
}) {
  const usersList = Object.values(centralDb.users);
  if (identifier.uid) {
    const rawUid = String(identifier.uid).trim();
    const canonical = resolveCanonicalUid(rawUid);
    if (canonical && centralDb.users[canonical]) {
      return centralDb.users[canonical];
    }
    if (centralDb.users[rawUid]) {
      return centralDb.users[rawUid];
    }
    const byLinked = usersList.find(
      (u: any) =>
        Array.isArray(u?.linkedUids) &&
        (u.linkedUids.includes(rawUid) || (canonical && u.linkedUids.includes(canonical)))
    );
    if (byLinked) return byLinked;
  }
  const tgId = identifier.telegramId ?? identifier.chatId;
  if (tgId !== undefined && tgId !== null && tgId !== '') {
    const tgStr = String(tgId).trim();
    const tgUidCanonical = resolveCanonicalUid(`user_tg_${tgStr}`);
    if (tgUidCanonical && centralDb.users[tgUidCanonical]) {
      return centralDb.users[tgUidCanonical];
    }
    const byTg = usersList.find(
      (u: any) =>
        String(u.telegramId || '') === tgStr ||
        String(u.telegramChatId || '') === tgStr ||
        String(u.chatId || '') === tgStr ||
        u.uid === `user_tg_${tgStr}` ||
        (Array.isArray(u.linkedUids) && u.linkedUids.includes(`user_tg_${tgStr}`))
    );
    if (byTg) return byTg;
  }
  if (identifier.email) {
    const emailLower = String(identifier.email).trim().toLowerCase();
    if (emailLower) {
      const byEmail = usersList.find((u: any) => String(u.email || '').trim().toLowerCase() === emailLower);
      if (byEmail) return byEmail;
    }
  }
  if (identifier.phoneNumber) {
    const key = phoneMatchKey(identifier.phoneNumber);
    if (key.length >= 9) {
      const byPhone = usersList.find((u: any) => phoneMatchKey(u.phoneNumber) === key);
      if (byPhone) return byPhone;
    }
  }
  if (identifier.username) {
    const uname = sanitizeUsername(identifier.username);
    if (uname.length >= 3) {
      const byUname = usersList.find(
        (u: any) =>
          sanitizeUsername(u.username) === uname || sanitizeUsername(u.telegramUsername) === uname
      );
      if (byUname) return byUname;
    }
  }
  return null;
}

export function upsertUser(profile: any) {
  const rawUid = String(
    profile.uid || profile.userId || (profile.chatId ? `user_tg_${profile.chatId}` : `user_${Date.now()}`)
  );
  const canonicalRaw = resolveCanonicalUid(rawUid);
  const existing =
    centralDb.users[canonicalRaw] ||
    centralDb.users[rawUid] ||
    findUserByAnyIdentifier({
      uid: rawUid,
      telegramId: profile.telegramId || profile.chatId || profile.telegramChatId,
      phoneNumber: profile.phoneNumber,
      email: isSyntheticEmail(profile.email) ? undefined : profile.email,
    });

  const targetUid = existing?.uid || canonicalRaw || rawUid;
  const linkedSet = new Set<string>([
    targetUid,
    ...(Array.isArray(existing?.linkedUids) ? existing.linkedUids : []),
    ...(Array.isArray(profile.linkedUids) ? profile.linkedUids : []),
  ]);
  if (rawUid && rawUid !== targetUid) {
    linkedSet.add(rawUid);
    if (!centralDb.uidAliases) centralDb.uidAliases = {};
    centralDb.uidAliases[rawUid] = targetUid;
  }

  const merged = syncUnifiedUserMetadata(
    syncUserStatsConsistency({
      ...(existing || {}),
      ...profile,
      uid: targetUid,
      userId: targetUid,
      linkedUids: Array.from(linkedSet),
      lastUpdated: new Date().toISOString(),
    })
  );

  centralDb.users[merged.uid] = merged;
  saveCentralDb();
  return merged;
}

const ROLE_PRIVILEGE_RANK: Record<string, number> = {
  student: 1,
  ambassador: 2,
  sponsor: 3,
  school_admin: 4,
  district_coordinator: 5,
  regional_coordinator: 6,
  moderator: 7,
  super_admin: 8,
};

export function mergeUserAccounts(
  primaryUidInput: string,
  secondaryUidInput: string
): any | null {
  const primaryUid = resolveCanonicalUid(primaryUidInput) || String(primaryUidInput || '').trim();
  const secondaryUid = resolveCanonicalUid(secondaryUidInput) || String(secondaryUidInput || '').trim();
  if (!primaryUid || !secondaryUid) return centralDb.users[primaryUid || secondaryUid] || null;
  if (primaryUid === secondaryUid) return centralDb.users[primaryUid] || null;

  const primary = centralDb.users[primaryUid];
  const secondary = centralDb.users[secondaryUid];
  if (!primary && !secondary) return null;
  if (!primary && secondary) {
    return secondary;
  }
  if (primary && !secondary) {
    if (!centralDb.uidAliases) centralDb.uidAliases = {};
    centralDb.uidAliases[secondaryUid] = primaryUid;
    saveCentralDb();
    return primary;
  }

  // Merge balances smartly without duplicating two brand-new welcome bonuses
  const welcomeBonus = Number(centralDb.rewardSettings?.welcomeBonus ?? 100);
  const bothClaimedWelcome = Boolean(primary.welcomeBonusClaimed && secondary.welcomeBonusClaimed);
  const secNonBonusTxCount = (centralDb.transactions || []).filter(
    (t: any) =>
      t?.userId === secondaryUid &&
      !String(t?.reason || '').toLowerCase().includes("ro'yxatdan o'tish")
  ).length;
  const duplicateWelcomeOffset =
    bothClaimedWelcome && secNonBonusTxCount === 0 && Number(secondary.ecoCoins || 0) <= welcomeBonus
      ? Number(secondary.ecoCoins || 0)
      : bothClaimedWelcome
      ? Math.min(welcomeBonus, Number(secondary.ecoCoins || 0))
      : 0;

  const addedEcoCoins = Math.max(0, Number(secondary.ecoCoins || 0) - duplicateWelcomeOffset);
  const addedTotalEarned = Math.max(
    0,
    Number(secondary.totalCoinsEarned || secondary.ecoCoins || 0) - duplicateWelcomeOffset
  );

  const mergedApprovedRoles = Array.from(
    new Set([
      ...(Array.isArray(primary.approvedRoles) ? primary.approvedRoles : [primary.role || 'student']),
      ...(Array.isArray(secondary.approvedRoles) ? secondary.approvedRoles : [secondary.role || 'student']),
    ])
  ).filter(Boolean);

  const primaryRoleRank = ROLE_PRIVILEGE_RANK[String(primary.role || 'student')] || 1;
  const secondaryRoleRank = ROLE_PRIVILEGE_RANK[String(secondary.role || 'student')] || 1;
  const preservedActiveRole =
    primary.activeRole && mergedApprovedRoles.includes(primary.activeRole)
      ? primary.activeRole
      : primary.role && primary.role !== 'student' && mergedApprovedRoles.includes(primary.role)
      ? primary.role
      : secondaryRoleRank > primaryRoleRank
      ? secondary.role
      : primary.role || 'student';

  const latestStreakDate =
    String(secondary.lastStreakClaimDate || '') > String(primary.lastStreakClaimDate || '')
      ? secondary.lastStreakClaimDate
      : primary.lastStreakClaimDate;

  const preferredName =
    primary.fullName && !['Eko-Qahramon', "O'quvchi", ''].includes(String(primary.fullName).trim())
      ? primary.fullName
      : secondary.fullName || primary.fullName;

  const preferredEmail = !isSyntheticEmail(primary.email)
    ? primary.email
    : !isSyntheticEmail(secondary.email)
    ? secondary.email
    : primary.email || secondary.email || '';

  const preferredSchoolValid = (u: any) =>
    Boolean(u?.schoolName && u.schoolName !== 'Maktab kiritilmagan' && u.schoolId !== 'school_new');

  const schoolOwner = preferredSchoolValid(primary) ? primary : preferredSchoolValid(secondary) ? secondary : primary;

  const linkedSet = new Set<string>([
    primaryUid,
    secondaryUid,
    ...(Array.isArray(primary.linkedUids) ? primary.linkedUids : []),
    ...(Array.isArray(secondary.linkedUids) ? secondary.linkedUids : []),
  ]);

  const merged = syncUnifiedUserMetadata(
    syncUserStatsConsistency({
      ...secondary,
      ...primary,
      uid: primaryUid,
      userId: primaryUid,
      fullName: preferredName,
      username: primary.username || secondary.username || '',
      email: preferredEmail,
      passwordHash: primary.passwordHash || secondary.passwordHash,
      phoneNumber: primary.phoneNumber || secondary.phoneNumber || '',
      telegramId: primary.telegramId || secondary.telegramId,
      telegramChatId: primary.telegramChatId || secondary.telegramChatId || primary.chatId || secondary.chatId,
      chatId: primary.chatId || secondary.chatId || primary.telegramChatId || secondary.telegramChatId,
      telegramUsername: primary.telegramUsername || secondary.telegramUsername || '',
      telegramAuth: Boolean(primary.telegramAuth || secondary.telegramAuth || primary.telegramId || secondary.telegramId),
      googleLinked: Boolean(primary.googleLinked || secondary.googleLinked),
      phoneVerified: Boolean(primary.phoneVerified || secondary.phoneVerified),
      schoolId: schoolOwner.schoolId,
      schoolName: schoolOwner.schoolName,
      schoolNumber: schoolOwner.schoolNumber,
      region: schoolOwner.region || primary.region || secondary.region,
      district: schoolOwner.district || primary.district || secondary.district,
      grade: primary.grade || secondary.grade || '',
      role: preservedActiveRole,
      activeRole: preservedActiveRole,
      approvedRoles: mergedApprovedRoles,
      isVerified: Boolean(primary.isVerified || secondary.isVerified),
      isOnboarded: Boolean(primary.isOnboarded || secondary.isOnboarded),
      welcomeBonusClaimed: Boolean(primary.welcomeBonusClaimed || secondary.welcomeBonusClaimed),
      privacyConsentAccepted: Boolean(primary.privacyConsentAccepted || secondary.privacyConsentAccepted),
      ecoCoins: Number(primary.ecoCoins || 0) + addedEcoCoins,
      totalCoinsEarned: Number(primary.totalCoinsEarned || 0) + addedTotalEarned,
      ecoXP: Math.max(
        Number(primary.ecoXP || 0) + Number(secondary.ecoXP || 0),
        (Number(primary.totalCoinsEarned || 0) + addedTotalEarned) * 4
      ),
      reportsCount: Number(primary.reportsCount || 0) + Number(secondary.reportsCount || 0),
      cleanupsCount: Number(primary.cleanupsCount || 0) + Number(secondary.cleanupsCount || 0),
      treesPlanted: Number(primary.treesPlanted || 0) + Number(secondary.treesPlanted || 0),
      referralCount: Number(primary.referralCount || 0) + Number(secondary.referralCount || 0),
      referralEarnings: Number(primary.referralEarnings || 0) + Number(secondary.referralEarnings || 0),
      streakDays: Math.max(Number(primary.streakDays || 0), Number(secondary.streakDays || 0)),
      bestStreakDays: Math.max(Number(primary.bestStreakDays || 0), Number(secondary.bestStreakDays || 0)),
      previousStreakDays: Math.max(Number(primary.previousStreakDays || 0), Number(secondary.previousStreakDays || 0)),
      totalStreakClaims: Number(primary.totalStreakClaims || 0) + Number(secondary.totalStreakClaims || 0),
      monthlyWheelSpins: {
        ...(secondary.monthlyWheelSpins || {}),
        ...(primary.monthlyWheelSpins || {}),
      },
      ...(latestStreakDate ? { lastStreakClaimDate: latestStreakDate } : {}),
      linkedUids: Array.from(linkedSet),
      lastUpdated: new Date().toISOString(),
    })
  );

  // Re-point all child records from secondaryUid -> primaryUid
  for (const r of centralDb.reports || []) {
    if (r.reporterUid === secondaryUid) r.reporterUid = primaryUid;
    if (r.authorUid === secondaryUid) r.authorUid = primaryUid;
    if (r.assignedAmbassadorUid === secondaryUid) r.assignedAmbassadorUid = primaryUid;
    if (Array.isArray(r.upvotedBy)) {
      r.upvotedBy = Array.from(new Set(r.upvotedBy.map((u: string) => (u === secondaryUid ? primaryUid : u))));
    }
  }
  for (const m of centralDb.mediaSubmissions || []) {
    if (m.userId === secondaryUid) m.userId = primaryUid;
  }
  for (const t of centralDb.ecoTasks || []) {
    if (t.assigneeUid === secondaryUid) t.assigneeUid = primaryUid;
    if (t.assignedByUid === secondaryUid) t.assignedByUid = primaryUid;
  }
  for (const o of centralDb.shopOrders || []) {
    if (o.userId === secondaryUid) o.userId = primaryUid;
  }
  for (const tx of centralDb.transactions || []) {
    if (tx.userId === secondaryUid) tx.userId = primaryUid;
  }
  for (const n of centralDb.notifications || []) {
    if (n.userId === secondaryUid) n.userId = primaryUid;
  }
  for (const rr of centralDb.roleRequests || []) {
    if (rr.userId === secondaryUid) rr.userId = primaryUid;
  }
  for (const app of centralDb.registrationApplications || []) {
    if (app.userId === secondaryUid) app.userId = primaryUid;
  }
  for (const amb of centralDb.ambassadors || []) {
    if (amb.uid === secondaryUid) amb.uid = primaryUid;
  }
  for (const ms of centralDb.missionSubmissions || []) {
    if (ms.userId === secondaryUid) ms.userId = primaryUid;
  }
  if (centralDb.missionCompletions && centralDb.missionCompletions[secondaryUid]) {
    const combined = Array.from(
      new Set([
        ...(centralDb.missionCompletions[primaryUid] || []),
        ...centralDb.missionCompletions[secondaryUid],
      ])
    );
    centralDb.missionCompletions[primaryUid] = combined;
    delete centralDb.missionCompletions[secondaryUid];
  }
  if (centralDb.dailyQuizClaims && centralDb.dailyQuizClaims[secondaryUid]) {
    if (
      !centralDb.dailyQuizClaims[primaryUid] ||
      centralDb.dailyQuizClaims[secondaryUid] > centralDb.dailyQuizClaims[primaryUid]
    ) {
      centralDb.dailyQuizClaims[primaryUid] = centralDb.dailyQuizClaims[secondaryUid];
    }
    delete centralDb.dailyQuizClaims[secondaryUid];
  }
  if (centralDb.dailyStreakClaims && centralDb.dailyStreakClaims[secondaryUid]) {
    if (
      !centralDb.dailyStreakClaims[primaryUid] ||
      centralDb.dailyStreakClaims[secondaryUid] > centralDb.dailyStreakClaims[primaryUid]
    ) {
      centralDb.dailyStreakClaims[primaryUid] = centralDb.dailyStreakClaims[secondaryUid];
    }
    delete centralDb.dailyStreakClaims[secondaryUid];
  }
  if (centralDb.monthlyWheelSpins && centralDb.monthlyWheelSpins[secondaryUid]) {
    centralDb.monthlyWheelSpins[primaryUid] = {
      ...(centralDb.monthlyWheelSpins[secondaryUid] || {}),
      ...(centralDb.monthlyWheelSpins[primaryUid] || {}),
    };
    delete centralDb.monthlyWheelSpins[secondaryUid];
  }
  for (const adClaim of centralDb.adRewardClaims || []) {
    if (adClaim.userId === secondaryUid) adClaim.userId = primaryUid;
  }
  if (centralDb.userAdStates && centralDb.userAdStates[secondaryUid]) {
    const secAdState = centralDb.userAdStates[secondaryUid];
    const priAdState = centralDb.userAdStates[primaryUid];
    if (!priAdState) {
      centralDb.userAdStates[primaryUid] = { ...secAdState, userId: primaryUid };
    } else {
      const priLastTs = Date.parse(String(priAdState.lastShownAt || '')) || 0;
      const secLastTs = Date.parse(String(secAdState.lastShownAt || '')) || 0;
      const mergedPerAd: Record<string, UserAdPerAdStat> = { ...(priAdState.perAdStats || {}) };
      for (const [adId, st] of Object.entries(secAdState.perAdStats || {})) {
        const prev = mergedPerAd[adId];
        if (!prev) {
          mergedPerAd[adId] = st;
        } else {
          mergedPerAd[adId] = {
            shownCount: Number(prev.shownCount || 0) + Number(st.shownCount || 0),
            lastShownAt:
              (Date.parse(String(st.lastShownAt || '')) || 0) > (Date.parse(String(prev.lastShownAt || '')) || 0)
                ? st.lastShownAt
                : prev.lastShownAt,
          };
        }
      }
      const mergedSubs: Record<string, UserAdSubscriptionEntry> = { ...(priAdState.subscriptions || {}) };
      for (const [adId, sub] of Object.entries(secAdState.subscriptions || {})) {
        const prev = mergedSubs[adId];
        if (!prev || (Date.parse(String(sub.lastCheckedAt || '')) || 0) > (Date.parse(String(prev.lastCheckedAt || '')) || 0)) {
          mergedSubs[adId] = sub;
        }
      }
      const mergedHistory = [...(priAdState.impressionHistory || []), ...(secAdState.impressionHistory || [])]
        .sort((a, b) => (Date.parse(String(b.shownAt || '')) || 0) - (Date.parse(String(a.shownAt || '')) || 0))
        .slice(0, 50);
      centralDb.userAdStates[primaryUid] = {
        userId: primaryUid,
        lastShownAdId: secLastTs > priLastTs ? secAdState.lastShownAdId : priAdState.lastShownAdId,
        lastShownAt: secLastTs > priLastTs ? secAdState.lastShownAt : priAdState.lastShownAt,
        nextAdId: secLastTs > priLastTs ? secAdState.nextAdId : priAdState.nextAdId,
        totalShownCount: Number(priAdState.totalShownCount || 0) + Number(secAdState.totalShownCount || 0),
        impressionHistory: mergedHistory,
        perAdStats: mergedPerAd,
        subscriptions: mergedSubs,
        updatedAt: new Date().toISOString(),
      };
    }
    delete centralDb.userAdStates[secondaryUid];
  }
  for (const scan of centralDb.qrEcoScans || []) {
    if (scan.studentUid === secondaryUid) scan.studentUid = primaryUid;
    if (scan.scannedByUid === secondaryUid) scan.scannedByUid = primaryUid;
  }
  for (const cert of centralDb.certificates || []) {
    if (cert.uid === secondaryUid) cert.uid = primaryUid;
  }
  for (const ref of centralDb.referrals || []) {
    if (ref.referrerUid === secondaryUid) ref.referrerUid = primaryUid;
    if (ref.referredUid === secondaryUid) ref.referredUid = primaryUid;
  }
  for (const msg of centralDb.chatMessages || []) {
    if (msg.senderUid === secondaryUid) msg.senderUid = primaryUid;
    if (msg.recipientUid === secondaryUid) msg.recipientUid = primaryUid;
  }
  for (const perm of centralDb.chatPermissions || []) {
    if (perm.requesterUid === secondaryUid) perm.requesterUid = primaryUid;
    if (perm.targetUid === secondaryUid) perm.targetUid = primaryUid;
  }
  if (centralDb.weeklyChallenge?.participants?.[secondaryUid]) {
    const secPart = centralDb.weeklyChallenge.participants[secondaryUid];
    const priPart = centralDb.weeklyChallenge.participants[primaryUid];
    if (priPart) {
      priPart.progress = Number(priPart.progress || 0) + Number(secPart.progress || 0);
      priPart.claimed = Boolean(priPart.claimed || secPart.claimed);
    } else {
      centralDb.weeklyChallenge.participants[primaryUid] = {
        ...secPart,
        uid: primaryUid,
      };
    }
    delete centralDb.weeklyChallenge.participants[secondaryUid];
  }

  if (centralDb.dailyMissionCompletions && centralDb.dailyMissionCompletions[secondaryUid]) {
    const combinedDaily = Array.from(
      new Set([
        ...(centralDb.dailyMissionCompletions[primaryUid] || []),
        ...centralDb.dailyMissionCompletions[secondaryUid],
      ])
    );
    centralDb.dailyMissionCompletions[primaryUid] = combinedDaily;
    delete centralDb.dailyMissionCompletions[secondaryUid];
  }
  if (centralDb.activeSessions && centralDb.activeSessions[secondaryUid]) {
    const combinedSess = [
      ...(centralDb.activeSessions[primaryUid] || []),
      ...centralDb.activeSessions[secondaryUid].map((s: any) => ({ ...s, uid: primaryUid })),
    ];
    centralDb.activeSessions[primaryUid] = combinedSess.slice(0, 20);
    delete centralDb.activeSessions[secondaryUid];
  }
  if (centralDb.userRoles) {
    delete centralDb.userRoles[secondaryUid];
  }
  if (centralDb.linkedAccounts) {
    delete centralDb.linkedAccounts[secondaryUid];
  }

  if (!centralDb.uidAliases) centralDb.uidAliases = {};
  centralDb.uidAliases[secondaryUid] = primaryUid;
  for (const [aliasKey, targetVal] of Object.entries(centralDb.uidAliases)) {
    if (targetVal === secondaryUid) {
      centralDb.uidAliases[aliasKey] = primaryUid;
    }
  }
  delete centralDb.users[secondaryUid];
  centralDb.users[primaryUid] = syncUnifiedUserMetadata(merged);

  recalculateSchoolRanks();
  saveCentralDb();
  return merged;
}

export function recordTransaction(tx: {
  id?: string;
  userId: string;
  amount: number;
  type: 'earn' | 'spend' | 'bonus' | 'adjustment';
  status?: 'pending' | 'approved' | 'rejected';
  reason: string;
  adjustedBy?: string;
  mediaSubmissionId?: string;
  reportId?: string;
  rewardStage?: string;
}) {
  if (tx.id) {
    const existing = centralDb.transactions.find((item: any) => item?.id === tx.id);
    if (existing) {
      return existing;
    }
  }
  const record = {
    id: tx.id || `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: tx.userId,
    amount: tx.amount,
    type: tx.type,
    status: tx.status || 'approved',
    reason: tx.reason,
    ...(tx.adjustedBy ? { adjustedBy: tx.adjustedBy } : {}),
    ...(tx.mediaSubmissionId ? { mediaSubmissionId: tx.mediaSubmissionId } : {}),
    ...(tx.reportId ? { reportId: tx.reportId } : {}),
    ...(tx.rewardStage ? { rewardStage: tx.rewardStage } : {}),
    createdAt: new Date().toISOString(),
  };
  centralDb.transactions.unshift(record);
  if (centralDb.transactions.length > 5000) {
    centralDb.transactions = centralDb.transactions.slice(0, 5000);
  }
  return record;
}

export function getConfiguredReward(key: keyof RewardSettingsRecord): number {
  const val = centralDb.rewardSettings?.[key];
  return typeof val === 'number' && !Number.isNaN(val) ? val : 0;
}

export function getMediaCategoryReward(category: string): number {
  const s = centralDb.rewardSettings || DEFAULT_REWARD_SETTINGS;
  switch (category) {
    case 'tree_planting':
      return Number(s.treePlanting ?? 180);
    case 'tree_care':
      return Number(s.treeCareWatering ?? 120);
    case 'school_garden':
      return Number(s.gardenProject ?? 250);
    case 'waste_sorting':
      return Number(s.wasteSorting ?? 80);
    case 'environmental_campaign':
      return Number(s.environmentalCampaign ?? 200);
    case 'school_improvement':
      return Number(s.schoolImprovement ?? 150);
    case 'awareness_video':
    default:
      return Number(s.awarenessPost ?? 40);
  }
}

export function detectReportHazard(title?: string, description?: string, category?: string): {
  isHazardous: boolean;
  safetyWarning?: string;
  recommendedEscalation?: string;
} {
  const text = `${title || ''} ${description || ''}`.toLowerCase();
  const isElec =
    category === 'electrical_hazard' ||
    /(elektr|kabel|transformator|sim|tok|yuqori kuchlanish|voltage|power line)/i.test(text);
  const isChem =
    category === 'chemical_hazard' ||
    /(kimyo|zahar|kislota|ishqor|simob|batareya|neft|benzin|radiatsiya|chemical|toxic|biohazard)/i.test(text);
  const isFireOrStructure = /(yong'in|portlash|gaz sizib|chuqur o'ra|shisha siniq|tibbiy chiqindi)/i.test(text);

  if (isElec || isChem || isFireOrStructure) {
    return {
      isHazardous: true,
      safetyWarning:
        "DIQQAT XAVFSIZLIK CHORASI: Ushbu holat elektr, kimyoviy yoki jismoniy xavf tug'dirishi mumkin. O'quvchilar va Eko-Elchilarga muammoga mustaqil tegish QAT'IYAN TAQIQLANADI. Masalani maktab ma'muriyati va vakolatli davlat organlariga eskalatsiya qiling.",
      recommendedEscalation: isElec
        ? "Hududiy elektr tarmoqlari / Maktab ma'muriyati"
        : isChem
        ? 'Sanitariya-epidemiologiya xizmati (SES) / FVV'
        : "Maktab ma'muriyati / FVV",
    };
  }
  return { isHazardous: false };
}

export function hasDuplicateActiveAppointment(params: {
  userId: string;
  requestedRole: string;
  schoolId?: string;
  district?: string;
  excludeApplicationId?: string;
}): string | null {
  const pendingOrApproved = (centralDb.registrationApplications || []).find(
    (app) =>
      (!params.excludeApplicationId || app.id !== params.excludeApplicationId) &&
      app.userId === params.userId &&
      app.requestedRole === params.requestedRole &&
      (app.status === 'pending' || app.status === 'approved' || app.status === 'needs_info')
  );
  if (pendingOrApproved) {
    return pendingOrApproved.status === 'approved'
      ? "Sizda ushbu lavozim bo'yicha allaqachon faol tayinlov mavjud."
      : "Sizning ushbu lavozim bo'yicha arizangiz ko'rib chiqilmoqda.";
  }

  // Prevent duplicate active School Captain for the same school
  if (params.requestedRole === 'school_admin' && params.schoolId) {
    const existingCaptain = Object.values(centralDb.users).find(
      (u: any) =>
        u.uid !== params.userId &&
        u.schoolId === params.schoolId &&
        (u.role === 'school_admin' || (Array.isArray(u.approvedRoles) && u.approvedRoles.includes('school_admin')))
    );
    if (existingCaptain) {
      return `Ushbu maktabda allaqachon tasdiqlangan Maktab Sardori (${existingCaptain.fullName}) tayinlangan.`;
    }
  }

  return null;
}

export function hasDuplicateMediaSubmission(params: {
  userId: string;
  fileHash?: string;
  mediaUrl?: string;
}): boolean {
  const windowMs = (centralDb.rewardSettings?.duplicateWindowHours || 24) * 3600 * 1000;
  const now = Date.now();
  return (centralDb.mediaSubmissions || []).some((m) => {
    if (m.status === 'REJECTED') return false;
    if (params.fileHash && m.fileHash && m.fileHash === params.fileHash) {
      return true;
    }
    if (
      params.mediaUrl &&
      m.mediaUrl === params.mediaUrl &&
      m.userId === params.userId &&
      now - new Date(m.createdAt).getTime() < windowMs
    ) {
      return true;
    }
    return false;
  });
}

export function isWithinPeriod(dateStr?: string, period: 'monthly' | 'quarterly' | 'yearly' = 'monthly'): boolean {
  if (!dateStr) return true;
  const ts = new Date(dateStr).getTime();
  if (Number.isNaN(ts)) return true;
  const days = period === 'monthly' ? 31 : period === 'quarterly' ? 92 : 366;
  return Date.now() - ts <= days * 86400 * 1000;
}

export function addAuditLog(entry: {
  actorUid: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetCollection: string;
  targetId: string;
  details?: Record<string, any>;
}) {
  const log = {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ...entry,
    timestamp: new Date().toISOString(),
  };
  centralDb.auditLogs.unshift(log);
  if (centralDb.auditLogs.length > 2000) {
    centralDb.auditLogs = centralDb.auditLogs.slice(0, 2000);
  }
  saveCentralDb();
  return log;
}

export function removeDeletedId(id: string) {
  if (!id || !Array.isArray(centralDb.deletedIds)) return;
  centralDb.deletedIds = centralDb.deletedIds.filter((entry) => entry !== id);
}

function isSafeMediaOrLinkUrl(value: unknown, allowEmpty = true): boolean {
  if (value === undefined || value === null) return allowEmpty;
  const s = String(value).trim();
  if (!s) return allowEmpty;
  if (s.length > 1024) return false;
  if (/^(javascript|vbscript|data):/i.test(s)) return false;
  return /^(https?:\/\/|\/uploads\/|\/assets\/|\/[a-zA-Z0-9._-]+\.(png|jpg|jpeg|webp|svg|ico)$)/i.test(s);
}

function sanitizeHexColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed) ? trimmed : undefined;
}

export function sanitizeSiteSettingsPayload(
  raw: any,
  actor?: { uid?: string; fullName?: string }
): SiteSettingsConfig {
  const validThemePresets = new Set<SiteThemeId>([
    'default',
    'samarqand',
    'registon',
    'paxta',
    'atirgul',
    'tog',
    'quyosh',
  ]);
  const validPatterns = new Set<NationalPatternId>(['none', 'atlas', 'ikat', 'kosa_gul', 'girih']);

  const base = mergeSiteSettings(DEFAULT_SITE_SETTINGS);
  if (!raw || typeof raw !== 'object') {
    return base;
  }

  const sanitizedImages: Record<string, string> = { ...base.images };
  if (raw.images && typeof raw.images === 'object') {
    for (const [k, v] of Object.entries(raw.images)) {
      if (!/^[a-zA-Z0-9_]{1,64}$/.test(k)) continue;
      if (v === '') {
        sanitizedImages[k] = '';
      } else if (isSafeMediaOrLinkUrl(v, false)) {
        sanitizedImages[k] = String(v).trim().slice(0, 1024);
      }
    }
  }

  const sanitizedHomeCards =
    Array.isArray(raw.homeCards) && raw.homeCards.length > 0
      ? raw.homeCards.slice(0, 24).map((c: any, idx: number) => {
          const safeId = String(c?.id || `card_${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || `card_${idx + 1}`;
          return {
            id: safeId,
            title: {
              uz: String(c?.title?.uz || 'Karta').trim().slice(0, 120),
              ru: String(c?.title?.ru || c?.title?.uz || 'Карточка').trim().slice(0, 120),
              en: String(c?.title?.en || c?.title?.uz || 'Card').trim().slice(0, 120),
            },
            subtitle: {
              uz: String(c?.subtitle?.uz || '').trim().slice(0, 260),
              ru: String(c?.subtitle?.ru || c?.subtitle?.uz || '').trim().slice(0, 260),
              en: String(c?.subtitle?.en || c?.subtitle?.uz || '').trim().slice(0, 260),
            },
            actionLabel: {
              uz: String(c?.actionLabel?.uz || 'Ochish').trim().slice(0, 48),
              ru: String(c?.actionLabel?.ru || c?.actionLabel?.uz || 'Открыть').trim().slice(0, 48),
              en: String(c?.actionLabel?.en || c?.actionLabel?.uz || 'Open').trim().slice(0, 48),
            },
            imageUrl: isSafeMediaOrLinkUrl(c?.imageUrl, false)
              ? String(c.imageUrl).trim().slice(0, 1024)
              : '/assets/eco/eco_forest.jpg',
            targetTab: String(c?.targetTab || 'home').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'home',
            externalUrl:
              c?.externalUrl && /^https?:\/\//i.test(String(c.externalUrl).trim())
                ? String(c.externalUrl).trim().slice(0, 1024)
                : undefined,
            visible: c?.visible !== false,
            order: typeof c?.order === 'number' && Number.isFinite(c.order) ? Math.max(0, Math.min(100, Math.round(c.order))) : idx,
          };
        })
      : base.homeCards;

  const customColorsRaw = raw.theme?.customColors && typeof raw.theme.customColors === 'object' ? raw.theme.customColors : {};
  const customColors: Record<string, string> = {};
  for (const ck of ['primary', 'secondary', 'background', 'surface', 'button', 'buttonText', 'text']) {
    const cleanHex = sanitizeHexColor(customColorsRaw[ck]);
    if (cleanHex) customColors[ck] = cleanHex;
  }

  const presetId = validThemePresets.has(raw.theme?.activePresetId) ? raw.theme.activePresetId : base.theme.activePresetId;
  const patternId = validPatterns.has(raw.theme?.nationalPattern) ? raw.theme.nationalPattern : base.theme.nationalPattern;

  const sanitizedTexts: Record<'uz' | 'ru' | 'en', Record<string, string>> = { uz: {}, ru: {}, en: {} };
  for (const lang of ['uz', 'ru', 'en'] as const) {
    const src = raw.texts?.[lang];
    if (src && typeof src === 'object') {
      for (const [tk, tv] of Object.entries(src)) {
        if (!/^[a-zA-Z0-9._-]{1,80}$/.test(tk)) continue;
        if (typeof tv === 'string' && tv.trim().length > 0) {
          sanitizedTexts[lang][tk] = tv.trim().slice(0, 500);
        }
      }
    }
  }

  return {
    id: 'global',
    version: typeof raw.version === 'number' && Number.isFinite(raw.version) ? Math.max(1, Math.round(raw.version)) : base.version,
    brand: {
      appName: String(raw.brand?.appName || base.brand.appName).trim().slice(0, 64) || base.brand.appName,
      appSubtitle: String(raw.brand?.appSubtitle ?? base.brand.appSubtitle).trim().slice(0, 64),
      tagline: {
        uz: String(raw.brand?.tagline?.uz || base.brand.tagline.uz).trim().slice(0, 220),
        ru: String(raw.brand?.tagline?.ru || base.brand.tagline.ru).trim().slice(0, 220),
        en: String(raw.brand?.tagline?.en || base.brand.tagline.en).trim().slice(0, 220),
      },
      botUsername: String(raw.brand?.botUsername || base.brand.botUsername).trim().replace(/^@/, '').slice(0, 64) || base.brand.botUsername,
      supportUrl: isSafeMediaOrLinkUrl(raw.brand?.supportUrl, false) ? String(raw.brand.supportUrl).trim().slice(0, 256) : base.brand.supportUrl,
      newsChannelUrl: isSafeMediaOrLinkUrl(raw.brand?.newsChannelUrl, false) ? String(raw.brand.newsChannelUrl).trim().slice(0, 256) : base.brand.newsChannelUrl,
    },
    images: sanitizedImages,
    homeCards: sanitizedHomeCards.sort((a: any, b: any) => a.order - b.order),
    theme: {
      activePresetId: presetId,
      allowUserThemeOverride: raw.theme?.allowUserThemeOverride !== false,
      nationalPattern: patternId,
      patternOpacity:
        typeof raw.theme?.patternOpacity === 'number' && Number.isFinite(raw.theme.patternOpacity)
          ? Math.max(0, Math.min(0.25, raw.theme.patternOpacity))
          : base.theme.patternOpacity,
      customColors,
    },
    texts: sanitizedTexts,
    updatedAt: new Date().toISOString(),
    updatedByUid: actor?.uid || raw.updatedByUid || base.updatedByUid,
    updatedByName: actor?.fullName || raw.updatedByName || base.updatedByName,
  };
}

