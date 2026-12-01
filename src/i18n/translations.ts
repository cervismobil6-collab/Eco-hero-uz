import { SiteLanguage } from '../types/eco';

export interface TranslationKeyMeta {
  key: string;
  category: 'brand' | 'nav' | 'home' | 'profile' | 'footer' | 'common';
  label: string;
}

export const TRANSLATION_KEY_META: TranslationKeyMeta[] = [
  { key: 'brand.name', category: 'brand', label: 'Ilova nomi' },
  { key: 'brand.subtitle', category: 'brand', label: 'Ilova ostsarlavhasi' },
  { key: 'brand.slogan', category: 'brand', label: 'Asosiy shior' },
  { key: 'brand.partnerLine', category: 'brand', label: 'Hamkorlik yozuvi' },

  { key: 'nav.home', category: 'nav', label: 'Menyu: Bosh sahifa' },
  { key: 'nav.map', category: 'nav', label: 'Menyu: Eko Xarita' },
  { key: 'nav.missions', category: 'nav', label: 'Menyu: Missiyalar' },
  { key: 'nav.ecoBilim', category: 'nav', label: 'Menyu: Eco Bilim' },
  { key: 'nav.media', category: 'nav', label: 'Menyu: Eko-Media' },
  { key: 'nav.rating', category: 'nav', label: 'Menyu: Reyting' },
  { key: 'nav.shop', category: 'nav', label: 'Menyu: Eco Bozor' },
  { key: 'nav.admin', category: 'nav', label: 'Menyu: Kabinet' },
  { key: 'nav.ai', category: 'nav', label: 'Menyu: Eco AI' },
  { key: 'nav.mobileHome', category: 'nav', label: 'Pastki menyu: Bosh' },
  { key: 'nav.mobileMap', category: 'nav', label: 'Pastki menyu: Xarita' },

  { key: 'home.newsTitle', category: 'home', label: 'Bosh sahifa: Yangiliklar sarlavhasi' },
  { key: 'home.newsAll', category: 'home', label: 'Bosh sahifa: Barchasi tugmasi' },
  { key: 'home.quickTitle', category: 'home', label: "Bosh sahifa: Tezkor bo'limlar sarlavhasi" },
  { key: 'home.quickMore', category: 'home', label: "Bosh sahifa: Ko'proq tugmasi" },
  { key: 'home.missionsTitle', category: 'home', label: 'Bosh sahifa: Tezkor missiyalar sarlavhasi' },
  { key: 'home.missionsSubtitle', category: 'home', label: 'Bosh sahifa: Tezkor missiyalar izohi' },
  { key: 'home.missionsAll', category: 'home', label: 'Bosh sahifa: Barcha missiyalar tugmasi' },
  { key: 'home.missionActionDo', category: 'home', label: 'Tugma: Bajarish' },
  { key: 'home.missionActionView', category: 'home', label: "Tugma: Ko'rish" },
  { key: 'home.newsReadMore', category: 'home', label: "Tugma: Batafsil o'qish" },
  { key: 'home.newsEmptyTitle', category: 'home', label: "Yangiliklar bo'sh sarlavha" },
  { key: 'home.heroMotto1', category: 'home', label: 'Milliy shior 1' },
  { key: 'home.heroMotto2', category: 'home', label: 'Milliy shior 2' },

  { key: 'profile.appearanceTitle', category: 'profile', label: "Profil: Ilova ko'rinishi" },
  { key: 'profile.appearanceHint', category: 'profile', label: 'Profil: Mavzu va ranglar izohi' },
  { key: 'profile.darkMode', category: 'profile', label: 'Profil: Tungi rejim' },
  { key: 'profile.lightMode', category: 'profile', label: 'Profil: Kunduzgi rejim' },
  { key: 'profile.themeSelectTitle', category: 'profile', label: 'Profil: Milliy rang mavzulari' },
  { key: 'profile.languageTitle', category: 'profile', label: 'Profil: Tilni tanlash' },
  { key: 'profile.editTitle', category: 'profile', label: 'Profil: Tahrirlash tugmasi' },
  { key: 'profile.saveBtn', category: 'profile', label: 'Profil: Saqlash tugmasi' },
  { key: 'profile.logoutBtn', category: 'profile', label: 'Profil: Chiqish tugmasi' },

  { key: 'footer.description', category: 'footer', label: 'Footer: Platforma tavsifi' },
  { key: 'footer.sectionsTitle', category: 'footer', label: "Footer: Bo'limlar sarlavhasi" },
  { key: 'footer.programsTitle', category: 'footer', label: 'Footer: Eko-dasturlar sarlavhasi' },
  { key: 'footer.telegramTitle', category: 'footer', label: 'Footer: Telegram bo‘limi' },
  { key: 'footer.copyright', category: 'footer', label: 'Footer: Mualliflik matni' },
  { key: 'footer.madeWith', category: 'footer', label: 'Footer: Pastki shior' },

  { key: 'common.save', category: 'common', label: 'Umumiy: Saqlash' },
  { key: 'common.cancel', category: 'common', label: 'Umumiy: Bekor qilish' },
  { key: 'common.resetDefault', category: 'common', label: 'Umumiy: Standart holatga qaytarish' },
  { key: 'common.loading', category: 'common', label: 'Umumiy: Yuklanmoqda' },
];

