import React, { useEffect, useRef, useState } from 'react';
import { useEco } from '../../context/EcoContext';

const SPLASH_SEEN_STORAGE_KEY = 'ecohero_splash_seen';

const SPLASH_PORTRAIT_URL = '/splash/splash-portrait.webp';
const SPLASH_LANDSCAPE_URL = '/splash/splash-landscape.webp';
const SPLASH_EMBLEM_URL = '/splash/sprout-emblem.webp';

// Tiny ~135-byte inline forest LQIP so frame 0 never shows an empty dark screen while WebP decodes
const PORTRAIT_LQIP_CSS =
  'url("data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAAAwBQCdASoUACQAPrlKoEqnJCMhsAqo4BcJZwDKeCHhSgjk6TNsRsFjol72/w08Pbr5IAD+86Ad+tlChPMf8//B5gQOLP+J9UyyRbPjLQfg7VFn0zZVV0R1MvGpU2lz9NdUmrvT6woBNZpoAAA=")';
const LANDSCAPE_LQIP_CSS =
  'url("data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAAAQBgCdASokABQAPrFMn0qnJKMhtVgMAOAWCWUAtOgWbKeaqW1Co19OISBuqM4HyJBzB75yXBHafaAA+/8v2gri6jtr+9VeqU8Kapkj4GtuRwbztG+gnss4YHdWpXauC/SFeddaXkCWAJm9kJARUXgVGgLgyeB2gIAAAA==")';

