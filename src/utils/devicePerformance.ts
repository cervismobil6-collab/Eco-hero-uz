import { useEffect, useState } from 'react';

export type DeviceClass = 'mobile' | 'tablet' | 'laptop' | 'desktop' | 'tv';
export type PerfTier = 'low' | 'balanced' | 'high';
export type PerfPreference = 'auto' | PerfTier;

export interface DeviceProfile {
  deviceClass: DeviceClass;
  perfTier: PerfTier;
  perfPreference: PerfPreference;
  viewportWidth: number;
  viewportHeight: number;
  isMobile: boolean;
  isTablet: boolean;
  isLaptop: boolean;
  isDesktop: boolean;
  isTV: boolean;
  isTouch: boolean;
  isLowPerf: boolean;
  prefersReducedMotion: boolean;
}

const PERF_PREF_KEY = 'ecohero_perf_mode_v1';
const SMART_TV_UA_RE =
  /(smart-tv|smarttv|tizen|web0s|webos|bravia|hbbtv|netcast|googletv|android tv|appletv|aftt|aftb|afts|aftm|viera|philips|xbox|playstation)/i;

let watchdogDowngradedTier: PerfTier | null = null;
let watchdogInitialized = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(fn => {
    try {
      fn();
    } catch {
      // ignore subscriber error
    }
  });
}

export function getPerfPreference(): PerfPreference {
  if (typeof window === 'undefined') return 'auto';
  try {
    const raw = window.localStorage.getItem(PERF_PREF_KEY);
    if (raw === 'low' || raw === 'balanced' || raw === 'high' || raw === 'auto') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

export function setPerfPreference(pref: PerfPreference): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PERF_PREF_KEY, pref);
    } catch {
      // ignore storage errors
    }
  }
  if (pref !== 'auto') {
    watchdogDowngradedTier = null;
  }
  applyDeviceAttributesToDom();
  notifyListeners();
}

export function detectDeviceClass(width?: number): DeviceClass {
  if (typeof window === 'undefined') return 'desktop';
  const w = width ?? window.innerWidth ?? 1280;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  if (w >= 1920 || SMART_TV_UA_RE.test(ua)) {
    return 'tv';
  }
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  if (w < 1440) return 'laptop';
  return 'desktop';
}

function detectPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function detectIsTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) {
    return true;
  }
  return 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
}

export function detectHardwarePerfTier(): PerfTier {
  if (typeof window === 'undefined') return 'high';
  if (detectPrefersReducedMotion()) return 'low';

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  const memoryGb = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined;
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined;
  const saveData = Boolean(nav.connection?.saveData);
  const netType = String(nav.connection?.effectiveType || '').toLowerCase();
  const isSlowNet = saveData || netType === 'slow-2g' || netType === '2g';
  const ua = nav.userAgent || '';
  const isSmartTv = SMART_TV_UA_RE.test(ua);
  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth || 1280;

  // Low-RAM or dual-core phones / budget TVs / Data Saver
  if (
    isSlowNet ||
    (memoryGb !== undefined && memoryGb <= 2) ||
    (cores !== undefined && cores <= 2)
  ) {
    return 'low';
  }

  // Older/mid-budget phones, 3-4GB RAM tablets, or Smart TV WebViews often struggle with heavy stacked blurs
  if (
    isSmartTv ||
    (memoryGb !== undefined && memoryGb <= 4) ||
    (cores !== undefined && cores <= 4) ||
    (width < 768 && dpr <= 2 && memoryGb === undefined && cores === undefined)
  ) {
    return 'balanced';
  }

  return 'high';
}

export function resolveEffectivePerfTier(): PerfTier {
  const pref = getPerfPreference();
  if (pref !== 'auto') return pref;

  const hardwareTier = detectHardwarePerfTier();
  if (!watchdogDowngradedTier) return hardwareTier;

  const rank: Record<PerfTier, number> = { low: 0, balanced: 1, high: 2 };
  return rank[watchdogDowngradedTier] < rank[hardwareTier]
    ? watchdogDowngradedTier
    : hardwareTier;
}

