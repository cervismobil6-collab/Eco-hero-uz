import {
  NationalPatternId,
  SiteLanguage,
  SiteSettingsConfig,
  SiteThemeColors,
  SiteThemeId,
} from '../types/eco';

export interface NationalThemePreset {
  id: SiteThemeId;
  name: Record<SiteLanguage, string>;
  description: Record<SiteLanguage, string>;
  swatches: [string, string, string];
  defaultPattern: NationalPatternId;
  light: SiteThemeColors & { muted: string; border: string; accentSoft: string };
  dark: SiteThemeColors & { muted: string; border: string; accentSoft: string };
}

export const NATIONAL_THEME_PRESETS: Record<SiteThemeId, NationalThemePreset> = {
  default: {
    id: 'default',
    name: {
      uz: 'Tabiat Ranglari (5-Rang)',
      ru: 'Природный Контраст',
      en: 'Earth, Forest & Crimson',
    },
    description: {
      uz: "Qora, jigarrang, qizg'ish, yashil va oq ranglar uyg'unligi",
      ru: 'Графитовый, коричневый, терракотовый, зелёный и белый',
      en: 'Charcoal, earth brown, terracotta, forest green & crisp white',
    },
    swatches: ['#1C1917', '#B84233', '#2D6A42'],
    defaultPattern: 'atlas',
    light: {
      primary: '#2D6A42',
      secondary: '#B84233',
      background: '#1E1916',
      surface: '#FFFFFF',
      button: '#2D6A42',
      buttonText: '#FFFFFF',
      text: '#1C1917',
      muted: '#5C554E',
      border: 'rgba(109, 68, 43, 0.24)',
      accentSoft: 'rgba(45, 106, 66, 0.14)',
    },
    dark: {
      primary: '#2D6A42',
      secondary: '#B84233',
      background: '#1A1614',
      surface: '#FAF7F2',
      button: '#2D6A42',
      buttonText: '#FFFFFF',
      text: '#1C1917',
      muted: '#5C554E',
      border: 'rgba(109, 68, 43, 0.28)',
      accentSoft: 'rgba(45, 106, 66, 0.16)',
    },
  },
  samarqand: {
    id: 'samarqand',
    name: {
      uz: 'Samarqand',
      ru: 'Самарканд',
      en: 'Samarkand',
    },
    description: {
      uz: "Zumrad ko'k va zarhallangan oltin uyg'unligi",
      ru: 'Бирюзовая майолика и тёплое золото',
      en: 'Turquoise glaze & warm gold',
    },
    swatches: ['#0D9488', '#D4A017', '#F2F9F8'],
    defaultPattern: 'girih',
    light: {
      primary: '#0F766E',
      secondary: '#B4820A',
      background: '#F2F9F8',
      surface: '#FFFFFF',
      button: '#0F766E',
      buttonText: '#FFFFFF',
      text: '#0F172A',
      muted: '#475569',
      border: 'rgba(15, 118, 110, 0.18)',
      accentSoft: 'rgba(212, 160, 23, 0.12)',
    },
    dark: {
      primary: '#2DD4BF',
      secondary: '#EAB308',
      background: '#051517',
      surface: '#0A2124',
      button: '#2DD4BF',
      buttonText: '#041415',
      text: '#F0FDFA',
      muted: '#99F6E4',
      border: 'rgba(45, 212, 191, 0.22)',
      accentSoft: 'rgba(234, 179, 8, 0.14)',
    },
  },
  registon: {
    id: 'registon',
    name: {
      uz: 'Registon',
      ru: 'Регистан',
      en: 'Registan',
    },
    description: {
      uz: "Lojuvard ko'k va tarixiy sariq naqshlar",
      ru: 'Лазурный синий и золотистые узоры',
      en: 'Cobalt blue & sunlit ochre',
    },
    swatches: ['#1D4ED8', '#EAB308', '#F3F6FC'],
    defaultPattern: 'girih',
    light: {
      primary: '#1D4ED8',
      secondary: '#CA8A04',
      background: '#F3F6FC',
      surface: '#FFFFFF',
      button: '#1D4ED8',
      buttonText: '#FFFFFF',
      text: '#0F172A',
      muted: '#475569',
      border: 'rgba(29, 78, 216, 0.18)',
      accentSoft: 'rgba(234, 179, 8, 0.14)',
    },
    dark: {
      primary: '#60A5FA',
      secondary: '#FACC15',
      background: '#070E1F',
      surface: '#0E1933',
      button: '#FACC15',
      buttonText: '#091124',
      text: '#EFF6FF',
      muted: '#93C5FD',
      border: 'rgba(96, 165, 250, 0.22)',
      accentSoft: 'rgba(250, 204, 21, 0.14)',
    },
  },
  paxta: {
    id: 'paxta',
    name: {
      uz: 'Paxta',
      ru: 'Хлопок',
      en: 'Cotton Blossom',
    },
    description: {
      uz: 'Oq chanoq, yashil barg va qizil lola rangi',
      ru: 'Белый хлопок, зелёный лист и алый акцент',
      en: 'Crisp white, leaf green & crimson',
    },
    swatches: ['#FFFFFF', '#16A34A', '#DC2626'],
    defaultPattern: 'atlas',
    light: {
      primary: '#16A34A',
      secondary: '#DC2626',
      background: '#FAFAFA',
      surface: '#FFFFFF',
      button: '#16A34A',
      buttonText: '#FFFFFF',
      text: '#111827',
      muted: '#4B5563',
      border: 'rgba(22, 163, 74, 0.18)',
      accentSoft: 'rgba(220, 38, 38, 0.10)',
    },
    dark: {
      primary: '#4ADE80',
      secondary: '#F87171',
      background: '#0B120E',
      surface: '#121E17',
      button: '#4ADE80',
      buttonText: '#07140C',
      text: '#F9FAFB',
      muted: '#CBD5E1',
      border: 'rgba(74, 222, 128, 0.20)',
      accentSoft: 'rgba(248, 113, 113, 0.14)',
    },
  },
  atirgul: {
    id: 'atirgul',
    name: {
      uz: 'Atirgul',
      ru: 'Роза',
      en: 'Crimson Rose',
    },
    description: {
      uz: "To'q qizil anor va iliq krem ohanglari",
      ru: 'Глубокий гранат и тёплый кремовый',
      en: 'Deep rosewood & warm cream',
    },
    swatches: ['#9F1239', '#FFF7ED', '#D97706'],
    defaultPattern: 'kosa_gul',
    light: {
      primary: '#9F1239',
      secondary: '#B45309',
      background: '#FDF7F4',
      surface: '#FFFFFF',
      button: '#9F1239',
      buttonText: '#FFFFFF',
      text: '#271418',
      muted: '#6B4E55',
      border: 'rgba(159, 18, 57, 0.16)',
      accentSoft: 'rgba(159, 18, 57, 0.09)',
    },
    dark: {
      primary: '#FB7185',
      secondary: '#FBBF24',
      background: '#18090E',
      surface: '#241017',
      button: '#FB7185',
      buttonText: '#1D080E',
      text: '#FFF1F2',
      muted: '#FDA4AF',
      border: 'rgba(251, 113, 133, 0.22)',
      accentSoft: 'rgba(251, 113, 133, 0.14)',
    },
  },
  tog: {
    id: 'tog',
    name: {
      uz: "Tog'",
      ru: 'Горы',
      en: 'Mountain Mist',
    },
    description: {
      uz: "Chimyon tog'lari kulrang-ko'k va qor oqi",
      ru: 'Горный серо-синий и снежно-белый',
      en: 'Alpine slate blue & snow white',
    },
    swatches: ['#334155', '#0284C7', '#F8FAFC'],
    defaultPattern: 'ikat',
    light: {
      primary: '#0369A1',
      secondary: '#475569',
      background: '#F4F7FA',
      surface: '#FFFFFF',
      button: '#0369A1',
      buttonText: '#FFFFFF',
      text: '#0F172A',
      muted: '#475569',
      border: 'rgba(51, 65, 85, 0.16)',
      accentSoft: 'rgba(3, 105, 161, 0.10)',
    },
    dark: {
      primary: '#38BDF8',
      secondary: '#94A3B8',
      background: '#0B1219',
      surface: '#131E29',
      button: '#38BDF8',
      buttonText: '#08131D',
      text: '#F8FAFC',
      muted: '#94A3B8',
      border: 'rgba(56, 189, 248, 0.22)',
      accentSoft: 'rgba(56, 189, 248, 0.12)',
    },
  },
  quyosh: {
    id: 'quyosh',
    name: {
      uz: 'Quyosh',
      ru: 'Солнце',
      en: 'Warm Sun',
    },
    description: {
      uz: "To'q sariq o'rik va iliq jigarrang",
      ru: 'Тёплый абрикосовый и терракота',
      en: 'Apricot amber & rich earth brown',
    },
    swatches: ['#C2410C', '#78350F', '#FFFBF5'],
    defaultPattern: 'ikat',
    light: {
      primary: '#C2410C',
      secondary: '#78350F',
      background: '#FFFBF5',
      surface: '#FFFFFF',
      button: '#C2410C',
      buttonText: '#FFFFFF',
      text: '#29180D',
      muted: '#6D4C37',
      border: 'rgba(194, 65, 12, 0.16)',
      accentSoft: 'rgba(194, 65, 12, 0.10)',
    },
    dark: {
      primary: '#FB923C',
      secondary: '#FBBF24',
      background: '#170E07',
      surface: '#24160C',
      button: '#FB923C',
      buttonText: '#1B0E05',
      text: '#FFF7ED',
      muted: '#FDBA74',
      border: 'rgba(251, 146, 60, 0.22)',
      accentSoft: 'rgba(251, 146, 60, 0.14)',
    },
  },
};

