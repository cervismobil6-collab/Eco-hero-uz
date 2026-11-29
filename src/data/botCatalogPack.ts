export interface BotCommandEntry {
  command: string;
  description: string;
  descriptionRu?: string;
  descriptionEn?: string;
}

export interface BotCatalogDirectory {
  id: string;
  rank: number;
  name: string;
  group: 'mini_app' | 'telegram_catalog' | 'search_engine';
  badge: string;
  url: string;
  submitUrl: string;
  descriptionUz: string;
  howToConnectUz: string;
  supportsAutoPing?: boolean;
  isTelegramBotLink?: boolean;
}

export const BOT_PROFILE_SEO_PACK = {
  defaultBotUsername: 'Ecoheros_bot',
  name: {
    default: "ECO HERO 🌿 O'zbekiston",
    uz: "ECO HERO 🌿 O'zbekiston",
    ru: "ECO HERO 🌿 Узбекистан",
    en: "ECO HERO 🌿 Uzbekistan",
  },
  // Telegram /setabouttext limit: max 120 chars
  shortDescription: {
    default:
      "🌿 O'zbekiston ekologiya platformasi: missiyalar, EcoCoin mukofotlari, ekologik xarita, AI tahlil va maktab reytingi.",
    uz:
      "🌿 O'zbekiston ekologiya platformasi: missiyalar, EcoCoin mukofotlari, ekologik xarita, AI tahlil va maktab reytingi.",
    ru:
      "🌿 Эко-платформа Узбекистана: миссии, награды EcoCoin, карта экопроблем, AI-помощник и рейтинг школ.",
    en:
      "🌿 Uzbekistan Eco Platform: green missions, EcoCoin rewards, eco-hazard map, AI assistant & school rankings.",
  },
  // Telegram /setdescription limit: max 512 chars
  description: {
    default: [
      "🌍 ECO HERO — O'zbekiston yoshlari va maktablari uchun rasmiy ekologik ekotizim!",
      "",
      "Bu bot orqali siz:",
      "✅ Ekologik missiyalarni bajarib EcoCoin va XP yig'asiz",
      "🗺️ Atrof-muhit muammolarini xaritaga yuborasiz",
      "🎓 Eco Bilim testlari va viktorinalarida bellashasiz",
      "🏆 Maktablar va tumanlar chempionatida qatnashasiz",
      "🎁 EcoCoin evaziga Eco Bozor'dan sovg'alar olasiz",
      "🤖 Eco AI yordamchisi va do'stlarni taklif qilish tizimidan foydalanasiz",
      "",
      "👇 Boshlash uchun /start bosing yoki «ECO HERO» ilovasini oching!",
    ].join('\n'),
    uz: [
      "🌍 ECO HERO — O'zbekiston yoshlari va maktablari uchun rasmiy ekologik ekotizim!",
      "",
      "Bu bot orqali siz:",
      "✅ Ekologik missiyalarni bajarib EcoCoin va XP yig'asiz",
      "🗺️ Atrof-muhit muammolarini xaritaga yuborasiz",
      "🎓 Eco Bilim testlari va viktorinalarida bellashasiz",
      "🏆 Maktablar va tumanlar chempionatida qatnashasiz",
      "🎁 EcoCoin evaziga Eco Bozor'dan sovg'alar olasiz",
      "🤖 Eco AI yordamchisi va do'stlarni taklif qilish tizimidan foydalanasiz",
      "",
      "👇 Boshlash uchun /start bosing yoki «ECO HERO» ilovasini oching!",
    ].join('\n'),
    ru: [
      "🌍 ECO HERO — официальная молодежная эко-платформа Узбекистана!",
      "",
      "В этом боте доступно:",
      "✅ Экологические миссии с наградами EcoCoin и XP",
      "🗺️ Интерактивная карта экопроблем вашего района",
      "🎓 Викторины и тесты Eco Bilim",
      "🏆 Рейтинг и чемпионат школ и регионов",
      "🎁 Магазин призов Eco Bozor за EcoCoin",
      "🤖 ИИ-эколог и реферальная программа",
      "",
      "👇 Нажмите /start или откройте Mini App «ECO HERO»!",
    ].join('\n'),
    en: [
      "🌍 ECO HERO — Official youth ecology & green action platform in Uzbekistan!",
      "",
      "With this bot you can:",
      "✅ Complete eco missions and earn EcoCoin & XP",
      "🗺️ Report environmental issues on the live map",
      "🎓 Compete in Eco Bilim quizzes and science challenges",
      "🏆 Climb school & district sustainability leaderboards",
      "🎁 Redeem rewards in Eco Bozor",
      "🤖 Use Eco AI assistant & invite friends",
      "",
      "👇 Tap /start or open the «ECO HERO» Mini App!",
    ].join('\n'),
  },
  commands: [
    {
      command: 'start',
      description: 'ECO HERO ilovasini ochish',
      descriptionRu: 'Открыть приложение ECO HERO',
      descriptionEn: 'Launch ECO HERO Mini App',
    },
    {
      command: 'menu',
      description: 'Mini App menyusini ochish',
      descriptionRu: 'Открыть меню Mini App',
      descriptionEn: 'Open Mini App menu',
    },
    {
      command: 'tasks',
      description: 'Ekologik missiyalar va topshiriqlar',
      descriptionRu: 'Экологические миссии и задания',
      descriptionEn: 'Eco missions and daily tasks',
    },
    {
      command: 'report',
      description: 'Ekologik muammo xabar qilish',
      descriptionRu: 'Сообщить об экопроблеме',
      descriptionEn: 'Report an environmental issue',
    },
    {
      command: 'coins',
      description: "EcoCoin balansi va Eco Bozor sovg'alari",
      descriptionRu: 'Баланс EcoCoin и магазин подарков',
      descriptionEn: 'EcoCoin wallet & rewards store',
    },
    {
      command: 'rank',
      description: 'Maktablar va tumanlar reytingi',
      descriptionRu: 'Рейтинг школ и районов',
      descriptionEn: 'Schools & districts leaderboard',
    },
    {
      command: 'stats',
      description: 'Jonli ekologiya statistikasi',
      descriptionRu: 'Живая эко-статистика',
      descriptionEn: 'Live ecology statistics',
    },
    {
      command: 'invite',
      description: "Do'stni taklif qilib EcoCoin olish",
      descriptionRu: 'Пригласить друга и получить бонус',
      descriptionEn: 'Invite friends & earn bonus',
    },
    {
      command: 'profile',
      description: 'Mening profilim va ID kodim',
      descriptionRu: 'Мой профиль и ID код',
      descriptionEn: 'My profile and ID code',
    },
    {
      command: 'activity',
      description: 'Eko-faoliyat (foto/video) yuklash',
      descriptionRu: 'Загрузить эко-активность (фото/видео)',
      descriptionEn: 'Upload eco activity photo/video',
    },
    {
      command: 'web',
      description: 'Veb / PWA ilovasiga kirish havolasi',
      descriptionRu: 'Ссылка на веб-версию / PWA',
      descriptionEn: 'Open web / PWA link',
    },
    {
      command: 'link',
      description: 'Veb-hisobni Telegramga ulash',
      descriptionRu: 'Привязать веб-аккаунт к Telegram',
      descriptionEn: 'Link web account to Telegram',
    },
    {
      command: 'sync',
      description: 'Yagona xotira natijalarini sinxronlash',
      descriptionRu: 'Синхронизировать профиль',
      descriptionEn: 'Sync unified account stats',
    },
    {
      command: 'apply',
      description: 'Sardor / Eko-Elchi lavozimiga ariza',
      descriptionRu: 'Заявка на роль Эко-Посла или Лидера',
      descriptionEn: 'Apply for Eco Ambassador / Captain',
    },
    {
      command: 'help',
      description: "Barcha buyruqlar ro'yxati",
      descriptionRu: 'Список всех команд',
      descriptionEn: 'List all commands',
    },
    {
      command: 'cancel',
      description: 'Joriy amalni bekor qilish',
      descriptionRu: 'Отменить текущее действие',
      descriptionEn: 'Cancel current action',
    },
  ] as BotCommandEntry[],
  keywords: [
    'ECO HERO',
    'EcoHero Uzbekistan',
    'Ecoheros_bot',
    'ekologiya',
    'EcoCoin',
    'ekologik xarita',
    'maktablar reytingi',
    'Eco Bilim',
    'Eco Bozor',
    'Telegram Mini App',
    "O'zbekiston ekologiya",
    'daraxt ekish',
  ],
  category: 'Education & Environment',
  avatarPath: '/icon-512.png',
  coverPath: '/og-cover.jpg',
};