export function computeDeviceProfile(): DeviceProfile {
  const w = typeof window !== 'undefined' ? window.innerWidth || 1280 : 1280;
  const h = typeof window !== 'undefined' ? window.innerHeight || 720 : 720;
  const deviceClass = detectDeviceClass(w);
  const perfPreference = getPerfPreference();
  const perfTier = resolveEffectivePerfTier();
  const prefersReducedMotion = detectPrefersReducedMotion();
  const isTouch = detectIsTouchDevice();

  return {
    deviceClass,
    perfTier,
    perfPreference,
    viewportWidth: w,
    viewportHeight: h,
    isMobile: deviceClass === 'mobile',
    isTablet: deviceClass === 'tablet',
    isLaptop: deviceClass === 'laptop',
    isDesktop: deviceClass === 'desktop',
    isTV: deviceClass === 'tv',
    isTouch,
    isLowPerf: perfTier === 'low' || prefersReducedMotion,
    prefersReducedMotion,
  };
}

export function applyDeviceAttributesToDom(): DeviceProfile {
  const profile = computeDeviceProfile();
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-perf-tier', profile.perfTier);
    root.setAttribute('data-device-class', profile.deviceClass);
    root.setAttribute('data-tv-mode', profile.isTV ? 'true' : 'false');
    root.setAttribute('data-touch', profile.isTouch ? 'true' : 'false');
  }
  return profile;
}

/**
 * Lightweight background FPS watchdog:
 * Checks frame pacing only briefly after startup/navigation in 'auto' mode.
 * If a weak phone or TV WebView stalls (<22 FPS), smoothly downgrades blur/animation tier.
 */
export function startAdaptivePerfMonitor(): () => void {
  if (typeof window === 'undefined') return () => {};

  applyDeviceAttributesToDom();

  const onResize = () => {
    applyDeviceAttributesToDom();
    notifyListeners();
  };

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onResize, { passive: true });

  let motionMql: MediaQueryList | null = null;
  const onMotionChange = () => {
    applyDeviceAttributesToDom();
    notifyListeners();
  };
  if (typeof window.matchMedia === 'function') {
    motionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof motionMql.addEventListener === 'function') {
      motionMql.addEventListener('change', onMotionChange);
    }
  }

  let rafId = 0;
  if (!watchdogInitialized && getPerfPreference() === 'auto') {
    watchdogInitialized = true;
    let frameCount = 0;
    let slowWindows = 0;
    let windowStart = performance.now();

    const sample = (now: number) => {
      if (document.hidden || getPerfPreference() !== 'auto') return;
      frameCount += 1;
      const elapsed = now - windowStart;
      if (elapsed >= 900) {
        const fps = (frameCount * 1000) / Math.max(1, elapsed);
        if (fps < 22) {
          slowWindows += 1;
          if (slowWindows >= 2) {
            const current = resolveEffectivePerfTier();
            if (current === 'high') {
              watchdogDowngradedTier = 'balanced';
              applyDeviceAttributesToDom();
              notifyListeners();
            } else if (current === 'balanced') {
              watchdogDowngradedTier = 'low';
              applyDeviceAttributesToDom();
              notifyListeners();
              return;
            }
          }
        } else {
          slowWindows = 0;
        }
        frameCount = 0;
        windowStart = now;
        if (watchdogDowngradedTier === 'low') return;
      }
      // Stop sampling once we've monitored the first ~6 seconds
      if (now < 12000) {
        rafId = window.requestAnimationFrame(sample);
      }
    };
    rafId = window.requestAnimationFrame(sample);
  }

  return () => {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onResize);
    if (motionMql && typeof motionMql.removeEventListener === 'function') {
      motionMql.removeEventListener('change', onMotionChange);
    }
    if (rafId) window.cancelAnimationFrame(rafId);
  };
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(() => computeDeviceProfile());

  useEffect(() => {
    const sync = () => {
      setProfile(prev => {
        const next = applyDeviceAttributesToDom();
        if (
          prev.deviceClass === next.deviceClass &&
          prev.perfTier === next.perfTier &&
          prev.perfPreference === next.perfPreference &&
          prev.isLowPerf === next.isLowPerf &&
          prev.isTV === next.isTV &&
          prev.isTouch === next.isTouch &&
          prev.prefersReducedMotion === next.prefersReducedMotion &&
          Math.abs(prev.viewportWidth - next.viewportWidth) < 8
        ) {
          return prev;
        }
        return next;
      });
    };

    sync();
    listeners.add(sync);
    window.addEventListener('resize', sync, { passive: true });
    return () => {
      listeners.delete(sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  return profile;
}