export const EcoSplashScreen: React.FC = () => {
  const { bootstrapReady, startupProgress } = useEco();

  const isRepeatVisitRef = useRef<boolean>(false);
  if (!isRepeatVisitRef.current && typeof window !== 'undefined') {
    try {
      isRepeatVisitRef.current = sessionStorage.getItem(SPLASH_SEEN_STORAGE_KEY) === '1';
    } catch {
      isRepeatVisitRef.current = false;
    }
  }

  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [emblemReady, setEmblemReady] = useState(true);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [backdropLoaded, setBackdropLoaded] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      // On repeat navigations the browser already holds the preloaded image in memory
      return isRepeatVisitRef.current;
    } catch {
      return false;
    }
  });

  // Ensure cached/preloaded splash backdrop is visible immediately without waiting for onLoad
  useEffect(() => {
    const img = bgImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setBackdropLoaded(true);
    }

    // Warm Cache Storage quietly for offline / instant repeat visits
    if (typeof window !== 'undefined' && 'caches' in window) {
      const warmCache = () => {
        caches
          .open('ecohero-splash-v1')
          .then((cache) => cache.addAll([SPLASH_PORTRAIT_URL, SPLASH_LANDSCAPE_URL, SPLASH_EMBLEM_URL]))
          .catch(() => {});
      };
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
      if (typeof ric === 'function') {
        ric(warmCache, { timeout: 1500 });
      } else {
        globalThis.setTimeout(warmCache, 400);
      }
    }
  }, []);

  // Tie exit strictly to real startup readiness (no artificial minMs delay or fake 100%)
  useEffect(() => {
    if (!visible || exiting || !bootstrapReady) return;

    try {
      sessionStorage.setItem(SPLASH_SEEN_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }

    // Allow the bar to finish reaching 100% cleanly before crossfading out
    const settleMs = isRepeatVisitRef.current ? 90 : 180;
    const fadeMs = isRepeatVisitRef.current ? 200 : 260;

    let doneTimer = 0;
    const settleTimer = window.setTimeout(() => {
      setExiting(true);
      doneTimer = window.setTimeout(() => {
        setVisible(false);
      }, fadeMs);
    }, settleMs);

    return () => {
      window.clearTimeout(settleTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [bootstrapReady, visible, exiting]);

  if (!visible) return null;

  const clampedProgress = bootstrapReady ? 100 : Math.max(18, Math.min(96, startupProgress));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="EcoHero platformasi yuklanmoqda"
      className={`fixed inset-0 z-[260] flex flex-col justify-between overflow-hidden select-none bg-[#F5F1E7] transition-all duration-300 ease-out ${
        exiting ? 'opacity-0 scale-[1.015] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{ height: '100dvh' }}
    >
      {/* Ready Sunlit Cream-Beige Gradient + Instant Inline LQIP Forest Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: '#F5F1E7',
          backgroundImage: `radial-gradient(ellipse 90% 60% at 50% 34%, rgba(245, 241, 231, 0.72) 0%, rgba(232, 220, 197, 0.85) 55%, #E8DCC5 100%), ${
            typeof window !== 'undefined' && window.innerWidth >= 768 ? LANDSCAPE_LQIP_CSS : PORTRAIT_LQIP_CSS
          }`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Full-bleed Authentic Nature Landscape Photograph (Cached WebP + Smooth Fade-In) */}
      {!backdropFailed && (
        <picture aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full">
          <source media="(min-width: 768px)" srcSet={SPLASH_LANDSCAPE_URL} />
          <img
            ref={bgImgRef}
            src={SPLASH_PORTRAIT_URL}
            alt=""
            fetchPriority="high"
            decoding="sync"
            referrerPolicy="no-referrer"
            onLoad={() => setBackdropLoaded(true)}
            onError={() => setBackdropFailed(true)}
            className={`w-full h-full object-cover object-center transition-opacity duration-300 ease-out ${
              backdropLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </picture>
      )}

      {/* Measured Warm Cream Daylight Scrim for crisp contrast over natural photography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(245, 241, 231, 0.62) 0%, rgba(245, 241, 231, 0.76) 48%, rgba(232, 220, 197, 0.88) 100%)',
        }}
      />

      {/* Top Safe Area Spacer */}
      <div className="h-6 sm:h-10 shrink-0" />

      {/* Center Hero Stage (Immediate Render — Zero Image-Wait Blocking) */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center my-auto pb-12 sm:pb-14">
        {/* Authentic Macro Oak Sapling Photograph Medallion */}
        <div className="relative flex items-center justify-center mb-5">
          <div className="eco-duo-float relative w-[144px] h-[144px] sm:w-[172px] sm:h-[172px] rounded-full overflow-hidden border-[3px] border-[#3F7950]/55 shadow-[0_18px_44px_rgba(38,53,42,0.22)] ring-4 ring-[#F5F1E7]/85 bg-gradient-to-br from-[#F5F1E7] via-[#E8DCC5] to-[#D6A83E]/30">
            {emblemReady ? (
              <img
                src={SPLASH_EMBLEM_URL}
                alt="EcoHero — jonli ko'chat"
                fetchPriority="high"
                decoding="sync"
                referrerPolicy="no-referrer"
                onError={() => setEmblemReady(false)}
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#3F7950] to-[#69A96B] flex items-center justify-center">
                <span className="font-display text-5xl font-extrabold text-[#F5F1E7]">E</span>
              </div>
            )}
          </div>
        </div>

        {/* Crisp Brand Wordmark */}
        <h1
          className="font-display text-[2.75rem] sm:text-[3.35rem] font-extrabold tracking-tight leading-none flex items-baseline justify-center"
        >
          <span className="text-[#26352A]">Eco</span>
          <span className="text-[#3F7950]">
            Hero
          </span>
        </h1>

        {/* Clean High-Contrast Subtitle */}
        <div className="mt-2.5 flex items-center justify-center gap-3 w-full max-w-[330px] sm:max-w-[390px]">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#8B6545]/45 to-[#3F7950]/55" />
          <p className="text-[13px] sm:text-sm font-semibold tracking-wide text-[#26352A] whitespace-nowrap">
            O‘zbekiston Ekologik Platformasi
          </p>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#8B6545]/45 to-[#3F7950]/55" />
        </div>

        {/* Tactile Forest Green & Gold Progress Bar Bound Strictly to Real Startup Readiness */}
        <div className="mt-7 sm:mt-8 w-full max-w-[232px] sm:max-w-[260px] flex flex-col items-center gap-2.5">
          <div
            role="progressbar"
            aria-valuenow={clampedProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-3.5 rounded-full bg-[#E8DCC5] border border-[#8B6545]/30 p-[2.5px] shadow-inner overflow-hidden"
          >
            <div
              className="eco-progress-sheen relative h-full rounded-full bg-gradient-to-r from-[#3F7950] via-[#69A96B] to-[#D6A83E] transition-[width] duration-200 ease-out"
              style={{ width: `${clampedProgress}%` }}
            >
              <div className="absolute inset-x-1.5 top-[1.5px] h-[3px] rounded-full bg-white/45" />
            </div>
          </div>

          <p className="text-xs sm:text-[13px] font-bold tracking-wide text-[#73776C]">
            Iltimos, kuting...
          </p>
        </div>
      </div>

      {/* Bottom Motto Anchored Cleanly Over Warm Beige Scrim */}
      <div className="relative z-10 w-full shrink-0 pb-6 sm:pb-8 pt-10 bg-gradient-to-t from-[#E8DCC5]/95 via-[#F5F1E7]/50 to-transparent">
        <div className="mx-auto flex items-center justify-center gap-3 px-6 max-w-[340px] sm:max-w-[400px]">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#8B6545]/50" />
          <span className="text-[11px] sm:text-xs font-extrabold tracking-[0.26em] text-[#26352A] whitespace-nowrap">
            YASHIL KELAJAK UCHUN
          </span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#8B6545]/50" />
        </div>
      </div>
    </div>
  );
};