export const NATIONAL_PATTERN_OPTIONS: {
  id: NationalPatternId;
  label: Record<SiteLanguage, string>;
  hint: Record<SiteLanguage, string>;
}[] = [
  {
    id: 'none',
    label: { uz: "Naqshsiz", ru: 'Без узора', en: 'No pattern' },
    hint: { uz: 'Silliq toza fon', ru: 'Чистый гладкий фон', en: 'Clean solid background' },
  },
  {
    id: 'atlas',
    label: { uz: 'Atlas', ru: 'Атлас', en: 'Atlas' },
    hint: { uz: "Marg'ilon xonatlas to'lqini", ru: 'Традиционные волны атласа', en: 'Margilan silk wave motif' },
  },
  {
    id: 'ikat',
    label: { uz: 'Ikat (Abrbandi)', ru: 'Икат', en: 'Ikat' },
    hint: { uz: 'Yengil romb va tolali chiziqlar', ru: 'Геометрический тканый орнамент', en: 'Woven diamond ornament' },
  },
  {
    id: 'kosa_gul',
    label: { uz: 'Kosa-gul', ru: 'Коса-гуль', en: 'Kosa-gul' },
    hint: { uz: 'Rishton sopol gullari', ru: 'Цветочный узор керамики', en: 'Rishtan ceramic floral motif' },
  },
  {
    id: 'girih',
    label: { uz: 'Girih', ru: 'Гирих', en: 'Girih' },
    hint: { uz: 'Samarqand sakkiz qirrali yulduzi', ru: 'Восьмиконечная геометрия', en: 'Samarkand architectural geometry' },
  },
];