export function formatBotFatherCommandsText(): string {
  return BOT_PROFILE_SEO_PACK.commands
    .map(c => `${c.command} - ${c.description}`)
    .join('\n');
}

export const TOP_30_BOT_CATALOGS: BotCatalogDirectory[] = [
  // =====================================
  // 1–8: TELEGRAM MINI APP & EKOTIZIM KATALOGLARI
  // =====================================
  {
    id: 'tapps_center',
    rank: 1,
    name: 'Telegram Apps Center',
    group: 'mini_app',
    badge: 'Rasmiy Mini App',
    url: 'https://tapps.center/',
    submitUrl: 'https://tapps.center/',
    descriptionUz: 'Telegram Mini Apps rasmiy katalogi — asosiy sahifadan “Submit App” orqali ariza yuboriladi.',
    howToConnectUz: 'Bosh sahifadagi “Submit App” tugmasini bosing, bot username va Mini App URL ni kiriting.',
  },
  {
    id: 'tapps_bot',
    rank: 2,
    name: 'Telegram Apps Center Bot (@tapps_bot)',
    group: 'mini_app',
    badge: 'Telegram Bot',
    url: 'https://t.me/tapps_bot',
    submitUrl: 'https://t.me/tapps_bot',
    descriptionUz: 'Telegram ichida bevosita ishlaydigan rasmiy Mini App katalog boti.',
    howToConnectUz: 'Botni oching va “Submit Your App” bo‘limiga nusxalangan to‘plamni yuboring.',
    isTelegramBotLink: true,
  },
  {
    id: 'ton_app',
    rank: 3,
    name: 'TON Apps Store',
    group: 'mini_app',
    badge: 'Mini App Store',
    url: 'https://ton.app/',
    submitUrl: 'https://ton.app/',
    descriptionUz: 'Telegram Mini App va ilovalar uchun eng yirik xalqaro kataloglardan biri.',
    howToConnectUz: 'Saytdagi “List App / Submit” bo‘limi orqali ilovani qo‘shing.',
  },
  {
    id: 'ton_app_bot',
    rank: 4,
    name: 'TON App Center Bot (@TonAppCenterBot)',
    group: 'mini_app',
    badge: 'Telegram Bot',
    url: 'https://t.me/TonAppCenterBot',
    submitUrl: 'https://t.me/TonAppCenterBot',
    descriptionUz: 'Telegram ichidan turib Mini App arizasi yuboriladigan rasmiy katalog boti.',
    howToConnectUz: 'Botga /start yuboring va ilova ma’lumotlarini joylashtiring.',
    isTelegramBotLink: true,
  },
  {
    id: 'findmini_app',
    rank: 5,
    name: 'FindMiniApp',
    group: 'mini_app',
    badge: 'Mini App Top',
    url: 'https://findmini.app/',
    submitUrl: 'https://findmini.app/',
    descriptionUz: 'Global Telegram Mini App va botlar qidiruv katalogi.',
    howToConnectUz: 'Bosh sahifa menyusidagi “Add / Submit App” tugmasi orqali to‘plamni joylang.',
  },
  {
    id: 'telegram2_app',
    rank: 6,
    name: 'Telegram2.app Directory',
    group: 'mini_app',
    badge: 'Jonli Forma',
    url: 'https://telegram2.app/',
    submitUrl: 'https://telegram2.app/app-submition/',
    descriptionUz: 'Moderatorlar tomonidan tekshiriladigan ochiq Telegram Mini App va botlar katalogi.',
    howToConnectUz: 'To‘g‘ridan-to‘g‘ri ochiladigan forma orqali nom, havola va tavsifni yuboring.',
  },
  {
    id: 'botostore',
    rank: 7,
    name: 'Botostore',
    group: 'mini_app',
    badge: 'Bot & Mini App',
    url: 'https://botostore.com/',
    submitUrl: 'https://botostore.com/',
    descriptionUz: 'Telegram botlar, AI xizmatlar va Mini App ilovalari katalogi.',
    howToConnectUz: 'Saytning yuqori menyusidan bot qo‘shish bo‘limiga kiring.',
  },
  {
    id: 'product_hunt',
    rank: 8,
    name: 'Product Hunt',
    group: 'mini_app',
    badge: 'Global SEO',
    url: 'https://www.producthunt.com/',
    submitUrl: 'https://www.producthunt.com/',
    descriptionUz: 'Xalqaro obro‘li startap katalogi — Google qidiruvida tez ko‘tarilish beradi.',
    howToConnectUz: 'Hisobingiz bilan kirib “Submit” orqali ECO HERO ni e’lon qiling.',
  },

  // =====================================
  // 9–20: TELEGRAM BOT & KANAL KATALOGLARI
  // =====================================
  {
    id: 'tgstat',
    rank: 9,
    name: 'TGStat Uzbekistan',
    group: 'telegram_catalog',
    badge: '#1 UZ/MDH',
    url: 'https://uz.tgstat.com/',
    submitUrl: 'https://uz.tgstat.com/',
    descriptionUz: "O'zbekiston va MDHdagi #1 Telegram kanal va ekotizim qidiruv/tahlil katalogi.",
    howToConnectUz: 'Saytga Telegram orqali kirib “Kanal/guruh qo‘shish” tugmasini bosing.',
  },
  {
    id: 'tgstat_bot',
    rank: 10,
    name: 'TGStat Rasmiy Bot (@tg_analytics_bot)',
    group: 'telegram_catalog',
    badge: 'Telegram Bot',
    url: 'https://t.me/tg_analytics_bot',
    submitUrl: 'https://t.me/tg_analytics_bot',
    descriptionUz: 'TGStat katalogida kanal va ekotizimni tasdiqlovchi rasmiy Telegram bot.',
    howToConnectUz: '@Ecoheros_uz kanaliga admin qilib qo‘shsangiz TGStat indeksatsiyasi faollashadi.',
    isTelegramBotLink: true,
  },
  {
    id: 'telemetr',
    rank: 11,
    name: 'Telemetr',
    group: 'telegram_catalog',
    badge: 'Yirik Qidiruv',
    url: 'https://telemetr.me/',
    submitUrl: 'https://telemetr.me/',
    descriptionUz: 'Telegram bot va kanallar bo‘yicha kuchli qidiruv va statistika katalogi.',
    howToConnectUz: 'Saytda ro‘yxatdan o‘tib @Ecoheros_uz va @Ecoheros_bot ni qo‘shing.',
  },
  {
    id: 'toptelegrambots',
    rank: 12,
    name: 'TopTelegramBots',
    group: 'telegram_catalog',
    badge: 'Bot Reyting',
    url: 'https://toptelegrambots.com/',
    submitUrl: 'https://toptelegrambots.com/',
    descriptionUz: 'Bepul ariza va ovoz berishga ega faol Telegram botlar reyting katalogi.',
    howToConnectUz: 'Yuqori o‘ng burchakdagi “Add Your Bot” tugmasini bosing.',
  },
  {
    id: 'storebot',
    rank: 13,
    name: 'StoreBot Web (/add-bot)',
    group: 'telegram_catalog',
    badge: 'Bot Store',
    url: 'https://storebot.me/',
    submitUrl: 'https://storebot.me/add-bot',
    descriptionUz: 'Eng mashhur Telegram bot do‘konining to‘g‘ridan-to‘g‘ri bot qo‘shish sahifasi.',
    howToConnectUz: 'Ochilgan sahifadagi formaga bot username, toifa va tavsifni joylang.',
  },
  {
    id: 'storebot_tg',
    rank: 14,
    name: 'StoreBot Telegram (@StoreBot)',
    group: 'telegram_catalog',
    badge: 'Telegram Bot',
    url: 'https://t.me/StoreBot',
    submitUrl: 'https://t.me/StoreBot',
    descriptionUz: 'Telegram ichida ishlaydigan klassik bot qidiruv va qo‘shish boti.',
    howToConnectUz: 'Telegramda @StoreBot ni oching va /add buyrug‘ini bosing.',
    isTelegramBotLink: true,
  },
  {
    id: 'bots_for_telegram',
    rank: 15,
    name: 'BotsForTelegram',
    group: 'telegram_catalog',
    badge: 'Global Bot',
    url: 'https://botsfortelegram.com/',
    submitUrl: 'https://botsfortelegram.com/contact-us/',
    descriptionUz: 'Dunyo bo‘yicha ommabop Telegram botlar katalogi va aloqa/ariza formasi.',
    howToConnectUz: 'Aloqa/ariza formasiga nusxalangan bot to‘plamini yuboring.',
  },
  {
    id: 'bots_archive',
    rank: 16,
    name: 'Bots.Archive Web',
    group: 'telegram_catalog',
    badge: 'Ko‘p tilli',
    url: 'https://botsarchive.com/',
    submitUrl: 'https://botsarchive.com/',
    descriptionUz: 'Ko‘p tilli qidiruv va kategoriyalarga ega ochiq Telegram botlar arxivi.',
    howToConnectUz: 'Sayt orqali yoki @BotsArchiveBot yordamida botni ro‘yxatga kiriting.',
  },
  {
    id: 'bots_archive_tg',
    rank: 17,
    name: 'BotsArchive Bot (@BotsArchiveBot)',
    group: 'telegram_catalog',
    badge: 'Telegram Bot',
    url: 'https://t.me/BotsArchiveBot',
    submitUrl: 'https://t.me/BotsArchiveBot',
    descriptionUz: 'BotsArchive katalogiga to‘g‘ridan-to‘g‘ri Telegram ichidan bot qo‘shish boti.',
    howToConnectUz: 'Botni ishga tushiring va /add buyrug‘i bilan @Ecoheros_bot ni yuboring.',
    isTelegramBotLink: true,
  },
  {
    id: 'telegramchannels_me',
    rank: 18,
    name: 'TelegramChannels.me',
    group: 'telegram_catalog',
    badge: 'Katalog & SEO',
    url: 'https://telegramchannels.me/',
    submitUrl: 'https://telegramchannels.me/',
    descriptionUz: 'Google qidiruvida yaxshi ko‘rinadigan Telegram botlar va kanallar katalogi.',
    howToConnectUz: 'Bosh sahifadagi “Add” tugmasini bosib kanal va botni qo‘shing.',
  },
  {
    id: 'telegramic',
    rank: 19,
    name: 'Telegramic Bots',
    group: 'telegram_catalog',
    badge: 'Xalqaro SEO',
    url: 'https://telegramic.org/bots/',
    submitUrl: 'https://telegramic.org/bots/',
    descriptionUz: 'Bot tavsifi va teglarini Google/Bing qidiruviga tez chiqaruvchi katalog.',
    howToConnectUz: 'Katalog sahifasidagi “Add / Submit” havolasi orqali botni qo‘shing.',
  },
  {
    id: 'catalog_tlgrm_bot',
    rank: 20,
    name: 'Catalog TLGRM Bot (@catalogtlgrm_bot)',
    group: 'telegram_catalog',
    badge: 'Telegram Bot',
    url: 'https://t.me/catalogtlgrm_bot',
    submitUrl: 'https://t.me/catalogtlgrm_bot',
    descriptionUz: 'Telegram ichidagi ichki qidiruv katalog botlaridan biri.',
    howToConnectUz: 'Botni oching va katalogga qo‘shish bo‘limiga ma’lumot yuboring.',
    isTelegramBotLink: true,
  },

  // =====================================
  // 21–30: QIDIRUV TIZIMLARI VA GLOBAL APP KATALOGLARI
  // =====================================
  {
    id: 'bing_webmaster',
    rank: 21,
    name: 'Bing Webmaster & IndexNow',
    group: 'search_engine',
    badge: 'Avto API',
    url: 'https://www.bing.com/webmasters',
    submitUrl: 'https://www.bing.com/webmasters',
    descriptionUz: 'Bing, Microsoft Copilot, ChatGPT Search va DuckDuckGo qidiruvlariga tezkor indekslash.',
    howToConnectUz: 'Server IndexNow API orqali avtomatik ping yuboradi; Webmaster orqali sitemap ham ulash mumkin.',
    supportsAutoPing: true,
  },
  {
    id: 'yandex_webmaster',
    rank: 22,
    name: 'Yandex Webmaster & IndexNow',
    group: 'search_engine',
    badge: 'Avto API',
    url: 'https://webmaster.yandex.com/',
    submitUrl: 'https://webmaster.yandex.com/',
    descriptionUz: "O'zbekiston foydalanuvchilari uchun Yandex qidiruvida ECO HERO ni tezkor chiqarish.",
    howToConnectUz: 'Server Yandex IndexNow API ga avtomatik ping yuboradi; domenni Webmasterda tasdiqlash tavsiya etiladi.',
    supportsAutoPing: true,
  },
  {
    id: 'indexnow_global',
    rank: 23,
    name: 'IndexNow Global (Naver / Seznam / Yep)',
    group: 'search_engine',
    badge: 'Avto API',
    url: 'https://www.indexnow.org/',
    submitUrl: 'https://www.indexnow.org/',
    descriptionUz: 'Bir vaqtning o‘zida Bing, Yandex, Naver, Seznam va Yep qidiruv robotlariga avtomatik xabar berish.',
    howToConnectUz: 'Ochiq HTTPS domenda serverimiz kalit fayli orqali avtomatik JSON ping yuboradi.',
    supportsAutoPing: true,
  },
  {
    id: 'google_search_console',
    rank: 24,
    name: 'Google Search Console + WebSub',
    group: 'search_engine',
    badge: 'Google Indeks',
    url: 'https://search.google.com/search-console',
    submitUrl: 'https://search.google.com/search-console',
    descriptionUz: 'Google qidiruvida birinchi o‘rinlarda chiqish uchun rasmiy sitemap.xml va /feed.xml ulash.',
    howToConnectUz: 'Server Google WebSub (/feed.xml) ga ping yuboradi; domen egasi Search Consoleda /sitemap.xml ni ham tasdiqlashi kerak.',
  },
  {
    id: 'github_telegram_bot',
    rank: 25,
    name: 'GitHub Topics (telegram-bot)',
    group: 'search_engine',
    badge: 'Developer SEO',
    url: 'https://github.com/topics/telegram-bot',
    submitUrl: 'https://github.com/topics/telegram-bot',
    descriptionUz: 'Global dasturchilar va qidiruv robotlari muntazam indekslaydigan mashhur GitHub teg katalogi.',
    howToConnectUz: 'GitHub repozitoriyangiz bo‘lsa `telegram-bot` tegini va /bot havolasini qo‘shing.',
  },
  {
    id: 'github_telegram_miniapp',
    rank: 26,
    name: 'GitHub Topics (telegram-mini-app)',
    group: 'search_engine',
    badge: 'Mini App SEO',
    url: 'https://github.com/topics/telegram-mini-app',
    submitUrl: 'https://github.com/topics/telegram-mini-app',
    descriptionUz: 'Telegram Mini App ekotizimining global ochiq katalogi va kuchli backlink manbasi.',
    howToConnectUz: 'GitHub repozitoriyasiga `telegram-mini-app` mavzusini qo‘shing.',
  },
  {
    id: 'alternativeto',
    rank: 27,
    name: 'AlternativeTo',
    group: 'search_engine',
    badge: 'Yuqori SEO',
    url: 'https://alternativeto.net/',
    submitUrl: 'https://alternativeto.net/',
    descriptionUz: 'Google qidiruvida juda yuqori o‘rinda turuvchi xalqaro dastur va ilovalar katalogi.',
    howToConnectUz: 'Bepul hisob ochib “Add Application” orqali ECO HERO ni qo‘shing.',
  },
  {
    id: 'saashub',
    rank: 28,
    name: 'SaaSHub',
    group: 'search_engine',
    badge: 'Global Katalog',
    url: 'https://www.saashub.com/',
    submitUrl: 'https://www.saashub.com/',
    descriptionUz: 'Veb-platformalar va ekologik/ta’lim ilovalarini indekslovchi mashhur xalqaro katalog.',
    howToConnectUz: '“Submit a Product” tugmasi orqali tayyor tavsifni kiriting.',
  },
  {
    id: 'uneed',
    rank: 29,
    name: 'Uneed Best',
    group: 'mini_app',
    badge: 'Launchpad',
    url: 'https://www.uneed.best/',
    submitUrl: 'https://www.uneed.best/',
    descriptionUz: 'Yangi ilovalar va mini-dasturlar uchun bepul taqdimot va backlink katalogi.',
    howToConnectUz: '“Submit” tugmasi orqali bepul navbatga ECO HERO ni joylashtiring.',
  },
  {
    id: 'microlaunch',
    rank: 30,
    name: 'MicroLaunch',
    group: 'mini_app',
    badge: 'Bepul Taqdimot',
    url: 'https://microlaunch.net/',
    submitUrl: 'https://microlaunch.net/',
    descriptionUz: 'Veb-ilovalar va AI loyihalar uchun zamonaviy bepul katalog va reyting maydoni.',
    howToConnectUz: '“Submit product” tugmasidan foydalanib tayyor to‘plamni yuboring.',
  },
];

