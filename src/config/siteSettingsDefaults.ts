import { SiteSettingsConfig } from '../types/eco';

export interface SiteImageSlotMeta {
  key: string;
  group: 'brand_bot' | 'home' | 'missions_subjects' | 'shop_ads' | 'cabinets_schools';
  label: string;
  description: string;
  defaultUrl: string;
}

export const SITE_IMAGE_SLOTS: SiteImageSlotMeta[] = [
  // 1. Brend va Telegram Bot
  {
    key: 'logoUrl',
    group: 'brand_bot',
    label: 'Asosiy Logotip (Navbar / Footer)',
    description: "Yuqori panel va sayt pastki qismidagi asosiy logotip rasmi",
    defaultUrl: '/icon-192.png',
  },
  {
    key: 'faviconUrl',
    group: 'brand_bot',
    label: 'Favicon (Brauzer belgisi)',
    description: "Brauzer tabida ko'rinadigan kichik belgi",
    defaultUrl: '/favicon.png',
  },
  {
    key: 'ogCoverUrl',
    group: 'brand_bot',
    label: 'Ijtimoiy tarmoq muqovasi (OG Cover)',
    description: "Havola ulashilganda ko'rinadigan asosiy banner",
    defaultUrl: '/og-cover.jpg',
  },
  {
    key: 'botAvatarUrl',
    group: 'brand_bot',
    label: 'Telegram Bot profil rasmi',
    description: "Bot profili va kataloglarda ko'rinadigan avatar",
    defaultUrl: '/icon-512.png',
  },
  {
    key: 'botWelcomeBannerUrl',
    group: 'brand_bot',
    label: 'Telegram Bot /start banneri',
    description: "Botda /start bosilganda yuboriladigan kutib olish surati (bo'sh bo'lsa matn yuboriladi)",
    defaultUrl: '',
  },

  // 2. Bosh sahifa
  {
    key: 'homeHeroBannerUrl',
    group: 'home',
    label: 'Bosh sahifa milliy banneri',
    description: "Salomlashuv va bosh sahifa fon rasmi",
    defaultUrl: '/assets/eco/eco_forest.jpg',
  },
  {
    key: 'newsEmblemUrl',
    group: 'home',
    label: 'Yangiliklar bo‘limi belgisi',
    description: "Hududlardan xabarlar sarlavhasidagi dumaloq belgi",
    defaultUrl: '/assets/eco/mission_earth.jpg',
  },
  {
    key: 'defaultPostImageUrl',
    group: 'home',
    label: 'Postlar uchun standart rasm',
    description: "Rasmi kiritilmagan yangilik postlarida chiqadi",
    defaultUrl: '/assets/schools/eco_courtyard.jpg',
  },
  {
    key: 'quickRatingPhotoUrl',
    group: 'home',
    label: 'Karta: Musobaqalar rasmi',
    description: "Bosh sahifadagi Musobaqalar kartasi surati",
    defaultUrl: '/assets/eco/ecocoin_vault.jpg',
  },
  {
    key: 'quickBilimPhotoUrl',
    group: 'home',
    label: 'Karta: Eco Bilim rasmi',
    description: "Bosh sahifadagi Eco Bilim kartasi surati",
    defaultUrl: '/assets/eco/mission_books.jpg',
  },
  {
    key: 'quickGiftLeavesUrl',
    group: 'home',
    label: 'Ikonka: Eko-Bozor sovg‘alari',
    description: "Sovg'alar bo'limi kartochkasi rasmi",
    defaultUrl: '/assets/eco/gift_leaves.jpg',
  },
  {
    key: 'quickChampionshipCupUrl',
    group: 'home',
    label: 'Ikonka: Chempionat kubogi',
    description: "Musobaqa va chempionat kubogi surati",
    defaultUrl: '/assets/eco/trophy_crest.jpg',
  },
  {
    key: 'quickMissionTargetUrl',
    group: 'home',
    label: 'Ikonka: Kunlik missiya nishoni',
    description: "Kunlik topshiriq kartochkasi surati",
    defaultUrl: '/assets/eco/quest_chest.jpg',
  },
  {
    key: 'quickInviteGiftUrl',
    group: 'home',
    label: 'Ikonka: Taklif bonusi',
    description: "Do'stlarni taklif qilish bo'limi rasmi",
    defaultUrl: '/assets/eco/gift_leaves.jpg',
  },

  // 3. Missiyalar va Fanlar
  {
    key: 'missionDefaultPhotoUrl',
    group: 'missions_subjects',
    label: 'Missiyalar standart rasmi',
    description: "Alohida rasmi yo'q ekologik missiyalar uchun",
    defaultUrl: '/assets/eco/mission_ecology.jpg',
  },
  {
    key: 'missionPlantingPhotoUrl',
    group: 'missions_subjects',
    label: "Ko'chat ekish missiyasi rasmi",
    description: "Daraxt va ko'chat ekish vazifalari rasmi",
    defaultUrl: '/assets/eco/mission_planting.jpg',
  },
  {
    key: 'missionCleanupPhotoUrl',
    group: 'missions_subjects',
    label: 'Hududni tozalash / Saralash rasmi',
    description: "Tozalik va chiqindi saralash missiyalari rasmi",
    defaultUrl: '/assets/eco/clean_nature.jpg',
  },
  {
    key: 'missionEarthPhotoUrl',
    group: 'missions_subjects',
    label: 'Geografiya / Sayyora testi rasmi',
    description: "Geografiya faniga oid testlar rasmi",
    defaultUrl: '/assets/eco/mission_earth.jpg',
  },
  {
    key: 'missionBooksPhotoUrl',
    group: 'missions_subjects',
    label: 'Adabiyot / Kitob testlari rasmi',
    description: "Kitob va asar testlari rasmi",
    defaultUrl: '/assets/eco/mission_books.jpg',
  },

  // 4. Do‘kon va Reklama
  {
    key: 'shopDefaultItemUrl',
    group: 'shop_ads',
    label: "Eko Bozor standart mahsulot rasmi",
    description: "Rasmi bo'lmagan sovg'alar uchun zaxira surat",
    defaultUrl: '/assets/eco/gift_leaves.jpg',
  },
  {
    key: 'shopBannerUrl',
    group: 'shop_ads',
    label: "Eko Bozor yuqori banneri",
    description: "Do'kon sahifasi yuqorisidagi bezak rasmi",
    defaultUrl: '/assets/eco/ecocoin_vault.jpg',
  },
  {
    key: 'adDefaultBannerUrl',
    group: 'shop_ads',
    label: 'Reklama (ADS) standart foni',
    description: "Hamkor reklamalarida zaxira poster sifatida chiqadi",
    defaultUrl: '/assets/eco/eco_forest.jpg',
  },

  // 5. Kabinet, Profil va Maktablar
  {
    key: 'defaultAvatarUrl',
    group: 'cabinets_schools',
    label: 'Foydalanuvchi standart avatari',
    description: "Profiliga rasm yuklamagan foydalanuvchilar uchun",
    defaultUrl: '/assets/eco/avatar_default.jpg',
  },
  {
    key: 'profileHeroBackdropUrl',
    group: 'cabinets_schools',
    label: 'Kabinet profil kartasi foni',
    description: "O'quvchi kabineti yuqori profil kartasi foni",
    defaultUrl: '/assets/eco/eco_forest.jpg',
  },
  {
    key: 'kabinetEarthSproutUrl',
    group: 'cabinets_schools',
    label: 'Kabinet bezak emblemasi',
    description: "Profil kartasining o'ng burchagidagi rasm",
    defaultUrl: '/assets/eco/mission_planting.jpg',
  },
  {
    key: 'profileEmblemUrl',
    group: 'cabinets_schools',
    label: 'Bugungi missiyalar emblemasi',
    description: "O'quvchi kabinetidagi Bugungi missiyalar nishoni",
    defaultUrl: '/assets/eco/trophy_crest.jpg',
  },
  {
    key: 'schoolDefaultLogoUrl',
    group: 'cabinets_schools',
    label: 'Maktab standart surati',
    description: "Maktab sahifalari va xaritadagi asosiy maktab rasmi",
    defaultUrl: '/assets/schools/tashkent_campus.jpg',
  },
  {
    key: 'mediaCameraUrl',
    group: 'cabinets_schools',
    label: 'Eko-Media kamerasi rasmi',
    description: "Eko-media va foto hisobotlar bo'limi rasmi",
    defaultUrl: '/assets/eco/eco_camera.jpg',
  },
];

