import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  RefreshCw,
  Search,
  Sparkles,
  Terminal,
  AlertCircle,
} from 'lucide-react';
import {
  BOT_PROFILE_SEO_PACK,
  TOP_30_BOT_CATALOGS,
  BotCatalogDirectory,
  buildCatalogSubmissionText,
  formatBotFatherCommandsText,
} from '../../data/botCatalogPack';

interface CatalogSubmissionRecord {
  submitted: boolean;
  submittedAt?: string;
  updatedBy?: string;
  note?: string;
}

interface SeoChecksResponse {
  hasIcon512: boolean;
  hasOgCover: boolean;
  hasManifest: boolean;
  hasRobots: boolean;
  hasSitemap: boolean;
  sitemapUrl: string;
  catalogMetadataUrl: string;
  wellKnownUrl: string;
  telegramLiveProfile: {
    name: string;
    shortDescription: string;
    descriptionLength: number;
    commandsCount: number;
  } | null;
}

interface TelegramBotCatalogHubProps {
  apiFetch: (url: string, options?: RequestInit) => Promise<Response>;
  showNotification: (msg: string, type?: 'success' | 'info' | 'warning') => void;
  botUsername?: string;
  publicUrl?: string;
}

export const TelegramBotCatalogHub: React.FC<TelegramBotCatalogHubProps> = ({
  apiFetch,
  showNotification,
  botUsername: propBotUsername,
  publicUrl: propPublicUrl,
}) => {
  const [botUsername, setBotUsername] = useState(
    (propBotUsername || BOT_PROFILE_SEO_PACK.defaultBotUsername).replace(/^@/, '')
  );
  const [publicUrl, setPublicUrl] = useState(
    propPublicUrl || (typeof window !== 'undefined' ? window.location.origin : '')
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [catalogSubmissions, setCatalogSubmissions] = useState<Record<string, CatalogSubmissionRecord>>({});
  const [loadingPack, setLoadingPack] = useState(false);

  const [syncingBotFather, setSyncingBotFather] = useState(false);
  const [syncResults, setSyncResults] = useState<Record<string, { ok?: boolean; skipped?: boolean; description?: string }> | null>(null);
  const [indexNowLastPingAt, setIndexNowLastPingAt] = useState<string | null>(null);
  const [indexNowResults, setIndexNowResults] = useState<Record<string, any> | null>(null);

  const [verifyingSeo, setVerifyingSeo] = useState(false);
  const [seoChecks, setSeoChecks] = useState<SeoChecksResponse | null>(null);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [catalogFilter, setCatalogFilter] = useState<'all' | 'mini_app' | 'telegram_catalog' | 'search_engine'>('all');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [togglingCatalogId, setTogglingCatalogId] = useState<string | null>(null);

  const [avatarImgError, setAvatarImgError] = useState(false);
  const [coverImgError, setCoverImgError] = useState(false);

  const commandsText = useMemo(() => formatBotFatherCommandsText(), []);

  const loadCatalogPack = useCallback(async () => {
    setLoadingPack(true);
    try {
      const res = await apiFetch('/api/telegram/catalog-pack');
      const data = await res.json();
      if (res.ok && data?.success) {
        if (data.botUsername) setBotUsername(String(data.botUsername).replace(/^@/, ''));
        if (data.publicUrl) setPublicUrl(String(data.publicUrl));
        setLastSyncedAt(data.botProfileLastSyncedAt || null);
        if (data.botProfileResults) setSyncResults(data.botProfileResults);
        setIndexNowLastPingAt(data.indexNowLastPingAt || null);
        if (data.indexNowResults) setIndexNowResults(data.indexNowResults);
        setCatalogSubmissions(data.catalogSubmissions || {});
      }
    } catch {
      // silent fallback to props/defaults
    } finally {
      setLoadingPack(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    loadCatalogPack();
  }, [loadCatalogPack]);

  useEffect(() => {
    if (propBotUsername) setBotUsername(propBotUsername.replace(/^@/, ''));
  }, [propBotUsername]);

  useEffect(() => {
    if (propPublicUrl && /^https?:\/\//i.test(propPublicUrl)) {
      setPublicUrl(propPublicUrl);
    }
  }, [propPublicUrl]);

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showNotification(`${label} nusxalandi`, 'success');
      setTimeout(() => {
        setCopiedKey(prev => (prev === key ? null : prev));
      }, 2200);
    } catch {
      showNotification('Nusxalashda xatolik yuz berdi', 'warning');
    }
  };

  const handleSyncBotFatherProfile = async () => {
    setSyncingBotFather(true);
    try {
      const res = await apiFetch('/api/telegram/auto-setup-all', { method: 'POST' });
      const data = await res.json();
      if (data?.botSync?.results) {
        setSyncResults(data.botSync.results);
      }
      if (data?.discovery?.results) {
        setIndexNowResults(data.discovery.results);
        setIndexNowLastPingAt(new Date().toISOString());
      }
      if (data?.catalogSubmissions) {
        setCatalogSubmissions(data.catalogSubmissions);
      }
      if (res.ok && data?.success) {
        setLastSyncedAt(data.syncedAt || new Date().toISOString());
        showNotification(
          'Telegram Bot API profili, buyruqlar va qidiruv IndexNow pinglari avtomatik bajarildi!',
          'success'
        );
      } else {
        showNotification(data?.error || data?.botSync?.error || 'Avto-sozlashda qisman xatolik', 'warning');
      }
    } catch (err: any) {
      showNotification(err?.message || 'Tarmoq xatosi', 'warning');
    } finally {
      setSyncingBotFather(false);
    }
  };

  const handleVerifySeoDiscovery = async () => {
    setVerifyingSeo(true);
    try {
      const res = await apiFetch('/api/seo/verify-discovery', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data?.success) {
        setSeoChecks(data.checks);
        showNotification('Qidiruv va katalog SEO holati tekshirildi', 'success');
      } else {
        showNotification(data?.error || 'Tekshirishda xatolik', 'warning');
      }
    } catch (err: any) {
      showNotification(err?.message || 'Tarmoq xatosi', 'warning');
    } finally {
      setVerifyingSeo(false);
    }
  };

  const handleToggleCatalogConnected = async (catalog: BotCatalogDirectory) => {
    const current = Boolean(catalogSubmissions[catalog.id]?.submitted);
    const nextState = !current;
    setTogglingCatalogId(catalog.id);
    try {
      const res = await apiFetch('/api/telegram/catalog-status', {
        method: 'POST',
        body: JSON.stringify({ catalogId: catalog.id, submitted: nextState }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setCatalogSubmissions(data.catalogSubmissions || {});
        showNotification(
          nextState
            ? `${catalog.name} ulangan deb belgilandi`
            : `${catalog.name} belgisi olib tashlandi`,
          'success'
        );
      } else {
        showNotification(data?.error || 'Saqlashda xatolik', 'warning');
      }
    } catch (err: any) {
      showNotification(err?.message || 'Tarmoq xatosi', 'warning');
    } finally {
      setTogglingCatalogId(null);
    }
  };

  const connectedCount = useMemo(
    () => TOP_30_BOT_CATALOGS.filter(c => catalogSubmissions[c.id]?.submitted).length,
    [catalogSubmissions]
  );

  const filteredCatalogs = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return TOP_30_BOT_CATALOGS.filter(c => {
      if (catalogFilter !== 'all' && c.group !== catalogFilter) return false;
      if (!q) return true;
      return `${c.name} ${c.badge} ${c.descriptionUz} ${c.url}`.toLowerCase().includes(q);
    });
  }, [catalogFilter, catalogSearch]);

  const cleanOrigin = (publicUrl || '').replace(/\/+$/, '');

  return (
    <div className="space-y-5">
      {/* SECTION A: @BOTFATHER PROFILE & AUTO SYNC */}
      <div className="p-4 sm:p-5 bg-white dark:bg-[#061812] rounded-2xl border border-slate-200 dark:border-emerald-500/25 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">
                @BotFather Profili va Qidiruv Kataloglari To‘plami
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bot nomi, /setabouttext, /setdescription, /setcommands va rasmlar — 1 klik bilan sinxronlash
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {lastSyncedAt && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-300 text-[11px] font-bold">
                Oxirgi sinxron: {new Date(lastSyncedAt).toLocaleString('uz-UZ')}
              </span>
            )}
            <button
              type="button"
              onClick={loadCatalogPack}
              disabled={loadingPack}
              className="px-3 py-1.5 min-h-[36px] rounded-xl bg-slate-100 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingPack ? 'animate-spin' : ''}`} />
              <span>Yangilash</span>
            </button>
          </div>
        </div>

        {/* Visual Assets for /setuserpic & Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-emerald-950 border border-emerald-500/30 shrink-0 flex items-center justify-center">
              {!avatarImgError ? (
                <img
                  src={BOT_PROFILE_SEO_PACK.avatarPath}
                  alt="ECO HERO Bot Avatar"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Bot className="w-7 h-7 text-emerald-400" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="text-xs font-black">Bot Profil Rasmi (512×512 PNG)</div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Telegram API rasmni o‘zgartirishga ruxsat bermaydi — @BotFather → <code>/setuserpic</code> ga yuklang.
              </p>
              <a
                href={BOT_PROFILE_SEO_PACK.avatarPath}
                download="ecohero-bot-avatar-512.png"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Yuklab olish (/setuserpic)</span>
              </a>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 flex items-center gap-3.5">
            <div className="w-24 h-16 rounded-xl overflow-hidden bg-emerald-950 border border-emerald-500/30 shrink-0 flex items-center justify-center">
              {!coverImgError ? (
                <img
                  src={BOT_PROFILE_SEO_PACK.coverPath}
                  alt="ECO HERO Cover Banner"
                  referrerPolicy="no-referrer"
                  onError={() => setCoverImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-emerald-400" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="text-xs font-black">Katalog &amp; Social Cover (16:9 JPG)</div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Mini App, Telegram Apps Center, Product Hunt va OpenGraph muqova rasmi.
              </p>
              <a
                href={BOT_PROFILE_SEO_PACK.coverPath}
                download="ecohero-cover-banner.jpg"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold border border-emerald-500/25"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Muqovani yuklash</span>
              </a>
            </div>
          </div>
        </div>

        {/* One-Click Telegram Bot API Sync CTA */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleSyncBotFatherProfile}
            disabled={syncingBotFather}
            className="w-full py-3 px-4 min-h-[46px] bg-gradient-to-r from-[#00F5A0] to-[#10B981] hover:brightness-105 text-[#04110B] border-b-[3px] border-emerald-700 active:translate-y-[1px] rounded-xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${syncingBotFather ? 'animate-spin' : ''}`} />
            <span>
              {syncingBotFather
                ? 'Telegram API + IndexNow ishlamoqda...'
                : 'Hammasini Avtomatik Bajarish (Telegram API + Yandex/Bing IndexNow)'}
            </span>
          </button>

          {syncResults && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { key: 'name', label: 'Bot Nomi' },
                { key: 'shortDescription', label: '/setabouttext' },
                { key: 'description', label: '/setdescription' },
                { key: 'commands', label: '/setcommands' },
                { key: 'menuButton', label: 'Menu Button' },
              ].map(item => {
                const st = syncResults[item.key];
                const isOk = Boolean(st?.ok);
                const isSkipped = Boolean(st?.skipped);
                return (
                  <div
                    key={item.key}
                    title={st?.description || ''}
                    className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 ${
                      isOk
                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-600 dark:text-emerald-300'
                        : isSkipped
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-300'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-300'
                    }`}
                  >
                    {isOk ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {indexNowLastPingAt && indexNowResults && (
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 text-[11px] flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-500">Avto Qidiruv Ping:</span>
              {(indexNowResults.indexnow_global || indexNowResults.bing_webmaster) && (
                <span
                  className={`px-2 py-0.5 rounded-md font-bold ${
                    (indexNowResults.indexnow_global || indexNowResults.bing_webmaster).ok
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-amber-500/15 text-amber-500'
                  }`}
                >
                  IndexNow / Bing {(indexNowResults.indexnow_global || indexNowResults.bing_webmaster).ok ? `OK (${(indexNowResults.indexnow_global || indexNowResults.bing_webmaster).status})` : 'Kutilmoqda'}
                </span>
              )}
              {indexNowResults.yandex_webmaster && (
                <span
                  className={`px-2 py-0.5 rounded-md font-bold ${
                    indexNowResults.yandex_webmaster.ok
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-amber-500/15 text-amber-500'
                  }`}
                >
                  Yandex {indexNowResults.yandex_webmaster.ok ? `OK (${indexNowResults.yandex_webmaster.status})` : 'Kutilmoqda'}
                </span>
              )}
              {indexNowResults.google_websub && (
                <span
                  className={`px-2 py-0.5 rounded-md font-bold ${
                    indexNowResults.google_websub.ok
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-amber-500/15 text-amber-500'
                  }`}
                >
                  Google WebSub {indexNowResults.google_websub.ok ? `OK (${indexNowResults.google_websub.status})` : 'Kutilmoqda'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Ready-to-copy @BotFather texts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Short Description (/setabouttext) */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black">Qisqa matn (/setabouttext)</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 text-[10px] font-mono font-bold tabular-nums">
                  {BOT_PROFILE_SEO_PACK.shortDescription.uz.length}/120
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText('about', BOT_PROFILE_SEO_PACK.shortDescription.uz, '/setabouttext')
                }
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071D15] border border-slate-200 dark:border-emerald-500/25 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'about' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Nusxalash</span>
              </button>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed select-all">
              {BOT_PROFILE_SEO_PACK.shortDescription.uz}
            </p>
          </div>

          {/* Bot Name + Public Links */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black">Bot Nomi (/setname) &amp; Katalog JSON</span>
              <button
                type="button"
                onClick={() => copyText('name', BOT_PROFILE_SEO_PACK.name.uz, 'Bot nomi')}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071D15] border border-slate-200 dark:border-emerald-500/25 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'name' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Nusxalash</span>
              </button>
            </div>
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-300 select-all">
              {BOT_PROFILE_SEO_PACK.name.uz} · @{botUsername}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-mono">
              {cleanOrigin && (
                <>
                  <a
                    href={`${cleanOrigin}/bot`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 hover:underline"
                  >
                    /bot
                  </a>
                  <a
                    href={`${cleanOrigin}/feed.xml`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 hover:underline"
                  >
                    /feed.xml
                  </a>
                  <a
                    href={`${cleanOrigin}/sitemap.xml`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 hover:underline"
                  >
                    /sitemap.xml
                  </a>
                  <a
                    href={`${cleanOrigin}/robots.txt`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 hover:underline"
                  >
                    /robots.txt
                  </a>
                  <a
                    href={`${cleanOrigin}/opensearch.xml`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 hover:underline"
                  >
                    /opensearch.xml
                  </a>
                  <a
                    href={`${cleanOrigin}/.well-known/telegram-bot.json`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 hover:underline"
                  >
                    /.well-known/telegram-bot.json
                  </a>
                  <a
                    href={`${cleanOrigin}/api/bot/catalog-metadata`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 hover:underline"
                  >
                    /api/bot/catalog-metadata
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Full Description (/setdescription) */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black">Bot Tavsifi (/setdescription)</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 text-[10px] font-mono font-bold tabular-nums">
                  {BOT_PROFILE_SEO_PACK.description.uz.length}/512
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText('desc', BOT_PROFILE_SEO_PACK.description.uz, '/setdescription')
                }
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071D15] border border-slate-200 dark:border-emerald-500/25 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'desc' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Nusxalash</span>
              </button>
            </div>
            <pre className="text-[11px] text-slate-700 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed max-h-44 overflow-y-auto select-all">
              {BOT_PROFILE_SEO_PACK.description.uz}
            </pre>
          </div>

          {/* Commands (/setcommands) */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-xs font-black">Buyruqlar Ro‘yxati (/setcommands)</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 text-[10px] font-mono font-bold tabular-nums">
                  {BOT_PROFILE_SEO_PACK.commands.length} ta
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyText('cmds', commandsText, '/setcommands')}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071D15] border border-slate-200 dark:border-emerald-500/25 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'cmds' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Nusxalash</span>
              </button>
            </div>
            <pre className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 whitespace-pre-wrap leading-relaxed max-h-44 overflow-y-auto select-all">
              {commandsText}
            </pre>
          </div>
        </div>
      </div>

      {/* SECTION B: SEARCH & CATALOG DISCOVERY VERIFIER */}
      <div className="p-4 sm:p-5 bg-white dark:bg-[#061812] rounded-2xl border border-slate-200 dark:border-emerald-500/25 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">Qidiruv &amp; Katalog SEO Tekshiruvi</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Google, Yandex, Bing va Telegram kataloglari uchun barcha texnik fayllar va jonli bot holatini tekshirish
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleVerifySeoDiscovery}
            disabled={verifyingSeo}
            className="px-4 py-2.5 min-h-[42px] rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Search className={`w-4 h-4 ${verifyingSeo ? 'animate-pulse' : ''}`} />
            <span>{verifyingSeo ? 'Tekshirilmoqda...' : 'Qidiruv & Katalog Tayyorligini Tekshirish'}</span>
          </button>
        </div>

        {seoChecks && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { label: 'robots.txt', ok: seoChecks.hasRobots },
                { label: 'sitemap.xml', ok: seoChecks.hasSitemap },
                { label: 'manifest.json', ok: seoChecks.hasManifest },
                { label: 'icon-512.png', ok: seoChecks.hasIcon512 },
                { label: 'og-cover.jpg', ok: seoChecks.hasOgCover },
              ].map(item => (
                <div
                  key={item.label}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                    item.ok
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                  }`}
                >
                  {item.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">{item.label}</span>
                </div>
              ))}
            </div>

            {seoChecks.telegramLiveProfile && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs space-y-1">
                <div className="font-black text-emerald-700 dark:text-emerald-300">
                  Telegram Bot Jonli Profil Holati (@{botUsername}):
                </div>
                <div className="text-slate-700 dark:text-slate-200 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Nomi: <b>{seoChecks.telegramLiveProfile.name || 'Kiritilmagan'}</b></span>
                  <span>Buyruqlar: <b>{seoChecks.telegramLiveProfile.commandsCount} ta</b></span>
                  <span>Tavsif uzunligi: <b>{seoChecks.telegramLiveProfile.descriptionLength} belgi</b></span>
                </div>
                {seoChecks.telegramLiveProfile.shortDescription && (
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    Qisqa matn: {seoChecks.telegramLiveProfile.shortDescription}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* SECTION C: TOP 30 CATALOGS & SEARCH DIRECTORIES */}
      <div className="p-4 sm:p-5 bg-white dark:bg-[#061812] rounded-2xl border border-slate-200 dark:border-emerald-500/25 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black tracking-tight">
              30 ta Tekshirilgan Haqiqiy Katalog va Qidiruv Tizimlari
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Barcha 30 ta manzil jonli tekshirilgan (404 yo‘q): «Avto API» lar server orqali ulanadi, Telegram bot va veb kataloglar esa tayyor to‘plam bilan ochiladi
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-black tabular-nums self-start sm:self-auto">
            {connectedCount} / {TOP_30_BOT_CATALOGS.length} ulandi
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-[#040D0A] overflow-hidden border border-slate-200/70 dark:border-emerald-500/20">
          <div
            className="h-full bg-gradient-to-r from-[#00F5A0] to-[#10B981] transition-all duration-300"
            style={{ width: `${Math.round((connectedCount / TOP_30_BOT_CATALOGS.length) * 100)}%` }}
          />
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `Barchasi (${TOP_30_BOT_CATALOGS.length})` },
              {
                id: 'mini_app',
                label: `Mini App (${TOP_30_BOT_CATALOGS.filter(c => c.group === 'mini_app').length})`,
              },
              {
                id: 'telegram_catalog',
                label: `Bot Kataloglar (${TOP_30_BOT_CATALOGS.filter(c => c.group === 'telegram_catalog').length})`,
              },
              {
                id: 'search_engine',
                label: `Qidiruv & SEO (${TOP_30_BOT_CATALOGS.filter(c => c.group === 'search_engine').length})`,
              },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCatalogFilter(tab.id as any)}
                className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  catalogFilter === tab.id
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-slate-50 dark:bg-[#040D0A] border-slate-200 dark:border-emerald-500/20 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={catalogSearch}
              onChange={e => setCatalogSearch(e.target.value)}
              placeholder="Katalog nomi bo'yicha qidirish..."
              className="w-full pl-9 pr-3 py-2 min-h-[38px] rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 text-xs outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        {/* 30 Catalog Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredCatalogs.map(catalog => {
            const sub = catalogSubmissions[catalog.id];
            const isConnected = Boolean(sub?.submitted);
            const isToggling = togglingCatalogId === catalog.id;
            const packText = buildCatalogSubmissionText(catalog, botUsername, cleanOrigin);

            return (
              <div
                key={catalog.id}
                className={`p-3.5 rounded-2xl border transition-colors space-y-2.5 ${
                  isConnected
                    ? 'bg-emerald-500/5 border-emerald-500/40'
                    : 'bg-slate-50 dark:bg-[#040D0A] border-slate-200 dark:border-emerald-500/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-black tabular-nums">
                        #{catalog.rank}
                      </span>
                      <h4 className="text-sm font-black truncate">{catalog.name}</h4>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          catalog.supportsAutoPing
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : catalog.isTelegramBotLink
                            ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                            : 'bg-slate-200/70 dark:bg-white/10'
                        }`}
                      >
                        {catalog.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                      {catalog.descriptionUz}
                    </p>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-white/60 dark:bg-[#071D15]/70 p-2 rounded-xl border border-slate-200/60 dark:border-emerald-500/15">
                  <b className="text-emerald-600 dark:text-emerald-400">Yo‘riqnoma:</b> {catalog.howToConnectUz}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => copyText(`cat_${catalog.id}`, packText, `${catalog.name} to'plami`)}
                    className="px-2.5 py-1.5 min-h-[34px] rounded-xl bg-white dark:bg-[#071D15] border border-slate-200 dark:border-emerald-500/25 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer hover:border-emerald-400"
                  >
                    {copiedKey === `cat_${catalog.id}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>To‘plamni nusxalash</span>
                  </button>

                  <a
                    href={catalog.submitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 min-h-[34px] rounded-xl bg-sky-600/15 hover:bg-sky-600/25 border border-sky-500/30 text-sky-600 dark:text-sky-300 text-[11px] font-bold inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{catalog.isTelegramBotLink ? 'Botni ochish' : 'Katalogga o‘tish'}</span>
                  </a>

                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={() => handleToggleCatalogConnected(catalog)}
                    className={`ml-auto px-3 py-1.5 min-h-[34px] rounded-xl text-[11px] font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      isConnected
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-emerald-600/20'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isConnected ? 'Ulandi' : 'Ulanmagan'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
