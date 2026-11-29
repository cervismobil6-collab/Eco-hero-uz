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

export const TOP_20_BOT_CATALOGS: BotCatalogDirectory[] = [
  {
    id: 'tapps_center',
    rank: 1,
    name: 'Telegram Apps Center',
    group: 'mini_app',
    badge: 'Rasmiy Mini App',
    url: 'https://tapps.center',
    submitUrl: 'https://tapps.center/submit',
    descriptionUz: 'Telegram Mini Apps rasmiy ekotizim katalogi — eng katta organik Mini App trafiki.',
    howToConnectUz: 'Submit tugmasi orqali bot username, veb URL, 512x512 ikonka va qisqa tavsifni yuboring.',
  },
  {
    id: 'findmini_app',
    rank: 2,
    name: 'FindMiniApp',
    group: 'mini_app',
    badge: 'Mini App Top',
    url: 'https://findmini.app',
    submitUrl: 'https://findmini.app/add',
    descriptionUz: 'Global Telegram Mini App qidiruv katalogi (Education / Utility toifalari).',
    howToConnectUz: 'Add Mini App sahifasida tayyorlangan to‘plamni joylashtiring.',
  },
  {
    id: 'tgstat',
    rank: 3,
    name: 'TGStat Uzbekistan',
    group: 'telegram_catalog',
    badge: '#1 UZ/MDH',
    url: 'https://uz.tgstat.com',
    submitUrl: 'https://uz.tgstat.com/add',
    descriptionUz: "O'zbekiston va MDHdagi #1 Telegram kanal va bot qidiruv/tahlil katalogi.",
    howToConnectUz: '@Ecoheros_uz kanali va @Ecoheros_bot havolasini qo‘shing.',
  },
  {
    id: 'telemetr',
    rank: 4,
    name: 'Telemetr',
    group: 'telegram_catalog',
    badge: 'Yirik Qidiruv',
    url: 'https://telemetr.me',
    submitUrl: 'https://telemetr.me',
    descriptionUz: 'Telegram bot va kanallar bo‘yicha kuchli qidiruv va statistika katalogi.',
    howToConnectUz: 'Saytda @Ecoheros_bot ni ro‘yxatga oling va kalit so‘zlarni kiriting.',
  },
  {
    id: 'tlgrm',
    rank: 5,
    name: 'Tlgrm Bot Directory',
    group: 'telegram_catalog',
    badge: 'Google TOP',
    url: 'https://tlgrm.eu/bots',
    submitUrl: 'https://tlgrm.eu/bots/add',
    descriptionUz: 'Google qidiruvida juda tez indekslanadigan mashhur Telegram bot katalogi.',
    howToConnectUz: 'Bot username (@Ecoheros_bot), toifa va tayyor tavsifni yuboring.',
  },
  {
    id: 'telegramic',
    rank: 6,
    name: 'Telegramic',
    group: 'telegram_catalog',
    badge: 'Xalqaro SEO',
    url: 'https://telegramic.org/bots/',
    submitUrl: 'https://telegramic.org/add/',
    descriptionUz: 'Bot tavsifi va teglarini Google/Bing qidiruviga tez chiqaruvchi katalog.',
    howToConnectUz: 'Add formaga bot username, inglizcha/o‘zbekcha tavsif va rasmni kiriting.',
  },
  {
    id: 'bots_for_telegram',
    rank: 7,
    name: 'BotsForTelegram',
    group: 'telegram_catalog',
    badge: 'Global Bot',
    url: 'https://botsfortelegram.com',
    submitUrl: 'https://botsfortelegram.com/submit-bot/',
    descriptionUz: 'Dunyo bo‘yicha eng ommabop Telegram botlar reytingi.',
    howToConnectUz: 'Submit Bot sahifasiga tayyor nusxalangan inglizcha/o‘zbekcha matnni joylang.',
  },
  {
    id: 'storebot',
    rank: 8,
    name: 'StoreBot',
    group: 'telegram_catalog',
    badge: 'Bot Store',
    url: 'https://storebot.me',
    submitUrl: 'https://storebot.me',
    descriptionUz: 'Foydalanuvchi baholari va sharhlari asosida qidiruvda chiqaruvchi bot do‘koni.',
    howToConnectUz: '@Ecoheros_bot kartasini qo‘shing va birinchi baholarni yig‘ing.',
  },
  {
    id: 'botlist',
    rank: 9,
    name: 'BotList',
    group: 'telegram_catalog',
    badge: 'App Store',
    url: 'https://botlist.co',
    submitUrl: 'https://botlist.co',
    descriptionUz: 'Chat-botlar va AI ilovalar uchun mashhur katalog ("App Store for Bots").',
    howToConnectUz: 'Telegram platformasini tanlab @Ecoheros_bot va Eco AI tavsifini yuboring.',
  },
  {
    id: 'bots_archive',
    rank: 10,
    name: 'Bots.Archive',
    group: 'telegram_catalog',
    badge: 'Ko‘p tilli',
    url: 'https://botsarchive.com',
    submitUrl: 'https://botsarchive.com',
    descriptionUz: 'Ko‘p tilli qidiruvga ega ochiq Telegram botlar katalogi.',
    howToConnectUz: '@BotsArchiveBot yoki veb-forma orqali @Ecoheros_bot ni qo‘shing.',
  },
  {
    id: 'botostore',
    rank: 11,
    name: 'Botostore',
    group: 'mini_app',
    badge: 'Bot & MiniApp',
    url: 'https://botostore.com',
    submitUrl: 'https://botostore.com',
    descriptionUz: 'Telegram botlar, Mini App va o‘yinlar katalogi.',
    howToConnectUz: 'Bot tavsifi, Mini App URL va buyruqlar ro‘yxatini joylashtiring.',
  },
  {
    id: 'telegram_club',
    rank: 12,
    name: 'Telegram-Club',
    group: 'telegram_catalog',
    badge: 'MDH Katalog',
    url: 'https://telegram-club.ru/bots',
    submitUrl: 'https://telegram-club.ru/add',
    descriptionUz: 'Rus va MDH auditoriyasiga qaratilgan yirik botlar katalogi.',
    howToConnectUz: 'Ruscha tayyor tavsif va @Ecoheros_bot havolasini qo‘shing.',
  },
  {
    id: 'protelegram',
    rank: 13,
    name: 'ProTelegram',
    group: 'telegram_catalog',
    badge: 'Yandex TOP',
    url: 'https://protelegram.ru/bots',
    submitUrl: 'https://protelegram.ru',
    descriptionUz: 'Yandex qidiruvida yuqori o‘rinda turuvchi Telegram katalogi.',
    howToConnectUz: 'Bot kartasini ta’lim va ekologiya bo‘limiga qo‘shing.',
  },
  {
    id: 'toptelegram',
    rank: 14,
    name: 'TopTelegram',
    group: 'telegram_catalog',
    badge: 'Bot Reyting',
    url: 'https://toptelegram.ru',
    submitUrl: 'https://toptelegram.ru',
    descriptionUz: 'Kategoriyalar bo‘yicha tez qidiruv beruvchi Telegram botlar ro‘yxati.',
    howToConnectUz: 'Bot nomi, @Ecoheros_bot va kalit so‘zlarni kiriting.',
  },
  {
    id: 'uztelegram',
    rank: 15,
    name: "UZTelegram Katalog",
    group: 'telegram_catalog',
    badge: "O'zbekiston",
    url: 'https://t.me/uztelegram',
    submitUrl: 'https://t.me/uztelegram',
    descriptionUz: "O'zbekistonlik foydalanuvchilar orasida eng mashhur mahalliy katalog.",
    howToConnectUz: 'Mahalliy adminlarga tayyor o‘zbekcha tavsif + bannerni yuboring.',
  },
  {
    id: 'google_search_console',
    rank: 16,
    name: 'Google Search Console',
    group: 'search_engine',
    badge: 'Google Indeks',
    url: 'https://search.google.com/search-console',
    submitUrl: 'https://search.google.com/search-console',
    descriptionUz: 'Google qidiruvida birinchi sahifada chiqish uchun rasmiy sitemap.xml ulash.',
    howToConnectUz: 'Domenni tasdiqlab /sitemap.xml havolasini yuboring.',
  },
  {
    id: 'yandex_webmaster',
    rank: 17,
    name: 'Yandex Webmaster',
    group: 'search_engine',
    badge: 'Yandex Indeks',
    url: 'https://webmaster.yandex.com',
    submitUrl: 'https://webmaster.yandex.com',
    descriptionUz: "O'zbekistondagi Yandex qidiruvida ECO HERO va botni tezkor chiqarish.",
    howToConnectUz: '/sitemap.xml va /api/bot/catalog-metadata manzillarini indekslashga bering.',
  },
  {
    id: 'bing_webmaster',
    rank: 18,
    name: 'Bing Webmaster & IndexNow',
    group: 'search_engine',
    badge: 'Bing + AI',
    url: 'https://www.bing.com/webmasters',
    submitUrl: 'https://www.bing.com/webmasters',
    descriptionUz: 'Bing, DuckDuckGo va Copilot qidiruvlariga tezkor kiritish.',
    howToConnectUz: 'Google Search Console orqali 1 klikda import qiling yoki /sitemap.xml qo‘shing.',
  },
  {
    id: 'product_hunt',
    rank: 19,
    name: 'Product Hunt',
    group: 'mini_app',
    badge: 'Global SEO',
    url: 'https://www.producthunt.com',
    submitUrl: 'https://www.producthunt.com/posts/new',
    descriptionUz: 'Kuchli xalqaro backlink va Google qidiruvida tezkor obro‘ oshirish.',
    howToConnectUz: 'ECO HERO Mini App va Web ilovasini «Climate / EdTech» toifasida joylang.',
  },
  {
    id: 'github_topics',
    rank: 20,
    name: 'Awesome Telegram Bots / GitHub',
    group: 'search_engine',
    badge: 'Developer SEO',
    url: 'https://github.com/topics/telegram-bot',
    submitUrl: 'https://github.com/topics/telegram-mini-app',
    descriptionUz: 'Global dasturchilar va qidiruv robotlari indekslaydigan ochiq katalog.',
    howToConnectUz: 'telegram-bot, telegram-mini-app, ecology-uzbekistan teglari bilan e’lon qiling.',
  },
];

export function buildCatalogSubmissionText(
  catalog: BotCatalogDirectory,
  botUsername: string,
  publicUrl: string
): string {
  const cleanBot = (botUsername || BOT_PROFILE_SEO_PACK.defaultBotUsername).replace(/^@/, '');
  const cleanUrl = (publicUrl || '').replace(/\/+$/, '');
  const isRuCatalog = ['tgstat', 'telemetr', 'telegram_club', 'protelegram', 'toptelegram'].includes(
    catalog.id
  );
  const isEnCatalog = [
    'tapps_center',
    'findmini_app',
    'telegramic',
    'bots_for_telegram',
    'botlist',
    'product_hunt',
    'github_topics',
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
