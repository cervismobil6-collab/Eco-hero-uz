import React, { useState, useEffect, useMemo } from 'react';
import {
  Palette,
  Image as ImageIcon,
  LayoutGrid,
  Type,
  Upload,
  RotateCcw,
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Check,
  Search,
  Sparkles,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import {
  SiteSettingsConfig,
  SiteLanguage,
  SiteThemeId,
  NationalPatternId,
  SiteHomeCardConfig,
} from '../../types/eco';
import {
  DEFAULT_SITE_IMAGES,
  DEFAULT_SITE_SETTINGS,
  SITE_IMAGE_SLOTS,
  SiteImageSlotMeta,
  mergeSiteSettings,
} from '../../config/siteSettingsDefaults';
import { NATIONAL_THEME_PRESETS, NATIONAL_PATTERN_OPTIONS } from '../../config/themes';
import { DEFAULT_TRANSLATIONS, TRANSLATION_KEY_META } from '../../i18n/translations';
import { resolveMediaUrl } from '../../utils/api';

type AdminDesignTab = 'images' | 'themes' | 'cards' | 'texts';

const TARGET_TAB_OPTIONS = [
  { value: 'rating', label: 'Reyting va musobaqalar (/rating)' },
  { value: 'eco_bilim', label: 'Eco Bilim testlari (/eco_bilim)' },
  { value: 'missions', label: 'Missiyalar (/missions)' },
  { value: 'shop', label: 'Eco Bozor (/shop)' },
  { value: 'map', label: 'Eko Xarita (/map)' },
  { value: 'media', label: 'Eko-Media (/media)' },
  { value: 'ai', label: 'Eco AI (/ai)' },
  { value: 'partners', label: 'Hamkorlar (/partners)' },
  { value: 'referral', label: 'Takliflar (/referral)' },
  { value: 'admin', label: 'Kabinet (/admin)' },
  { value: 'home', label: 'Bosh sahifa (/)' },
];

const GROUP_LABELS: Record<SiteImageSlotMeta['group'] | 'all', string> = {
  all: 'Barcha rasmlar',
  brand_bot: 'Brend va Telegram Bot',
  home: 'Bosh sahifa',
  missions_subjects: 'Missiyalar va fanlar',
  shop_ads: "Do'kon va reklama",
  cabinets_schools: 'Kabinet va maktablar',
};

export const SiteDesignContentPanel: React.FC = () => {
  const {
    siteSettings,
    updateSiteSettings,
    resetSiteSettings,
    uploadMediaFile,
    shopItems,
    updateShopItem,
    ecoMissions,
    updateMission,
    homePosts,
    updateHomePost,
    ecoAds,
    updateEcoAd,
    showNotification,
  } = useEco();

  const [subTab, setSubTab] = useState<AdminDesignTab>('images');
  const [draft, setDraft] = useState<SiteSettingsConfig>(() => mergeSiteSettings(siteSettings));
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const [imageGroupFilter, setImageGroupFilter] = useState<SiteImageSlotMeta['group'] | 'all'>('all');
  const [textLang, setTextLang] = useState<SiteLanguage>('uz');
  const [textCategory, setTextCategory] = useState<string>('all');
  const [textSearch, setTextSearch] = useState('');
  const [entityImageType, setEntityImageType] = useState<'shop' | 'missions' | 'posts' | 'ads'>('shop');

  useEffect(() => {
    setDraft(mergeSiteSettings(siteSettings));
  }, [siteSettings]);

  const hasChanges = useMemo(() => {
    return JSON.stringify(draft) !== JSON.stringify(mergeSiteSettings(siteSettings));
  }, [draft, siteSettings]);

  const handleSave = async () => {
    setSaving(true);
    const res = await updateSiteSettings(draft);
    setSaving(false);
    if (!res.success) {
      showNotification(res.error || 'Sozlamalarni saqlab bo‘lmadi', 'warning');
    }
  };

  const handleReset = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 5000);
      return;
    }
    setConfirmReset(false);
    setResetting(true);
    const res = await resetSiteSettings();
    setResetting(false);
    if (res.success && res.settings) {
      setDraft(mergeSiteSettings(res.settings));
    } else if (!res.success) {
      showNotification(res.error || 'Qayta tiklashda xatolik yuz berdi', 'warning');
    }
  };

  const handleSlotUpload = async (slotKey: string, file: File) => {
    setUploadingKey(slotKey);
    try {
      const uploaded = await uploadMediaFile(file, file.name);
      if (!uploaded.success || !uploaded.url) {
        showNotification(uploaded.error || 'Rasm yuklanmadi', 'warning');
        return;
      }
      setDraft((prev) => ({
        ...prev,
        images: {
          ...prev.images,
          [slotKey]: uploaded.url!,
        },
      }));
      showNotification('Rasm /data/uploads ga saqlandi. "Saqlash" tugmasini bosing.', 'success');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleCardImageUpload = async (cardId: string, file: File) => {
    setUploadingKey(`card_${cardId}`);
    try {
      const uploaded = await uploadMediaFile(file, file.name);
      if (!uploaded.success || !uploaded.url) {
        showNotification(uploaded.error || 'Karta rasmi yuklanmadi', 'warning');
        return;
      }
      setDraft((prev) => ({
        ...prev,
        homeCards: prev.homeCards.map((c) => (c.id === cardId ? { ...c, imageUrl: uploaded.url! } : c)),
      }));
      showNotification('Karta rasmi yuklandi', 'success');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleEntityImageUpload = async (
    kind: 'shop' | 'missions' | 'posts' | 'ads',
    itemId: string,
    file: File
  ) => {
    const key = `${kind}_${itemId}`;
    setUploadingKey(key);
    try {
      const uploaded = await uploadMediaFile(file, file.name);
      if (!uploaded.success || !uploaded.url) {
        showNotification(uploaded.error || 'Rasm yuklanmadi', 'warning');
        return;
      }
      const nextUrl = uploaded.url;
      if (kind === 'shop') {
        await updateShopItem(itemId, { imageUrl: nextUrl });
      } else if (kind === 'missions') {
        await updateMission(itemId, { imageUrl: nextUrl });
      } else if (kind === 'posts') {
        await updateHomePost(itemId, { imageUrl: nextUrl });
      } else if (kind === 'ads') {
        await updateEcoAd(itemId, { imageUrl: nextUrl });
      }
      showNotification('Rasm muvaffaqiyatli yangilandi!', 'success');
    } finally {
      setUploadingKey(null);
    }
  };

  const filteredSlots = useMemo(() => {
    if (imageGroupFilter === 'all') return SITE_IMAGE_SLOTS;
    return SITE_IMAGE_SLOTS.filter((s) => s.group === imageGroupFilter);
  }, [imageGroupFilter]);

  const filteredTextKeys = useMemo(() => {
    const q = textSearch.trim().toLowerCase();
    return TRANSLATION_KEY_META.filter((item) => {
      if (textCategory !== 'all' && item.category !== textCategory) return false;
      if (!q) return true;
      const defaultVal = (DEFAULT_TRANSLATIONS[textLang][item.key] || '').toLowerCase();
      const customVal = (draft.texts?.[textLang]?.[item.key] || '').toLowerCase();
      return (
        item.label.toLowerCase().includes(q) ||
        item.key.toLowerCase().includes(q) ||
        defaultVal.includes(q) ||
        customVal.includes(q)
      );
    });
  }, [textCategory, textSearch, textLang, draft.texts]);

  const sortedCards = useMemo(() => {
    return [...draft.homeCards].sort((a, b) => a.order - b.order);
  }, [draft.homeCards]);

  const moveCard = (cardId: string, dir: -1 | 1) => {
    const ordered = [...sortedCards];
    const idx = ordered.findIndex((c) => c.id === cardId);
    const nextIdx = idx + dir;
    if (idx < 0 || nextIdx < 0 || nextIdx >= ordered.length) return;
    [ordered[idx], ordered[nextIdx]] = [ordered[nextIdx], ordered[idx]];
    setDraft((prev) => ({
      ...prev,
      homeCards: ordered.map((c, i) => ({ ...c, order: i })),
    }));
  };

  const addHomeCard = () => {
    const id = `card_${Date.now().toString(36)}`;
    const nextCard: SiteHomeCardConfig = {
      id,
      title: { uz: 'Yangi bo‘lim', ru: 'Новый раздел', en: 'New section' },
      subtitle: { uz: 'Qisqacha izoh', ru: 'Краткое описание', en: 'Short description' },
      actionLabel: { uz: 'Ochish', ru: 'Открыть', en: 'Open' },
      imageUrl: '/assets/eco/eco_forest.jpg',
      targetTab: 'missions',
      visible: true,
      order: sortedCards.length,
    };
    setDraft((prev) => ({
      ...prev,
      homeCards: [...prev.homeCards, nextCard],
    }));
  };

  const selectThemePreset = (presetId: SiteThemeId) => {
    const preset = NATIONAL_THEME_PRESETS[presetId];
    setDraft((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        activePresetId: presetId,
        nationalPattern: preset?.defaultPattern || prev.theme.nationalPattern,
        customColors: {},
      },
    }));
  };

  return (
    <div className="space-y-5">
      {/* Top Header & Save Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1D15] border border-slate-200 dark:border-emerald-500/20 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <Palette className="w-4 h-4" />
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Dizayn va kontent
            </h2>
            {hasChanges && (
              <span className="px-2 py-0.5 text-[11px] font-bold rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                Saqlanmagan o‘zgarishlar
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Rasmlar, logotip, rang mavzulari, bosh sahifa kartalari va matnlarni kodga tegmasdan jonli boshqaring.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting || saving}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              confirmReset
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            {resetting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
            {confirmReset ? 'Tasdiqlash: Standartga qaytarish' : 'Standart holatga qaytarish'}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2.5 rounded-xl text-xs font-bold eco-btn-primary inline-flex items-center gap-1.5 border border-black/10 hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'images' as const, label: 'Rasmlar va media', icon: ImageIcon },
          { id: 'themes' as const, label: 'Mavzu va ranglar', icon: Palette },
          { id: 'cards' as const, label: 'Bosh sahifa kartalari', icon: LayoutGrid },
          { id: 'texts' as const, label: 'Matnlar (UZ / RU / EN)', icon: Type },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                active
                  ? 'eco-btn-primary border-transparent'
                  : 'bg-white dark:bg-[#0B1D15] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-emerald-500/20 hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: IMAGES & MEDIA */}
      {subTab === 'images' && (
        <div className="space-y-6">
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1D15] border border-slate-200 dark:border-emerald-500/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Ilova va Botning asosiy rasmlari
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Yuklangan barcha rasmlar serverning /data/uploads papkasiga saqlanadi va barcha qurilmalarda ko‘rinadi.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(GROUP_LABELS) as (SiteImageSlotMeta['group'] | 'all')[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setImageGroupFilter(g)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      imageGroupFilter === g
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {GROUP_LABELS[g]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredSlots.map((slot) => {
                const currentVal = draft.images?.[slot.key] ?? slot.defaultUrl;
                const previewSrc = currentVal ? resolveMediaUrl(currentVal) : '';
                const isUploading = uploadingKey === slot.key;

                return (
                  <div
                    key={slot.key}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#07150F] flex gap-3 items-start"
                  >
                    <div className="w-20 h-20 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                      {previewSrc ? (
                        <img
                          src={previewSrc}
                          alt={slot.label}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-slate-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {slot.label}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {slot.description}
                        </div>
                      </div>

                      <input
                        type="text"
                        value={currentVal}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            images: { ...prev.images, [slot.key]: e.target.value },
                          }))
                        }
                        placeholder="https://... yoki /uploads/..."
                        className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-white dark:bg-[#040D0A] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200"
                      />

                      <div className="flex items-center gap-2">
                        <label className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer">
                          {isUploading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          Rasm yuklash
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={isUploading}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleSlotUpload(slot.key, file);
                              e.target.value = '';
                            }}
                          />
                        </label>

                        {currentVal !== slot.defaultUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                images: { ...prev.images, [slot.key]: DEFAULT_SITE_IMAGES[slot.key] ?? '' },
                              }))
                            }
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                          >
                            Asliga qaytarish
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick-edit existing catalog items' images */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1D15] border border-slate-200 dark:border-emerald-500/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Mavjud mahsulot, missiya, post va reklama rasmlari
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Har bir bo‘limdagi alohida kartochkalarning surati yuklanishi bilan darhol bazada yangilanadi.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'shop' as const, label: `Eco Bozor (${shopItems.length})` },
                  { id: 'missions' as const, label: `Missiyalar (${ecoMissions.length})` },
                  { id: 'posts' as const, label: `Yangiliklar (${homePosts.length})` },
                  { id: 'ads' as const, label: `Reklamalar (${ecoAds.length})` },
                ].map((et) => (
                  <button
                    key={et.id}
                    type="button"
                    onClick={() => setEntityImageType(et.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      entityImageType === et.id
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {et.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(entityImageType === 'shop'
                ? shopItems.map((i) => ({ id: i.id, title: i.title, img: i.imageUrl, meta: `${i.priceCoins} EcoCoin` }))
                : entityImageType === 'missions'
                ? ecoMissions.map((m) => ({ id: m.id, title: m.title, img: m.imageUrl || '', meta: m.type }))
                : entityImageType === 'posts'
                ? homePosts.map((p) => ({ id: p.id, title: p.title, img: p.imageUrl || '', meta: p.category }))
                : ecoAds.map((a) => ({ id: a.id, title: a.title || a.headline, img: a.imageUrl || '', meta: a.placement }))
              ).map((entry) => {
                const isUp = uploadingKey === `${entityImageType}_${entry.id}`;
                return (
                  <div
                    key={entry.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#07150F] flex items-center gap-3"
                  >
                    <div className="w-14 h-14 rounded-lg bg-white dark:bg-black/30 border border-slate-200 dark:border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                      {entry.img ? (
                        <img src={resolveMediaUrl(entry.img)} alt={entry.title} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{entry.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-1.5">{entry.meta}</div>
                      <label className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1 cursor-pointer">
                        {isUp ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                        Almashtirish
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isUp}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleEntityImageUpload(entityImageType, entry.id, file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: THEMES, COLORS & BRANDING */}
      {subTab === 'themes' && (
        <div className="space-y-5">
          {/* 7 National Theme Presets */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1D15] border border-slate-200 dark:border-emerald-500/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Milliy rang mavzulari (7 ta tayyor palitra)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Bir bosish bilan butun ilova ranglarini milliy palitraga o‘tkazing.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.theme.allowUserThemeOverride}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      theme: { ...prev.theme, allowUserThemeOverride: e.target.checked },
                    }))
                  }
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                Foydalanuvchilar ham Profildan mavzu tanlay olsin
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {(Object.keys(NATIONAL_THEME_PRESETS) as SiteThemeId[]).map((presetId) => {
                const preset = NATIONAL_THEME_PRESETS[presetId];
                const isSelected = draft.theme.activePresetId === presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    onClick={() => selectThemePreset(presetId)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-500/15 ring-1 ring-emerald-500/40'
                        : 'border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-[#07150F] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-sm font-black text-slate-900 dark:text-white">{preset.name.uz}</span>
                      {isSelected && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                    </div>
                    <div className="flex items-center gap-1.5 mb-2">
                      {preset.swatches.map((hex, i) => (
                        <span
                          key={i}
                          className="w-6 h-6 rounded-lg border border-black/10 dark:border-white/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">{preset.description.uz}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Colors & National Pattern */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1D15] border border-slate-200 dark:border-emerald-500/20 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">Maxsus rang sozlamalari</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Mavzuning istalgan rangini qo‘lda o‘zgartiring (bo‘sh qoldirsangiz mavzu rangi ishlaydi).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      theme: { ...prev.theme, customColors: {} },
                    }))
                  }
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Tozalash
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { key: 'primary' as const, label: 'Asosiy rang' },
                  { key: 'secondary' as const, label: "Qo'shimcha rang" },
                  { key: 'background' as const, label: 'Sahifa foni' },
                  { key: 'surface' as const, label: 'Karta foni' },
                  { key: 'button' as const, label: 'Tugma rangi' },
                  { key: 'buttonText' as const, label: 'Tugma matni rangi' },
                  { key: 'text' as const, label: 'Asosiy matn rangi' },
                ].map((c) => {
                  const presetColors = NATIONAL_THEME_PRESETS[draft.theme.activePresetId]?.light;
                  const val = draft.theme.customColors?.[c.key] || '';
                  const pickerVal = val || presetColors?.[c.key] || '#15803D';
                  return (
                    <div
                      key={c.key}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-[#07150F] flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{c.label}</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={pickerVal}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                customColors: {
                                  ...prev.theme.customColors,
                                  [c.key]: e.target.value,
                                },
                              },
                            }))
                          }
                          className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
                        />
                        <input
                          type="text"
                          value={val}
                          placeholder={presetColors?.[c.key]}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                customColors: {
                                  ...prev.theme.customColors,
                                  [c.key]: e.target.value,
                                },
                              },
                            }))
                          }
                          className="w-20 px-2 py-1 rounded-lg text-[11px] font-mono bg-white dark:bg-[#040D0A] border border-slate-200 dark:border-white/10"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1D15] border border-slate-200 dark:border-emerald-500/20 space-y-4">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">Milliy naqsh va brend</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Yengil vektor naqsh orqa fonda mayin ko‘rinadi va yuklanishni sekinlashtirmaydi.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {NATIONAL_PATTERN_OPTIONS.map((p) => {
                  const active = draft.theme.nationalPattern === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, nationalPattern: p.id as NationalPatternId },
                        }))
                      }
                      className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                        active
                          ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-500/15'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-[#07150F]'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{p.label.uz}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{p.hint.uz}</div>
                    </button>
                  );
                })}
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  <span>Naqsh shaffofligi</span>
                  <span>{Math.round((draft.theme.patternOpacity || 0) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.15}
                  step={0.005}
                  value={draft.theme.patternOpacity}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      theme: { ...prev.theme, patternOpacity: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Ilova nomi</label>
                  <input
                    type="text"
                    value={draft.brand.appName}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, appName: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#07150F] border border-slate-200 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Ostsarlavha</label>
                  <input
                    type="text"
                    value={draft.brand.appSubtitle}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, appSubtitle: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#07150F] border border-slate-200 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Bot username</label>
                  <input
                    type="text"
                    value={draft.brand.botUsername}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, botUsername: e.target.value.replace(/^@/, '') },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#07150F] border border-slate-200 dark:border-white/10"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Yordam havolasi</label>
                  <input
                    type="text"
                    value={draft.brand.supportUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, supportUrl: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#07150F] border border-slate-200 dark:border-white/10"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HOME CARDS */}
      {subTab === 'cards' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1D15] border border-slate-200 dark:border-emerald-500/20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Bosh sahifa tezkor kartalari
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kartalarni qo‘shing, tartibini o‘zgartiring, rasm va havolasini tahrirlang.
              </p>
            </div>
            <button
              type="button"
              onClick={addHomeCard}
              className="px-3.5 py-2 rounded-xl text-xs font-bold eco-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Yangi karta qo‘shish
            </button>
          </div>

          <div className="space-y-4">
            {sortedCards.map((card, index) => {
              const isUploading = uploadingKey === `card_${card.id}`;
              return (
                <div
                  key={card.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#07150F] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-slate-200 tabular-nums">
                        #{index + 1}
                      </span>
                      <span className="text-sm font-black text-slate-900 dark:text-white">{card.title.uz}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            homeCards: prev.homeCards.map((c) =>
                              c.id === card.id ? { ...c, visible: !c.visible } : c
                            ),
                          }))
                        }
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 border cursor-pointer ${
                          card.visible
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                            : 'bg-slate-200/60 dark:bg-white/5 text-slate-500 border-slate-300 dark:border-white/10'
                        }`}
                      >
                        {card.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        {card.visible ? "Ko'rinadi" : 'Yashirin'}
                      </button>

                      <button
                        type="button"
                        onClick={() => moveCard(card.id, -1)}
                        disabled={index === 0}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 disabled:opacity-40 cursor-pointer"
                        title="Yuqoriga"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveCard(card.id, 1)}
                        disabled={index === sortedCards.length - 1}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 disabled:opacity-40 cursor-pointer"
                        title="Pastga"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            homeCards: prev.homeCards.filter((c) => c.id !== card.id),
                          }))
                        }
                        className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                        title="O'chirish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-[150px_1fr] gap-4">
                    <div className="space-y-2">
                      <div className="aspect-[4/3] rounded-xl overflow-hidden bg-white dark:bg-black/30 border border-slate-200 dark:border-white/10">
                        <img
                          src={resolveMediaUrl(card.imageUrl)}
                          alt={card.title.uz}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <label className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center justify-center gap-1.5 cursor-pointer">
                        {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        Rasm yuklash
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleCardImageUpload(card.id, file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {(['uz', 'ru', 'en'] as const).map((lng) => (
                        <div key={lng} className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-[#040D0A] border border-slate-200 dark:border-white/10">
                          <div className="text-[11px] font-black uppercase text-slate-500">{lng}</div>
                          <input
                            type="text"
                            value={card.title[lng]}
                            placeholder="Sarlavha"
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                homeCards: prev.homeCards.map((c) =>
                                  c.id === card.id ? { ...c, title: { ...c.title, [lng]: e.target.value } } : c
                                ),
                              }))
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5"
                          />
                          <input
                            type="text"
                            value={card.subtitle[lng]}
                            placeholder="Tavsif"
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                homeCards: prev.homeCards.map((c) =>
                                  c.id === card.id ? { ...c, subtitle: { ...c.subtitle, [lng]: e.target.value } } : c
                                ),
                              }))
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5"
                          />
                          <input
                            type="text"
                            value={card.actionLabel[lng]}
                            placeholder="Tugma matni"
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                homeCards: prev.homeCards.map((c) =>
                                  c.id === card.id
                                    ? { ...c, actionLabel: { ...c.actionLabel, [lng]: e.target.value } }
                                    : c
                                ),
                              }))
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5"
                          />
                        </div>
                      ))}

                      <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            Ichki bo‘lim (sahifa)
                          </label>
                          <select
                            value={card.targetTab}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                homeCards: prev.homeCards.map((c) =>
                                  c.id === card.id ? { ...c, targetTab: e.target.value } : c
                                ),
                              }))
                            }
                            className="w-full px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-[#040D0A] border border-slate-200 dark:border-white/10"
                          >
                            {TARGET_TAB_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            Tashqi havola (ixtiyoriy, https://...)
                          </label>
                          <input
                            type="text"
                            value={card.externalUrl || ''}
                            placeholder="Bo‘sh bo‘lsa ichki bo‘lim ochiladi"
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                homeCards: prev.homeCards.map((c) =>
                                  c.id === card.id ? { ...c, externalUrl: e.target.value || undefined } : c
                                ),
                              }))
                            }
                            className="w-full px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-[#040D0A] border border-slate-200 dark:border-white/10"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: TEXTS & TRANSLATIONS */}
      {subTab === 'texts' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B1D15] border border-slate-200 dark:border-emerald-500/20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Ilova matnlari va tarjimalar
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Har bir til uchun sarlavha, tugma va shiorlarni tahrirlang. Bo‘sh qoldirilsa standart matn chiqadi.
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {[
                { id: 'uz' as const, label: "O'zbekcha" },
                { id: 'ru' as const, label: 'Русский' },
                { id: 'en' as const, label: 'English' },
              ].map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setTextLang(l.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    textLang === l.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={textSearch}
                onChange={(e) => setTextSearch(e.target.value)}
                placeholder="Matn yoki kalit so‘zni qidiring..."
                className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#07150F] border border-slate-200 dark:border-white/10"
              />
            </div>

            <select
              value={textCategory}
              onChange={(e) => setTextCategory(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-[#07150F] border border-slate-200 dark:border-white/10"
            >
              <option value="all">Barcha bo‘limlar</option>
              <option value="brand">Brend</option>
              <option value="nav">Navigatsiya</option>
              <option value="home">Bosh sahifa</option>
              <option value="profile">Profil</option>
              <option value="footer">Footer</option>
              <option value="common">Umumiy tugmalar</option>
            </select>
          </div>

          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {filteredTextKeys.map((item) => {
              const defaultVal = DEFAULT_TRANSLATIONS[textLang][item.key] || '';
              const currentOverride = draft.texts?.[textLang]?.[item.key] || '';
              return (
                <div
                  key={item.key}
                  className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#07150F] space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{item.label}</span>
                    <span className="text-[10px] font-mono text-slate-400">{item.key}</span>
                  </div>
                  <input
                    type="text"
                    value={currentOverride}
                    placeholder={defaultVal}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => {
                        const nextLangMap = { ...(prev.texts?.[textLang] || {}) };
                        if (val.trim()) nextLangMap[item.key] = val;
                        else delete nextLangMap[item.key];
                        return {
                          ...prev,
                          texts: {
                            ...prev.texts,
                            [textLang]: nextLangMap,
                          },
                        };
                      });
                    }}
                    className="w-full px-3 py-2 rounded-lg text-xs bg-white dark:bg-[#040D0A] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                  {currentOverride && (
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Standart: {defaultVal}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => {
                            const nextLangMap = { ...(prev.texts?.[textLang] || {}) };
                            delete nextLangMap[item.key];
                            return {
                              ...prev,
                              texts: { ...prev.texts, [textLang]: nextLangMap },
                            };
                          })
                        }
                        className="text-rose-600 hover:underline font-semibold cursor-pointer"
                      >
                        Standartga qaytarish
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