export function getNationalGreeting(lang: SiteLanguage = 'uz', date = new Date()): {
  greeting: string;
  subtitle: string;
  period: 'morning' | 'day' | 'evening';
} {
  // Use Tashkent time offset if local looks like UTC, otherwise local clock
  const localHour = date.getHours();
  const hour = localHour;
  if (hour >= 5 && hour < 12) {
    return {
      period: 'morning',
      greeting: lang === 'ru' ? 'Доброе утро' : lang === 'en' ? 'Good morning' : 'Xayrli tong',
      subtitle:
        lang === 'ru'
          ? 'Начнём день с доброго дела для природы'
          : lang === 'en'
          ? 'Start the day with a small step for nature'
          : "Yangi kunni tabiatga ezgu ish bilan boshlaylik",
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      period: 'day',
      greeting: lang === 'ru' ? 'Добрый день' : lang === 'en' ? 'Good afternoon' : 'Xayrli kun',
      subtitle:
        lang === 'ru'
          ? 'Одно дерево сегодня — тень для будущих поколений'
          : lang === 'en'
          ? 'One sapling today, lasting shade tomorrow'
          : "Bir tup ko'chat, bir avlod fayzi",
    };
  }
  return {
    period: 'evening',
    greeting: lang === 'ru' ? 'Добрый вечер' : lang === 'en' ? 'Good evening' : 'Xayrli kech',
    subtitle:
      lang === 'ru'
        ? 'Чистый двор и бережное отношение — залог здорового будущего'
        : lang === 'en'
        ? 'A clean neighborhood shapes a healthier tomorrow'
        : "Toza hudud — sog'lom kelajak",
  };
}