export const DEFAULT_SITE_IMAGES: Record<string, string> = SITE_IMAGE_SLOTS.reduce(
  (acc, slot) => {
    acc[slot.key] = slot.defaultUrl;
    return acc;
  },
  {} as Record<string, string>
);

export const DEFAULT_SITE_SETTINGS: SiteSettingsConfig = {
  id: 'global',
  version: 1,
  brand: {
    appName: 'EcoHero',
    appSubtitle: "O'zbekiston",
    tagline: {
      uz: "Plastik yig' — ona tabiatga mehr ko'rsat",
      ru: 'Собирай пластик — береги родную природу',
      en: 'Collect plastic — care for our living nature',
    },
    botUsername: 'Ecoheros_bot',
    supportUrl: 'https://t.me/Ecoheros_uz',
    newsChannelUrl: 'https://t.me/EcoHerouz',
  },
  images: { ...DEFAULT_SITE_IMAGES },
  homeCards: [
    {
      id: 'card_rating',
      title: {
        uz: 'Musobaqalar',
        ru: 'Соревнования',
        en: 'Competitions',
      },
      subtitle: {
        uz: "Faol bo'ling va maktabingizni yuqoriga olib chiqing",
        ru: 'Участвуйте и поднимайтесь в рейтинге',
        en: 'Stay active and climb the leaderboard',
      },
      actionLabel: {
        uz: 'Reyting',
        ru: 'Рейтинг',
        en: 'Rankings',
      },
      imageUrl: '/assets/eco/ecocoin_vault.jpg',
      targetTab: 'rating',
      visible: true,
      order: 0,
    },
    {
      id: 'card_eco_bilim',
      title: {
        uz: 'Eco Bilim',
        ru: 'Эко-Знания',
        en: 'Eco Learning',
      },
      subtitle: {
        uz: 'Tabiat va ekologiya fanidan qiziqarli testlar',
        ru: 'Экологические тесты и викторины',
        en: 'Environmental quizzes & learning',
      },
      actionLabel: {
        uz: 'Testlar',
        ru: 'Тесты',
        en: 'Quizzes',
      },
      imageUrl: '/assets/eco/mission_books.jpg',
      targetTab: 'eco_bilim',
      visible: true,
      order: 1,
    },
  ],
  theme: {
    activePresetId: 'default',
    allowUserThemeOverride: true,
    nationalPattern: 'atlas',
    patternOpacity: 0.045,
    customColors: {},
  },
  texts: {
    uz: {},
    ru: {},
    en: {},
  },
  updatedAt: '2026-12-01T00:00:00.000Z',
  updatedByUid: 'system',
  updatedByName: 'System',
};