// Backward-compatible alias
export const TOP_20_BOT_CATALOGS = TOP_30_BOT_CATALOGS;

export function buildCatalogSubmissionText(
  catalog: BotCatalogDirectory,
  botUsername: string,
  publicUrl: string
): string {
  const cleanBot = (botUsername || BOT_PROFILE_SEO_PACK.defaultBotUsername).replace(/^@/, '');
  const cleanUrl = (publicUrl || '').replace(/\/+$/, '');
  const isRuCatalog = ['tgstat', 'tgstat_bot', 'telemetr', 'catalog_tlgrm_bot'].includes(catalog.id);
  const isEnCatalog = [
    'tapps_center',
    'tapps_bot',
    'ton_app',
    'ton_app_bot',
    'findmini_app',
    'telegram2_app',
    'telegramic',
    'bots_for_telegram',
    'toptelegrambots',
    'product_hunt',
    'github_telegram_bot',
    'github_telegram_miniapp',
    'alternativeto',
    'saashub',
    'uneed',
    'microlaunch',
  ].includes(catalog.id);

  const name = isRuCatalog
    ? BOT_PROFILE_SEO_PACK.name.ru
    : isEnCatalog
    ? BOT_PROFILE_SEO_PACK.name.en
    : BOT_PROFILE_SEO_PACK.name.uz;

  const shortText = isRuCatalog
    ? BOT_PROFILE_SEO_PACK.shortDescription.ru
    : isEnCatalog
    ? BOT_PROFILE_SEO_PACK.shortDescription.en
    : BOT_PROFILE_SEO_PACK.shortDescription.uz;

  const descText = isRuCatalog
    ? BOT_PROFILE_SEO_PACK.description.ru
    : isEnCatalog
    ? BOT_PROFILE_SEO_PACK.description.en
    : BOT_PROFILE_SEO_PACK.description.uz;

  return [
    `[${catalog.name} — Tayyor Katalog To'plami]`,
    `Nomi / Title: ${name}`,
    `Bot: @${cleanBot} (https://t.me/${cleanBot})`,
    `Mini App / Web URL: ${cleanUrl || `https://t.me/${cleanBot}`}`,
    cleanUrl ? `Bot Showcase Page: ${cleanUrl}/bot` : '',
    `Toifa / Category: ${BOT_PROFILE_SEO_PACK.category}`,
    `Qisqa tavsif (/setabouttext): ${shortText}`,
    ``,
    `To'liq tavsif (/setdescription):`,
    descText,
    ``,
    `Buyruqlar (/setcommands):`,
    formatBotFatherCommandsText(),
    ``,
    `Kalit so'zlar / Tags: ${BOT_PROFILE_SEO_PACK.keywords.join(', ')}`,
    cleanUrl ? `Sitemap: ${cleanUrl}/sitemap.xml` : '',
    cleanUrl ? `Avatar: ${cleanUrl}${BOT_PROFILE_SEO_PACK.avatarPath}` : '',
    cleanUrl ? `Cover: ${cleanUrl}${BOT_PROFILE_SEO_PACK.coverPath}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
