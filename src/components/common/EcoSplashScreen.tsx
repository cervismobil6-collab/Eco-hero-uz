import React, { useEffect, useRef, useState } from 'react';
import { useEco } from '../../context/EcoContext';
import splashHeroEmblem from '../../assets/images/splash_hero_emblem_1796339842634.jpg';
import splashWorldBackdrop from '../../assets/images/splash_world_backdrop_1796339844409.jpg';
import splashWorldLandscape from '../../assets/images/splash_world_landscape_1796339844280.jpg';

const SPLASH_SEEN_STORAGE_KEY = 'ecohero_splash_seen';

export const EcoSplashScreen: React.FC = () => {
  const { bootstrapReady } = useEco();

  const isRepeatVisitRef = useRef<boolean>(false);
  if (!isRepeatVisitRef.current && typeof window !== 'undefined') {
    try {
      isRepeatVisitRef.current = sessionStorage.getItem(SPLASH_SEEN_STORAGE_KEY) === '1';
    } catch {
      isRepeatVisitRef.current = false;
    }
  }

  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [minDelayPassed, setMinDelayPassed] = useState(false);
  const [hardCapPassed, setHardCapPassed] = useState(false);
  const [emblemReady, setEmblemReady] = useState(true);
  const [backdropReady, setBackdropReady] = useState(true);

  useEffect(() => {
    const minMs = isRepeatVisitRef.current ? 320 : 1050;
    const capMs = isRepeatVisitRef.current ? 1450 : 2100;

    const minTimer = window.setTimeout(() => setMinDelayPassed(true), minMs);
    const capTimer = window.setTimeout(() => setHardCapPassed(true), capMs);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(capTimer);
    };
  }, []);

  useEffect(() => {
    if (!visible || exiting) return;
    if (!((bootstrapReady && minDelayPassed) || hardCapPassed)) return;

    try {
      sessionStorage.setItem(SPLASH_SEEN_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }

    setExiting(true);
    const fadeMs = isRepeatVisitRef.current ? 280 : 380;
    const doneTimer = window.setTimeout(() => {
      setVisible(false);
    }, fadeMs);

    return () => window.clearTimeout(doneTimer);
  }, [bootstrapReady, minDelayPassed, hardCapPassed, visible, exiting]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="EcoHero platformasi yuklanmoqda"
      className={`fixed inset-0 z-[260] flex flex-col justify-between overflow-hidden select-none bg-[#02140B] transition-all ${
        isRepeatVisitRef.current ? 'duration-300' : 'duration-400'
      } ease-out ${
        exiting ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{ height: '100dvh' }}
    >
      {/* Full-bleed Photorealistic 3D Green World Environment */}
      {backdropReady && (
        <picture aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full">
          <source media="(min-width: 768px)" srcSet={splashWorldLandscape} />
          <img
            src={splashWorldBackdrop}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropReady(false)}
            className="w-full h-full object-cover object-bottom"
          />
        </picture>
      )}

      {/* Fallback emerald gradient if background fails to decode */}
      {!backdropReady && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 60% at 50% 34%, rgba(16, 185, 129, 0.28) 0%, rgba(4, 48, 28, 0.88) 46%, #02140B 100%)',
          }}
        />
      )}

      {/* Measured Atmospheric Scrim for crisp Duolingo-grade contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(2, 20, 11, 0.16) 0%, rgba(2, 20, 11, 0.56) 62%, rgba(2, 16, 9, 0.72) 100%)',
        }}
      />

      {/* Ambient breathing emerald spotlight behind the 3D globe */}
      <div
        aria-hidden="true"
        className="eco-splash-aura pointer-events-none absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(88, 204, 2, 0.34) 0%, rgba(0, 245, 160, 0.16) 50%, transparent 74%)',
        }}
      />

      {/* Top Safe Area Spacer */}
      <div className="h-6 sm:h-10 shrink-0" />

      {/* Center Duolingo-Inspired Hero Stage */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center my-auto pb-14 sm:pb-16">
        {/* Photorealistic 3D Earth Globe + 'e' Leaf + Orbital Neon Ring */}
        <div className="eco-duo-pop relative flex items-center justify-center mb-3 sm:mb-4">
          <div className="eco-duo-float relative w-[206px] h-[206px] sm:w-[258px] sm:h-[258px] flex items-center justify-center">
            {emblemReady ? (
              <img
                src={splashHeroEmblem}
                alt="EcoHero 3D emblemasi"
                referrerPolicy="no-referrer"
                onError={() => setEmblemReady(false)}
                className="w-full h-full object-contain select-none pointer-events-none"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(circle closest-side, rgba(0,0,0,1) 70%, rgba(0,0,0,0.9) 81%, rgba(0,0,0,0.38) 91%, transparent 98%)',
                  maskImage:
                    'radial-gradient(circle closest-side, rgba(0,0,0,1) 70%, rgba(0,0,0,0.9) 81%, rgba(0,0,0,0.38) 91%, transparent 98%)',
                  filter: 'drop-shadow(0 18px 34px rgba(0, 245, 160, 0.28))',
                }}
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#58CC02] to-[#047857] flex items-center justify-center shadow-2xl border border-emerald-300/40">
                <span className="font-display text-6xl font-extrabold text-white">e</span>
              </div>
            )}
          </div>
        </div>

        {/* Bold Friendly Duolingo-Grade Wordmark */}
        <h1
          className="eco-duo-pop font-display text-[2.75rem] sm:text-[3.35rem] font-extrabold tracking-tight leading-none flex items-baseline justify-center"
          style={{
            animationDelay: '80ms',
            textShadow: '0 6px 24px rgba(0, 0, 0, 0.72)',
          }}
        >
          <span className="text-white drop-shadow-[0_3px_0_rgba(15,23,42,0.45)]">Eco</span>
          <span
            className="bg-gradient-to-b from-[#B8FF3D] via-[#58CC02] to-[#10B981] bg-clip-text text-transparent"
            style={{ filter: 'drop-shadow(0 3px 0 rgba(2, 44, 22, 0.75))' }}
          >
            Hero
          </span>
        </h1>

        {/* Clean High-Contrast Subtitle */}
        <div
          className="eco-duo-pop mt-2.5 flex items-center justify-center gap-3 w-full max-w-[330px] sm:max-w-[390px]"
          style={{ animationDelay: '130ms' }}
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-300/45 to-emerald-200/75" />
          <p className="text-[13px] sm:text-sm font-semibold tracking-wide text-emerald-50/95 whitespace-nowrap drop-shadow">
            O‘zbekiston Ekologik Platformasi
          </p>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-emerald-300/45 to-emerald-200/75" />
        </div>

        {/* Tactile Duolingo-Style Glossy Pill Progress Bar */}
        <div
          className="eco-duo-pop mt-7 sm:mt-8 w-full max-w-[232px] sm:max-w-[260px] flex flex-col items-center gap-2.5"
          style={{ animationDelay: '180ms' }}
        >
          <div
            aria-hidden="true"
            className="w-full h-3.5 rounded-full bg-[#031F12]/90 border border-emerald-300/30 p-[2.5px] shadow-[0_6px_18px_rgba(0,0,0,0.45),inset_0_2px_4px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            <div className="eco-duo-bar-fill relative h-full w-full rounded-full bg-gradient-to-r from-[#58CC02] via-[#7CEB1B] to-[#00F5A0] shadow-[0_0_12px_rgba(88,204,2,0.6)]">
              <div className="absolute inset-x-1.5 top-[1.5px] h-[3px] rounded-full bg-white/45" />
            </div>
          </div>

          <p className="text-xs sm:text-[13px] font-bold tracking-wide text-emerald-50/95 drop-shadow">
            Iltimos, kuting...
          </p>
        </div>
      </div>

      {/* Bottom Motto Anchored Cleanly Over Measured Scrim */}
      <div className="relative z-10 w-full shrink-0 pb-6 sm:pb-8 pt-10 bg-gradient-to-t from-[#021209]/85 via-[#021209]/35 to-transparent">
        <div className="mx-auto flex items-center justify-center gap-3 px-6 max-w-[340px] sm:max-w-[400px]">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-emerald-200/65" />
          <span className="text-[11px] sm:text-xs font-extrabold tracking-[0.26em] text-white/95 whitespace-nowrap drop-shadow">
            YASHIL KELAJAK UCHUN
          </span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-emerald-200/65" />
        </div>
      </div>
    </div>
  );
};