export const DEFAULT_TRANSLATIONS: Record<SiteLanguage, Record<string, string>> = {
  uz: {
    'brand.name': 'EcoHero',
    'brand.subtitle': "O'zbekiston",
    'brand.slogan': "Plastik yig' — ona tabiatga mehr ko'rsat",
    'brand.partnerLine': '"Yashil Makon" umummilliy harakati hamkori',

    'nav.home': 'Bosh sahifa',
    'nav.map': 'Eko Xarita',
    'nav.missions': 'Missiyalar',
    'nav.ecoBilim': 'Eco Bilim',
    'nav.media': 'Eko-Media',
    'nav.rating': 'Reyting',
    'nav.shop': 'Eco Bozor',
    'nav.admin': 'Kabinet',
    'nav.ai': 'Eco AI',
    'nav.mobileHome': 'Bosh',
    'nav.mobileMap': 'Xarita',

    'home.newsTitle': 'Hududlardan xabarlar',
    'home.newsAll': 'Barchasi',
    'home.quickTitle': "Tezkor bo'limlar",
    'home.quickMore': "Ko'proq",
    'home.missionsTitle': 'Bugungi foydali ishlar',
    'home.missionsSubtitle': "Vazifa bajaring, ko'chat eking va EcoCoin to'plang",
    'home.missionsAll': 'Barcha missiyalar',
    'home.missionActionDo': 'Bajarish',
    'home.missionActionView': "Ko'rish",
    'home.newsReadMore': "Batafsil o'qish",
    'home.newsEmptyTitle': "Yangi xabarlar tez orada qo'shiladi",
    'home.heroMotto1': "Bir tup ko'chat, bir avlod fayzi",
    'home.heroMotto2': "Toza hudud — sog'lom kelajak",

    'profile.appearanceTitle': "Ilova ko'rinishi",
    'profile.appearanceHint': "O'zingizga yoqqan milliy rang mavzusi va rejimni tanlang",
    'profile.darkMode': 'Tungi rejim',
    'profile.lightMode': 'Kunduzgi rejim',
    'profile.themeSelectTitle': 'Rang mavzulari',
    'profile.languageTitle': 'Tilni tanlash',
    'profile.editTitle': 'Tahrirlash',
    'profile.saveBtn': 'Saqlash',
    'profile.logoutBtn': 'Tizimdan chiqish',

    'footer.description':
      "O'zbekiston maktab o'quvchilari uchun ekologik tashabbuslar maydoni. Hududingizdagi muammolarni ko'rsating, ko'chat eking va maktabingiz sha'nini himoya qiling.",
    'footer.sectionsTitle': "Bo'limlar",
    'footer.programsTitle': 'Eko-dasturlar',
    'footer.telegramTitle': 'Telegram ilova',
    'footer.copyright': "© 2026 EcoHero O'zbekiston. Barcha huquqlar himoyalangan.",
    'footer.madeWith': "Tabiatga mehr bilan O'zbekiston yoshlari uchun",

    'common.save': 'Saqlash',
    'common.cancel': 'Bekor qilish',
    'common.resetDefault': 'Standart holatga qaytarish',
    'common.loading': 'Yuklanmoqda...',
  },
  ru: {
    'brand.name': 'EcoHero',
    'brand.subtitle': 'Узбекистан',
    'brand.slogan': 'Собирай пластик — береги родную природу',
    'brand.partnerLine': 'Партнёр общенационального движения «Яшил Макон»',

    'nav.home': 'Главная',
    'nav.map': 'Эко-Карта',
    'nav.missions': 'Миссии',
    'nav.ecoBilim': 'Эко-Знания',
    'nav.media': 'Эко-Медиа',
    'nav.rating': 'Рейтинг',
    'nav.shop': 'Эко-Маркет',
    'nav.admin': 'Кабинет',
    'nav.ai': 'Эко ИИ',
    'nav.mobileHome': 'Главная',
    'nav.mobileMap': 'Карта',

    'home.newsTitle': 'Новости с мест',
    'home.newsAll': 'Все',
    'home.quickTitle': 'Быстрые разделы',
    'home.quickMore': 'Ещё',
    'home.missionsTitle': 'Полезные дела дня',
    'home.missionsSubtitle': 'Выполняйте задания, сажайте деревья и получайте EcoCoin',
    'home.missionsAll': 'Все миссии',
    'home.missionActionDo': 'Выполнить',
    'home.missionActionView': 'Открыть',
    'home.newsReadMore': 'Читать далее',
    'home.newsEmptyTitle': 'Свежие новости скоро появятся',
    'home.heroMotto1': 'Одно дерево сегодня — тень для будущих поколений',
    'home.heroMotto2': 'Чистый край — здоровое будущее',

    'profile.appearanceTitle': 'Оформление приложения',
    'profile.appearanceHint': 'Выберите национальную палитру и режим экрана',
    'profile.darkMode': 'Тёмный режим',
    'profile.lightMode': 'Светлый режим',
    'profile.themeSelectTitle': 'Цветовые темы',
    'profile.languageTitle': 'Выбор языка',
    'profile.editTitle': 'Редактировать',
    'profile.saveBtn': 'Сохранить',
    'profile.logoutBtn': 'Выйти из аккаунта',

    'footer.description':
      'Платформа экологических инициатив для школьников Узбекистана. Сообщайте о проблемах, сажайте деревья и поддерживайте свою школу.',
    'footer.sectionsTitle': 'Разделы',
    'footer.programsTitle': 'Эко-программы',
    'footer.telegramTitle': 'Telegram-приложение',
    'footer.copyright': '© 2026 EcoHero Узбекистан. Все права защищены.',
    'footer.madeWith': 'С заботой о природе для молодёжи Узбекистана',

    'common.save': 'Сохранить',
    'common.cancel': 'Отмена',
    'common.resetDefault': 'Сбросить по умолчанию',
    'common.loading': 'Загрузка...',
  },
  en: {
    'brand.name': 'EcoHero',
    'brand.subtitle': 'Uzbekistan',
    'brand.slogan': 'Collect plastic — care for our living nature',
    'brand.partnerLine': 'Partner of the nationwide "Yashil Makon" movement',

    'nav.home': 'Home',
    'nav.map': 'Eco Map',
    'nav.missions': 'Missions',
    'nav.ecoBilim': 'Eco Learning',
    'nav.media': 'Eco Media',
    'nav.rating': 'Rankings',
    'nav.shop': 'Eco Market',
    'nav.admin': 'Cabinet',
    'nav.ai': 'Eco AI',
    'nav.mobileHome': 'Home',
    'nav.mobileMap': 'Map',

    'home.newsTitle': 'Regional Updates',
    'home.newsAll': 'All',
    'home.quickTitle': 'Quick Sections',
    'home.quickMore': 'More',
    'home.missionsTitle': 'Daily Green Actions',
    'home.missionsSubtitle': 'Complete tasks, plant trees, and earn EcoCoins',
    'home.missionsAll': 'All missions',
    'home.missionActionDo': 'Start',
    'home.missionActionView': 'View',
    'home.newsReadMore': 'Read more',
    'home.newsEmptyTitle': 'Fresh community news coming soon',
    'home.heroMotto1': 'One sapling today, shade for generations ahead',
    'home.heroMotto2': 'Clean neighborhood — healthy future',

    'profile.appearanceTitle': 'App Appearance',
    'profile.appearanceHint': 'Pick your preferred color theme and display mode',
    'profile.darkMode': 'Dark Mode',
    'profile.lightMode': 'Light Mode',
    'profile.themeSelectTitle': 'Color Themes',
    'profile.languageTitle': 'Language',
    'profile.editTitle': 'Edit',
    'profile.saveBtn': 'Save',
    'profile.logoutBtn': 'Log out',

    'footer.description':
      'Environmental action platform for school students across Uzbekistan. Report issues, plant trees, and help your school lead.',
    'footer.sectionsTitle': 'Sections',
    'footer.programsTitle': 'Eco Programs',
    'footer.telegramTitle': 'Telegram Mini App',
    'footer.copyright': '© 2026 EcoHero Uzbekistan. All rights reserved.',
    'footer.madeWith': 'Crafted with care for nature and Uzbekistan youth',

    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.resetDefault': 'Reset to default',
    'common.loading': 'Loading...',
  },
};

export function translateKey(
  lang: SiteLanguage,
  key: string,
  customTexts?: Partial<Record<SiteLanguage, Record<string, string>>>
): string {
  const override = customTexts?.[lang]?.[key];
  if (typeof override === 'string' && override.trim().length > 0) {
    return override;
  }
  return DEFAULT_TRANSLATIONS[lang]?.[key] || DEFAULT_TRANSLATIONS.uz[key] || key;
}