export function resolveActivePalette(
  siteSettings: SiteSettingsConfig,
  colorMode: 'light' | 'dark',
  userThemeId?: SiteThemeId | null
) {
  const allowOverride = siteSettings.theme?.allowUserThemeOverride !== false;
  const presetId: SiteThemeId =
    allowOverride && userThemeId && NATIONAL_THEME_PRESETS[userThemeId]
      ? userThemeId
      : NATIONAL_THEME_PRESETS[siteSettings.theme?.activePresetId]
      ? siteSettings.theme.activePresetId
      : 'default';

  const preset = NATIONAL_THEME_PRESETS[presetId] || NATIONAL_THEME_PRESETS.default;
  const base = colorMode === 'dark' ? preset.dark : preset.light;
  const usingCustomColors =
    !allowOverride || !userThemeId || userThemeId === siteSettings.theme?.activePresetId;
  const custom = usingCustomColors ? siteSettings.theme?.customColors || {} : {};

  const sanitizeHex = (v: unknown, fallback: string) =>
    typeof v === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v.trim())
      ? v.trim()
      : fallback;

  return {
    presetId,
    preset,
    colors: {
      primary: sanitizeHex(custom.primary, base.primary),
      secondary: sanitizeHex(custom.secondary, base.secondary),
      background: colorMode === 'dark' ? base.background : sanitizeHex(custom.background, base.background),
      surface: colorMode === 'dark' ? base.surface : sanitizeHex(custom.surface, base.surface),
      button: sanitizeHex(custom.button, base.button),
      buttonText: sanitizeHex(custom.buttonText, base.buttonText),
      text: colorMode === 'dark' ? base.text : sanitizeHex(custom.text, base.text),
      muted: base.muted,
      border: base.border,
      accentSoft: base.accentSoft,
    },
  };
}

export function applySiteThemeToDocument(
  siteSettings: SiteSettingsConfig,
  colorMode: 'light' | 'dark',
  userThemeId?: SiteThemeId | null
): SiteThemeId {
  const { presetId, colors } = resolveActivePalette(siteSettings, colorMode, userThemeId);
  if (typeof document === 'undefined') return presetId;

  const root = document.documentElement;
  root.dataset.ecoTheme = presetId;
  root.style.setProperty('--eco-primary', colors.primary);
  root.style.setProperty('--eco-secondary', colors.secondary);
  root.style.setProperty('--eco-accent', colors.primary);
  root.style.setProperty('--eco-void', colors.background);
  root.style.setProperty('--eco-canopy', colors.surface);
  root.style.setProperty('--eco-surface', colors.surface);
  root.style.setProperty('--eco-button', colors.button);
  root.style.setProperty('--eco-button-text', colors.buttonText);
  root.style.setProperty('--eco-text', colors.text);
  root.style.setProperty('--eco-muted', colors.muted);
  root.style.setProperty('--eco-border', colors.border);
  root.style.setProperty('--eco-accent-soft', colors.accentSoft);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', colorMode === 'dark' ? colors.background : colors.primary);
  }

  const appTitle = siteSettings.brand?.appName?.trim();
  const appSub = siteSettings.brand?.appSubtitle?.trim();
  if (appTitle) {
    document.title = appSub ? `${appTitle} — ${appSub}` : appTitle;
  }

  const fav = siteSettings.images?.faviconUrl?.trim();
  if (fav && (/^(https?:\/\/|\/uploads\/|\/assets\/|\/favicon)/i.test(fav))) {
    const iconLink = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
    if (iconLink && iconLink.getAttribute('href') !== fav) {
      iconLink.setAttribute('href', fav);
    }
  }

  return presetId;
}
