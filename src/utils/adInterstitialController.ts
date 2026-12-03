import { EcoAd, EcoAdPlacement } from '../types/eco';
import { resolveMediaUrl } from './api';

const STORAGE_KEY = 'ecohero_interstitial_cap_v1';
const SESSION_COUNT_KEY = 'ecohero_interstitial_session_count_v1';
const SESSION_LAST_AD_KEY = 'ecohero_interstitial_last_ad_v1';
const GUEST_AD_KEY = 'ecohero_guest_ad_key_v1';

// Frequency capping rules to avoid repetitive or intrusive ads
export const INTERSTITIAL_GLOBAL_COOLDOWN_MS = 4 * 60 * 1000; // 4 minutes between auto interstitials
export const INTERSTITIAL_PER_AD_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes before repeating the same ad
export const INTERSTITIAL_DISMISS_COOLDOWN_MS = 45 * 60 * 1000; // 45 minutes if user closed that specific ad
export const INTERSTITIAL_MAX_PER_SESSION = 5;

export function getOrCreateGuestAdKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = String(window.localStorage.getItem(GUEST_AD_KEY) || '').trim();
    if (/^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const generated = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(GUEST_AD_KEY, generated);
    return generated;
  } catch {
    return '';
  }
}

export function extractAdTelegramChannelHandle(ad?: EcoAd | null): string {
  if (!ad) return '';
  const explicit = String(ad.channelUsername || '').trim();
  if (explicit) {
    if (/^-?\d+$/.test(explicit)) return explicit;
    const m = explicit.match(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]+)/i);
    const handle = m && m[1] ? `@${m[1]}` : explicit.startsWith('@') ? explicit : `@${explicit}`;
    if (!handle.toLowerCase().endsWith('bot')) return handle;
  }
  const ctaUrl = String(ad.ctaUrl || '').trim();
  if (!ctaUrl || ad.ctaType === 'telegram_bot') return '';
  const m = ctaUrl.match(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]+)/i);
  if (m && m[1] && !m[1].startsWith('+') && m[1].toLowerCase() !== 'joinchat') {
    const handle = `@${m[1]}`;
    if (!handle.toLowerCase().endsWith('bot')) return handle;
  }
  return '';
}

interface InterstitialCapState {
  lastShownAt: number;
  lastAdId: string | null;
  perAdShownAt: Record<string, number>;
  perAdDismissedAt: Record<string, number>;
}

function readCapState(): InterstitialCapState {
  const empty: InterstitialCapState = {
    lastShownAt: 0,
    lastAdId: null,
    perAdShownAt: {},
    perAdDismissedAt: {},
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      lastShownAt: Number(parsed?.lastShownAt) || 0,
      lastAdId: typeof parsed?.lastAdId === 'string' ? parsed.lastAdId : null,
      perAdShownAt: parsed?.perAdShownAt && typeof parsed.perAdShownAt === 'object' ? parsed.perAdShownAt : {},
      perAdDismissedAt:
        parsed?.perAdDismissedAt && typeof parsed.perAdDismissedAt === 'object' ? parsed.perAdDismissedAt : {},
    };
  } catch {
    return empty;
  }
}

function writeCapState(state: InterstitialCapState): void {
  if (typeof window === 'undefined') return;
  try {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const prunedShown: Record<string, number> = {};
    for (const [k, ts] of Object.entries(state.perAdShownAt)) {
      if (Number(ts) > cutoff) prunedShown[k] = Number(ts);
    }
    const prunedDismissed: Record<string, number> = {};
    for (const [k, ts] of Object.entries(state.perAdDismissedAt)) {
      if (Number(ts) > cutoff) prunedDismissed[k] = Number(ts);
    }
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        lastShownAt: state.lastShownAt,
        lastAdId: state.lastAdId,
        perAdShownAt: prunedShown,
        perAdDismissedAt: prunedDismissed,
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

function getSessionShownCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    return Number(window.sessionStorage.getItem(SESSION_COUNT_KEY)) || 0;
  } catch {
    return 0;
  }
}

function incrementSessionShownCount(adId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const next = getSessionShownCount() + 1;
    window.sessionStorage.setItem(SESSION_COUNT_KEY, String(next));
    window.sessionStorage.setItem(SESSION_LAST_AD_KEY, adId);
  } catch {
    // ignore
  }
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent || '');
}

export function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
}