export function mergeSiteSettings(raw: Partial<SiteSettingsConfig> | null | undefined): SiteSettingsConfig {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SITE_SETTINGS,
      brand: { ...DEFAULT_SITE_SETTINGS.brand, tagline: { ...DEFAULT_SITE_SETTINGS.brand.tagline } },
      images: { ...DEFAULT_SITE_IMAGES },
      homeCards: DEFAULT_SITE_SETTINGS.homeCards.map(c => ({
        ...c,
        title: { ...c.title },
        subtitle: { ...c.subtitle },
        actionLabel: { ...c.actionLabel },
      })),
      theme: { ...DEFAULT_SITE_SETTINGS.theme, customColors: {} },
      texts: { uz: {}, ru: {}, en: {} },
    };
  }

  return {
    id: 'global',
    version: typeof raw.version === 'number' ? raw.version : DEFAULT_SITE_SETTINGS.version,
    brand: {
      appName: String(raw.brand?.appName || DEFAULT_SITE_SETTINGS.brand.appName),
      appSubtitle: String(raw.brand?.appSubtitle ?? DEFAULT_SITE_SETTINGS.brand.appSubtitle),
      tagline: {
        uz: String(raw.brand?.tagline?.uz || DEFAULT_SITE_SETTINGS.brand.tagline.uz),
        ru: String(raw.brand?.tagline?.ru || DEFAULT_SITE_SETTINGS.brand.tagline.ru),
        en: String(raw.brand?.tagline?.en || DEFAULT_SITE_SETTINGS.brand.tagline.en),
      },
      botUsername: String(raw.brand?.botUsername || DEFAULT_SITE_SETTINGS.brand.botUsername),
      supportUrl: String(raw.brand?.supportUrl || DEFAULT_SITE_SETTINGS.brand.supportUrl),
      newsChannelUrl: String(raw.brand?.newsChannelUrl || DEFAULT_SITE_SETTINGS.brand.newsChannelUrl),
    },
    images: {
      ...DEFAULT_SITE_IMAGES,
      ...(raw.images && typeof raw.images === 'object' ? raw.images : {}),
    },
    homeCards:
      Array.isArray(raw.homeCards) && raw.homeCards.length > 0
        ? raw.homeCards.map((c, idx) => ({
            id: String(c.id || `card_${idx}`),
            title: {
              uz: String(c.title?.uz || 'Karta'),
              ru: String(c.title?.ru || c.title?.uz || 'Карточка'),
              en: String(c.title?.en || c.title?.uz || 'Card'),
            },
            subtitle: {
              uz: String(c.subtitle?.uz || ''),
              ru: String(c.subtitle?.ru || c.subtitle?.uz || ''),
              en: String(c.subtitle?.en || c.subtitle?.uz || ''),
            },
            actionLabel: {
              uz: String(c.actionLabel?.uz || 'Ochish'),
              ru: String(c.actionLabel?.ru || c.actionLabel?.uz || 'Открыть'),
              en: String(c.actionLabel?.en || c.actionLabel?.uz || 'Open'),
            },
            imageUrl: String(c.imageUrl || '/assets/eco/eco_forest.jpg'),
            targetTab: String(c.targetTab || 'home'),
            externalUrl: c.externalUrl ? String(c.externalUrl) : undefined,
            visible: c.visible !== false,
            order: typeof c.order === 'number' ? c.order : idx,
          }))
        : DEFAULT_SITE_SETTINGS.homeCards,
    theme: {
      activePresetId: raw.theme?.activePresetId || DEFAULT_SITE_SETTINGS.theme.activePresetId,
      allowUserThemeOverride: raw.theme?.allowUserThemeOverride !== false,
      nationalPattern: raw.theme?.nationalPattern || DEFAULT_SITE_SETTINGS.theme.nationalPattern,
      patternOpacity:
        typeof raw.theme?.patternOpacity === 'number'
          ? Math.max(0, Math.min(0.25, raw.theme.patternOpacity))
          : DEFAULT_SITE_SETTINGS.theme.patternOpacity,
      customColors:
        raw.theme?.customColors && typeof raw.theme.customColors === 'object'
          ? { ...raw.theme.customColors }
          : {},
    },
    texts: {
      uz: { ...(raw.texts?.uz || {}) },
      ru: { ...(raw.texts?.ru || {}) },
      en: { ...(raw.texts?.en || {}) },
    },
    updatedAt: String(raw.updatedAt || DEFAULT_SITE_SETTINGS.updatedAt),
    updatedByUid: raw.updatedByUid,
    updatedByName: raw.updatedByName,
  };
}
