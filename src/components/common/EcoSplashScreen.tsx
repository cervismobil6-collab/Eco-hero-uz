import React, { useEffect, useId, useRef, useState } from 'react';
import { useEco } from '../../context/EcoContext';
import ecoCityPanorama from '../../assets/images/futuristic_eco_city_bg_1796305332736.jpg';

const SPLASH_SEEN_STORAGE_KEY = 'ecohero_splash_seen';

const FloatingLeaf: React.FC<{
  className?: string;
  flip?: boolean;
  delay?: string;
}> = ({ className = '', flip = false, delay = '0s' }) => {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      style={{ animationDelay: delay }}
      className={`eco-splash-leaf pointer-events-none select-none ${className}`}
    >
      <g transform={flip ? 'translate(64,0) scale(-1,1)' : undefined}>
        <defs>
          <linearGradient id={gradId} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B8FF3D" />
            <stop offset="48%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#045D33" />
          </linearGradient>
        </defs>
        <path
          d="M54 10C30 10 13 24 11 47C10.7 50.2 12.2 52.8 14.5 53.5C36 53 52 38 54 10Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M12 52C24 41 37 26 51 12"
          stroke="#D9FF8B"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        <path
          d="M24 39L21 29M34 29L32 20M29 34L39 36M21 43L31 45"
          stroke="#A7F3D0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
      </g>
    </svg>
  );
};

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

  // Enforce clean showcase timing on first open, snappy transition on repeat opens
  useEffect(() => {
    const minMs = isRepeatVisitRef.current ? 320 : 950;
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
      className={`fixed inset-0 z-[260] flex flex-col justify-between overflow-hidden select-none transition-all ${
        isRepeatVisitRef.current ? 'duration-300' : 'duration-400'
      } ease-out ${
        exiting ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        height: '100dvh',
        background:
          'radial-gradient(ellipse 90% 60% at 50% 34%, rgba(16, 185, 129, 0.28) 0%, rgba(4, 48, 28, 0.88) 46%, #02140B 100%)',
      }}
    >
      {/* Subtle sunbeams & volumetric emerald atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="eco-splash-aura absolute left-1/2 top-[29%] -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(52, 245, 130, 0.36) 0%, rgba(16, 185, 129, 0.16) 48%, transparent 74%)',
          }}
        />
        {/* Soft diagonal light rays */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[140%] h-[55%] opacity-25"
          style={{
            background:
              'conic-gradient(from 180deg at 50% 0%, transparent 140deg, rgba(167, 243, 208, 0.25) 172deg, rgba(0, 245, 160, 0.2) 182deg, transparent 220deg)',
          }}
        />
      </div>

      {/* Natural drifting botanical leaves around screen edges */}
      <FloatingLeaf
        className="absolute -top-3 -left-3 sm:top-4 sm:left-8 w-20 h-20 sm:w-24 sm:h-24 opacity-85 drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
        delay="0s"
      />
      <FloatingLeaf
        className="absolute top-12 right-4 sm:top-10 sm:right-14 w-10 h-10 sm:w-14 sm:h-14 opacity-75 drop-shadow-[0_8px_14px_rgba(0,0,0,0.4)]"
        flip
        delay="0.8s"
      />
      <FloatingLeaf
        className="hidden sm:block absolute top-[38%] left-10 w-10 h-10 opacity-60"
        delay="1.4s"
      />
      <FloatingLeaf
        className="absolute top-[38%] right-4 sm:right-12 w-10 h-10 sm:w-12 sm:h-12 opacity-75"
        flip
        delay="1.9s"
      />
      <FloatingLeaf
        className="absolute top-[57%] left-6 sm:left-20 w-11 h-11 opacity-65"
        delay="2.4s"
      />

      {/* Top Spacer */}
      <div className="h-3 sm:h-6 shrink-0" />

      {/* Center Showcase: 3D Globe + 3D 'e' Leaf Emblem + Orbital Ring + Branding + Loader */}
      <div className="relative z-10 flex flex-col items-center justify-center px-5 text-center my-auto pb-4 sm:pb-10">
        {/* 3D Globe & Centered 3D Logo Stage */}
        <div className="eco-splash-enter relative flex items-center justify-center w-[196px] h-[184px] sm:w-[260px] sm:h-[242px] mb-1.5 sm:mb-3">
          {/* Luminous 3D Earth Globe */}
          <div
            aria-hidden="true"
            className="relative w-[172px] h-[172px] sm:w-[228px] sm:h-[228px] rounded-full overflow-hidden border border-emerald-300/35"
            style={{
              background:
                'radial-gradient(circle at 38% 24%, #4AF58E 0%, #109B54 34%, #064E2E 68%, #021E12 100%)',
              boxShadow:
                '0 0 42px rgba(34, 245, 130, 0.34), inset 0 -22px 44px rgba(1, 20, 11, 0.85), inset 0 6px 24px rgba(180, 255, 80, 0.32)',
            }}
          >
            {/* Stylized Green Continents Overlay */}
            <svg viewBox="0 0 200 200" className="w-full h-full opacity-55 mix-blend-screen">
              <defs>
                <linearGradient id="ecoGlobeLand" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#9EFF52" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.35" />
                </linearGradient>
              </defs>
              <path
                d="M36 52C52 38 78 32 95 45C108 55 98 70 84 74C72 77 65 88 53 91C41 94 25 80 30 64Z"
                fill="url(#ecoGlobeLand)"
              />
              <path
                d="M116 32C138 28 164 42 172 62C177 75 162 94 146 96C134 97 124 85 112 78C104 73 102 45 116 32Z"
                fill="url(#ecoGlobeLand)"
              />
              <path
                d="M66 102C88 94 114 98 124 118C132 134 116 164 96 168C78 171 58 148 56 128C54 114 58 106 66 102Z"
                fill="url(#ecoGlobeLand)"
              />
              <path
                d="M136 112C152 108 170 116 174 134C178 148 162 162 146 158C136 155 128 122 136 112Z"
                fill="url(#ecoGlobeLand)"
              />
              {/* Subtle longitude / latitude meridian highlights */}
              <ellipse cx="100" cy="100" rx="92" ry="34" fill="none" stroke="#A7F3D0" strokeOpacity="0.18" strokeWidth="1" />
              <ellipse cx="100" cy="100" rx="54" ry="96" fill="none" stroke="#A7F3D0" strokeOpacity="0.14" strokeWidth="1" />
            </svg>
            {/* Atmospheric top rim sheen */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 50% 6%, rgba(205, 255, 180, 0.35), transparent 46%)',
              }}
            />
          </div>

          {/* 3D Orbital Neon Light Ring + Centered 'e' & Leaf Sculpted Emblem */}
          <svg
            viewBox="0 0 260 240"
            className="absolute inset-0 w-full h-full drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ecoLogoBody" x1="55" y1="45" x2="185" y2="195" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#D4FF4F" />
                <stop offset="45%" stopColor="#2EE86D" />
                <stop offset="100%" stopColor="#047843" />
              </linearGradient>
              <linearGradient id="ecoLogoInner" x1="80" y1="60" x2="165" y2="170" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ECFF9E" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
              <linearGradient id="ecoOrbitNeon" x1="15" y1="155" x2="245" y2="85" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#00F5A0" stopOpacity="0.15" />
                <stop offset="30%" stopColor="#B8FF3D" stopOpacity="0.95" />
                <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#00F5A0" stopOpacity="0.2" />
              </linearGradient>
              <filter id="ecoNeonGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Back half of glowing orbital ring */}
            <g transform="rotate(-17 130 124)">
              <path
                d="M 18 124 A 112 31 0 0 1 242 124"
                fill="none"
                stroke="#22C55E"
                strokeOpacity="0.45"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>

            {/* Sculpted 3D lowercase 'e' with eco-leaf */}
            <g>
              {/* Soft outer ambient halo */}
              <circle cx="130" cy="126" r="56" fill="#00F5A0" fillOpacity="0.12" />
              {/* Primary 3D 'e' shape */}
              <path
                d="M174 114C172 86 151 67 123 68C91 69 68 95 69 127C70 160 95 184 128 184C149 184 166 174 176 157L153 145C146 156 138 161 127 161C110 161 98 150 96 134H174C175 127 175 120 174 114ZM97 114C100 100 111 91 124 91C137 91 146 99 149 114H97Z"
                fill="url(#ecoLogoBody)"
                stroke="#D9FF8E"
                strokeOpacity="0.5"
                strokeWidth="1.8"
              />
              {/* Beveled inner ribbon highlight */}
              <path
                d="M84 134C87 104 109 82 141 82C152 82 161 86 167 93"
                fill="none"
                stroke="url(#ecoLogoInner)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeOpacity="0.55"
              />
              {/* Sprouting 3D emerald leaf on top-right */}
              <path
                d="M196 42C169 44 150 59 148 85C148 88 150 91 154 91C178 90 194 72 196 42Z"
                fill="url(#ecoLogoBody)"
                stroke="#E5FFB0"
                strokeWidth="1.6"
              />
              <path
                d="M152 87C165 73 179 59 192 46"
                stroke="#F2FFC8"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </g>

            {/* Front bright half of glowing orbital ring + light flare */}
            <g transform="rotate(-17 130 124)" filter="url(#ecoNeonGlow)">
              <path
                d="M 18 124 A 112 31 0 0 0 242 124"
                fill="none"
                stroke="url(#ecoOrbitNeon)"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <circle cx="228" cy="112" r="4" fill="#FFFFFF" />
              <circle cx="32" cy="135" r="3" fill="#B8FF3D" />
            </g>
          </svg>
        </div>

        {/* Dual-Tone EcoHero Brand Title */}
        <h1 className="eco-splash-enter font-display text-[2.65rem] sm:text-5xl md:text-[3.35rem] font-extrabold tracking-tight leading-none flex items-baseline justify-center drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
          <span
            className="bg-gradient-to-b from-white via-slate-100 to-emerald-100 bg-clip-text text-transparent"
          >
            Eco
          </span>
          <span className="inline-flex items-baseline bg-gradient-to-r from-[#B8FF3D] via-[#22E564] to-[#00F5A0] bg-clip-text text-transparent">
            Her
            <span className="relative inline-flex items-center justify-center">
              <span>o</span>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <path
                  d="M18 5C11 5 6 9.5 6 16.5C6 17.5 6.8 18.2 7.8 18.2C14.2 18 18 13.5 18 5Z"
                  fill="#042213"
                  stroke="#B8FF3D"
                  strokeWidth="1.4"
                />
                <path d="M7.5 16.8L16 7.2" stroke="#D9FF8B" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </span>
          </span>
        </h1>

        {/* Subtitle flanked by soft emerald hairlines */}
        <div className="eco-splash-enter mt-2.5 flex items-center justify-center gap-3 w-full max-w-[330px] sm:max-w-[380px]">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-400/50 to-emerald-300/75" />
          <p className="text-[12.5px] sm:text-sm font-semibold tracking-wide text-emerald-50/95 whitespace-nowrap">
            O‘zbekiston Ekologik Platformasi
          </p>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-emerald-400/50 to-emerald-300/75" />
        </div>

        {/* Modern Circular Glowing Leaf Loader + Status */}
        <div className="eco-splash-enter mt-6 sm:mt-7 flex flex-col items-center gap-3">
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
            {/* Soft neon outer glow */}
            <div className="absolute inset-0 rounded-full bg-[#00F5A0]/20 blur-md" />

            {/* Dual rotating neon arcs */}
            <svg viewBox="0 0 64 64" className="w-full h-full eco-splash-spin" aria-hidden="true">
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke="rgba(16, 185, 129, 0.22)"
                strokeWidth="3.5"
              />
              <path
                d="M 32 6 A 26 26 0 0 1 58 32"
                fill="none"
                stroke="#B8FF3D"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M 32 58 A 26 26 0 0 1 6 32"
                fill="none"
                stroke="#00F5A0"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeOpacity="0.85"
              />
            </svg>

            {/* Centered Leaf Core */}
            <div className="absolute inset-0 flex items-center justify-center">
              <svg viewBox="0 0 28 28" className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true">
                <path
                  d="M22 6C13 6 7 11.5 6.5 20.5C6.4 21.6 7.3 22.5 8.4 22.4C17.2 22 22 16.5 22 6Z"
                  fill="#7DFF3B"
                  stroke="#E5FFAD"
                  strokeWidth="1.2"
                />
                <path
                  d="M7.5 21C12 16.5 16.5 11.5 20.5 7.2"
                  stroke="#042E1A"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <p className="text-sm sm:text-[15px] font-bold tracking-wide text-white drop-shadow">
            Iltimos, kuting...
          </p>
        </div>
      </div>

      {/* Bottom Motto + Scenic Eco-City, River & Wind Turbine Horizon */}
      <div className="relative z-10 w-full shrink-0">
        {/* Motto Block */}
        <div className="relative z-20 flex flex-col items-center px-6 -mb-5 sm:-mb-7">
          <div className="flex items-center justify-center gap-3 w-full max-w-[320px] sm:max-w-[380px]">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-emerald-300/60" />
            <span className="text-[11px] sm:text-xs font-extrabold tracking-[0.26em] text-emerald-100/95 whitespace-nowrap">
              YASHIL KELAJAK UCHUN
            </span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-emerald-300/60" />
          </div>
          <div className="mt-1.5 flex items-center justify-center gap-2.5 w-full max-w-[240px]">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#00F5A0]/55" />
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#7DFF3B]" aria-hidden="true">
              <path
                d="M19 5C11.5 5 6.5 9.8 6 17.5C6 18.4 6.7 19 7.6 19C15 18.6 19 14 19 5Z"
                fill="currentColor"
              />
              <path d="M7.2 17.8L16.8 7.5" stroke="#032614" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#00F5A0]/55" />
          </div>
        </div>

        {/* Blended Panoramic Eco-City Horizon */}
        <div className="relative h-[138px] sm:h-[205px] md:h-[230px] w-full overflow-hidden">
          <img
            src={ecoCityPanorama}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-bottom saturate-125 brightness-95"
            style={{
              WebkitMaskImage:
                'linear-gradient(to top, rgba(0,0,0,1) 52%, rgba(0,0,0,0.68) 76%, transparent 100%)',
              maskImage:
                'linear-gradient(to top, rgba(0,0,0,1) 52%, rgba(0,0,0,0.68) 76%, transparent 100%)',
            }}
          />
          {/* Emerald atmosphere harmonizer + bottom vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#021209]/70 via-emerald-950/20 to-transparent mix-blend-multiply"
          />
          {/* Subtle foreground leaf accents framing the bottom corners */}
          <FloatingLeaf
            className="absolute -bottom-4 -left-4 w-24 h-24 sm:w-28 sm:h-28 opacity-75 blur-[1px]"
            delay="0.6s"
          />
          <FloatingLeaf
            className="absolute -bottom-4 -right-4 w-24 h-24 sm:w-28 sm:h-28 opacity-75 blur-[1px]"
            flip
            delay="1.2s"
          />
        </div>
      </div>
    </div>
  );
};