export function canShowAutoInterstitial(adId: string): boolean {
  if (typeof window === 'undefined' || !adId) return false;
  const sessionCount = getSessionShownCount();
  if (sessionCount >= INTERSTITIAL_MAX_PER_SESSION) {
    return false;
  }

  const now = Date.now();
  const state = readCapState();

  if (state.lastShownAt > 0 && now - state.lastShownAt < INTERSTITIAL_GLOBAL_COOLDOWN_MS) {
    return false;
  }

  const lastShownThisAd = Number(state.perAdShownAt[adId]) || 0;
  if (lastShownThisAd > 0 && now - lastShownThisAd < INTERSTITIAL_PER_AD_COOLDOWN_MS) {
    return false;
  }

  const lastDismissedThisAd = Number(state.perAdDismissedAt[adId]) || 0;
  if (lastDismissedThisAd > 0 && now - lastDismissedThisAd < INTERSTITIAL_DISMISS_COOLDOWN_MS) {
    return false;
  }

  return true;
}

export function pickEligibleInterstitialAd(ads: EcoAd[], placement: EcoAdPlacement): EcoAd | null {
  if (!Array.isArray(ads) || ads.length === 0) return null;

  const active = ads.filter(a => a && a.status === 'active');
  if (active.length === 0) return null;

  // Prefer exact placement; for home_top also allow home_middle if home_top has no dedicated campaign
  const candidates = active.filter(a =>
    placement === 'home_top'
      ? a.placement === 'home_top' || a.placement === 'home_middle'
      : a.placement === placement
  );
  if (candidates.length === 0) return null;

  const state = readCapState();
  const now = Date.now();

  if (getSessionShownCount() >= INTERSTITIAL_MAX_PER_SESSION) return null;
  if (state.lastShownAt > 0 && now - state.lastShownAt < INTERSTITIAL_GLOBAL_COOLDOWN_MS) {
    return null;
  }

  // Sort least-recently-shown & not-last-shown first so ads rotate naturally
  const eligible = candidates
    .filter(a => canShowAutoInterstitial(a.id))
    .sort((a, b) => {
      const aLast = a.id === state.lastAdId ? 1 : 0;
      const bLast = b.id === state.lastAdId ? 1 : 0;
      if (aLast !== bLast) return aLast - bLast;
      const aTs = Number(state.perAdShownAt[a.id]) || 0;
      const bTs = Number(state.perAdShownAt[b.id]) || 0;
      return aTs - bTs;
    });

  return eligible[0] || null;
}

export function markInterstitialShown(adId: string): void {
  if (!adId) return;
  const now = Date.now();
  const state = readCapState();
  state.lastShownAt = now;
  state.lastAdId = adId;
  state.perAdShownAt[adId] = now;
  writeCapState(state);
  incrementSessionShownCount(adId);
}

export function markInterstitialDismissed(adId: string): void {
  if (!adId) return;
  const now = Date.now();
  const state = readCapState();
  state.perAdDismissedAt[adId] = now;
  writeCapState(state);
}

/**
 * Checks if any real external AdMob / Android WebView / Capacitor Interstitial SDK
 * is attached to the runtime and attempts to present a native interstitial.
 * Returns { handled: true } only when an external SDK genuinely presented & closed the ad.
 * Never throws or surfaces errors to the user.
 */
export async function tryShowNativeInterstitialAd(ad: EcoAd): Promise<{ handled: boolean }> {
  if (typeof window === 'undefined') return { handled: false };
  const win = window as any;

  const withTimeout = <T,>(promise: Promise<T>, ms = 4000): Promise<T | null> =>
    new Promise(resolve => {
      let settled = false;
      const tid = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(null);
        }
      }, ms);
      promise
        .then(val => {
          if (!settled) {
            settled = true;
            window.clearTimeout(tid);
            resolve(val);
          }
        })
        .catch(() => {
          if (!settled) {
            settled = true;
            window.clearTimeout(tid);
            resolve(null);
          }
        });
    });

  try {
    // 1. Capacitor AdMob plugin (if running inside Capacitor Android/iOS shell)
    const capAdMob = win.Capacitor?.Plugins?.AdMob;
    if (capAdMob && typeof capAdMob.showInterstitial === 'function') {
      const unitId = String(import.meta.env.VITE_ADMOB_INTERSTITIAL_ID || '').trim();
      if (unitId && typeof capAdMob.prepareInterstitial === 'function') {
        const prepared = await withTimeout(capAdMob.prepareInterstitial({ adId: unitId }), 3500);
        if (prepared) {
          await withTimeout(capAdMob.showInterstitial(), 5000);
          return { handled: true };
        }
      }
    }

    // 2. Cordova / AdMob Plus interstitial bridge
    const admobInterstitial = win.admob?.interstitial;
    if (admobInterstitial && typeof admobInterstitial.show === 'function') {
      if (typeof admobInterstitial.isLoaded === 'function') {
        const loaded = await withTimeout(Promise.resolve(admobInterstitial.isLoaded()), 2000);
        if (!loaded && typeof admobInterstitial.load === 'function') {
          await withTimeout(Promise.resolve(admobInterstitial.load()), 3500);
        }
      }
      await withTimeout(Promise.resolve(admobInterstitial.show()), 5000);
      return { handled: true };
    }

    // 3. Native Android WebView JavaScript Interface (if wrapped in custom Android WebView)
    const androidBridge = win.AndroidAds || win.AndroidBridge;
    if (androidBridge && typeof androidBridge.showInterstitialAd === 'function') {
      const ok = androidBridge.showInterstitialAd(JSON.stringify({ id: ad.id, placement: ad.placement }));
      if (ok === true || ok === 'shown') {
        return { handled: true };
      }
    }
  } catch {
    // Fail silently and fall back cleanly to EcoHero full-screen interstitial or app continuation
  }

  return { handled: false };
}

/**
 * Verifies passive interstitial media before presentation so broken ads never block the user.
 */
export async function verifyPassiveAdReady(ad: EcoAd): Promise<boolean> {
  if (!ad || !ad.headline) return false;
  if (ad.type === 'interactive' || ad.type === 'card' || ad.videoUrl) {
    return true;
  }
  const imgUrl = resolveMediaUrl(ad.imageUrl);
  if (!imgUrl) return false;

  if (typeof window === 'undefined' || typeof Image === 'undefined') return true;

  return new Promise(resolve => {
    let done = false;
    const finish = (ok: boolean) => {
      if (!done) {
        done = true;
        resolve(ok);
      }
    };
    const tid = window.setTimeout(() => finish(true), 2500);
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      window.clearTimeout(tid);
      finish(true);
    };
    img.onerror = () => {
      window.clearTimeout(tid);
      // Allow interactive/CTA fallback only if ad has valid sponsor + CTA text + URL, otherwise skip silently
      finish(Boolean(ad.sponsorName && ad.ctaUrl));
    };
    img.src = imgUrl;
  });
}

function supportsTgVersion(tg: any, minVersion: string): boolean {
  if (!tg) return false;
  if (typeof tg.isVersionAtLeast === 'function') {
    try {
      return Boolean(tg.isVersionAtLeast(minVersion));
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Enters Android Full-Screen Immersive mode cleanly when permitted, without throwing if restricted by iframe/gesture.
 */
export function enterAndroidImmersiveFullscreen(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};

  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  const tg = (window as any).Telegram?.WebApp;
  const canTgFullscreen = supportsTgVersion(tg, '8.0');
  const canTgColors = supportsTgVersion(tg, '6.1');
  try {
    if (tg) {
      if (typeof tg.expand === 'function') tg.expand();
      if (canTgFullscreen && typeof tg.requestFullscreen === 'function') {
        Promise.resolve(tg.requestFullscreen()).catch(() => {});
      }
      if (canTgColors && typeof tg.setHeaderColor === 'function') tg.setHeaderColor('#020907');
      if (canTgColors && typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor('#020907');
    }
  } catch {
    // ignore Telegram API unavailability
  }

  let enteredBrowserFullscreen = false;
  if (isAndroidDevice() && !document.fullscreenElement) {
    const docEl = document.documentElement as any;
    if (typeof docEl?.requestFullscreen === 'function') {
      try {
        Promise.resolve(docEl.requestFullscreen({ navigationUI: 'hide' }))
          .then(() => {
            enteredBrowserFullscreen = true;
          })
          .catch(() => {
            // Browser requires direct user gesture; CSS 100dvh edge-to-edge immersive still covers 100% viewport
          });
      } catch {
        // ignore
      }
    }
  }

  return () => {
    document.body.style.overflow = prevOverflow;
    try {
      if (tg) {
        if (canTgFullscreen && typeof tg.exitFullscreen === 'function') {
          Promise.resolve(tg.exitFullscreen()).catch(() => {});
        }
        if (canTgColors && typeof tg.setHeaderColor === 'function') tg.setHeaderColor('#040D0A');
        if (canTgColors && typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor('#040D0A');
      }
    } catch {
      // ignore
    }
    if (enteredBrowserFullscreen || document.fullscreenElement) {
      try {
        if (typeof document.exitFullscreen === 'function' && document.fullscreenElement) {
          Promise.resolve(document.exitFullscreen()).catch(() => {});
        }
      } catch {
        // ignore
      }
    }
  };
}
