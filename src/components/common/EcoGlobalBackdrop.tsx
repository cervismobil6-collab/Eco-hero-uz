import React from 'react';
import { NationalPatternId } from '../../types/eco';
import { NationalPatternBg } from './NationalPatternBg';
import homeWorldLandscapeImg from '../../assets/images/eco_home_bg_landscape_1796203405636.jpg';
import homeWorldPortraitImg from '../../assets/images/eco_home_bg_portrait_1796203405411.jpg';
import futuristicCityBgImg from '../../assets/images/futuristic_eco_city_bg_1796305332736.jpg';
import valleyRiverBgImg from '../../assets/images/futuristic_valley_river_bg_1796305333000.jpg';
import heroForestBgImg from '../../assets/images/hero_eco_forest_1795179384249.jpg';
import kabinetEarthBgImg from '../../assets/images/kabinet_earth_sprout_1795606728116.jpg';

interface EcoGlobalBackdropProps {
  activeTab?: string;
  pattern?: NationalPatternId;
  patternOpacity?: number;
}

type SceneVariant = 'home' | 'ai' | 'shop' | 'valley' | 'cabinet';

function resolveSceneVariant(activeTab?: string): SceneVariant {
  const tab = String(activeTab || 'home').toLowerCase();
  if (['ai', 'quiz', 'knowledge', 'innovation'].includes(tab)) return 'ai';
  if (['shop', 'coins', 'coin', 'rewards', 'eco_rewards', 'partners'].includes(tab)) return 'shop';
  if (
    [
      'missions',
      'tasks',
      'eco_bilim',
      'bilim',
      'eco_tests',
      'championship',
      'battle',
      'school_battle',
      'rating',
      'leaderboard',
      'school',
      'ambassador',
      'impact',
      'analytics',
      'media',
      'creator',
      'report',
      'referral',
      'referrals',
      'invite',
    ].includes(tab)
  ) {
    return 'valley';
  }
  if (['admin', 'profile', 'user'].includes(tab)) return 'cabinet';
  return 'home';
}

const SCENE_CONFIG: Record<
  SceneVariant,
  {
    desktopSrc: string;
    mobileSrc?: string;
    scrimGradient: string;
    topGlowColor: string;
  }
> = {
  home: {
    desktopSrc: homeWorldLandscapeImg,
    mobileSrc: homeWorldPortraitImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 18, 12, 0.60) 0%, rgba(2, 22, 15, 0.56) 44%, rgba(2, 16, 11, 0.72) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.16)',
  },
  ai: {
    desktopSrc: futuristicCityBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 18, 12, 0.72) 0%, rgba(2, 22, 15, 0.68) 46%, rgba(1, 13, 9, 0.80) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.22)',
  },
  shop: {
    desktopSrc: heroForestBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 18, 12, 0.64) 0%, rgba(3, 23, 15, 0.60) 48%, rgba(2, 15, 10, 0.76) 100%)',
    topGlowColor: 'rgba(251, 191, 36, 0.12)',
  },
  valley: {
    desktopSrc: valleyRiverBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 18, 12, 0.66) 0%, rgba(2, 21, 14, 0.62) 48%, rgba(1, 14, 9, 0.78) 100%)',
    topGlowColor: 'rgba(16, 185, 129, 0.16)',
  },
  cabinet: {
    desktopSrc: kabinetEarthBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 18, 12, 0.68) 0%, rgba(2, 20, 14, 0.65) 50%, rgba(1, 13, 9, 0.80) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.18)',
  },
};

/**
 * Futuristic Green World Fixed Panoramic Backdrop
 * - Fixed viewport background across all non-map views (desktop & Telegram Mini App)
 * - Cohesive section-specific eco landscapes layered with sunbeams, edge foliage, and emerald glass contrast scrim
 */
export const EcoGlobalBackdrop: React.FC<EcoGlobalBackdropProps> = ({
  activeTab = 'home',
  pattern = 'atlas',
  patternOpacity = 0.032,
}) => {
  const variant = resolveSceneVariant(activeTab);
  const scene = SCENE_CONFIG[variant];

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-[#02120C]"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Fallback deep emerald atmospheric gradient (instant 0ms paint before image decode) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, #02140D 0%, #052619 46%, #031A11 78%, #010D08 100%)',
        }}
      />

      {/* Panoramic Futuristic Green World Background Image */}
      {scene.mobileSrc ? (
        <>
          <img
            src={scene.mobileSrc}
            alt=""
            loading="eager"
            decoding="async"
            className="sm:hidden absolute inset-0 w-full h-full object-cover object-center scale-[1.02] transition-opacity duration-500"
          />
          <img
            src={scene.desktopSrc}
            alt=""
            loading="eager"
            decoding="async"
            className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center scale-[1.02] transition-opacity duration-500"
          />
        </>
      ) : (
        <img
          src={scene.desktopSrc}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02] transition-opacity duration-500"
        />
      )}

      {/* Controlled 60-72% Dark Emerald Overlay for Guaranteed Text & Card Contrast */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{ background: scene.scrimGradient }}
      />

      {/* Luminous Sunlight & Emerald Horizon Mist */}
      <div
        className="eco-sunbeam absolute -top-28 left-1/2 -translate-x-1/2 w-[125vw] max-w-[1200px] h-[520px] rounded-full blur-3xl"
        style={{
          background: `radial-gradient(ellipse at center, ${scene.topGlowColor} 0%, rgba(16, 185, 129, 0.08) 45%, transparent 74%)`,
        }}
      />
      <div
        className="hidden sm:block absolute -top-16 right-[8%] w-[520px] h-[560px] rotate-[-24deg] opacity-40 blur-2xl"
        style={{
          background:
            'linear-gradient(180deg, rgba(167, 243, 208, 0.16) 0%, rgba(0, 245, 160, 0.05) 55%, transparent 100%)',
        }}
      />

      {/* Subtle Edge Botanical Leaf Accents & Holographic Orbital Arcs */}
      <svg
        className="absolute inset-0 w-full h-full opacity-75"
        viewBox="0 0 1440 960"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="ecoHorizonRing" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00F5A0" stopOpacity="0" />
            <stop offset="50%" stopColor="#00F5A0" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#00F5A0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ecoEdgeLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00F5A0" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#065F46" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        <circle
          cx="720"
          cy="1180"
          r="980"
          fill="none"
          stroke="url(#ecoHorizonRing)"
          strokeWidth="1.2"
        />

        {/* Delicate Corner Botanical Leaves */}
        <g transform="translate(-22, -14) rotate(-14)" opacity="0.68">
          <path
            d="M40 220 C 50 110, 145 45, 255 38 C 240 148, 155 215, 40 220 Z"
            fill="url(#ecoEdgeLeafGrad)"
            stroke="#34D399"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
          <path
            d="M40 220 Q 140 130, 245 44"
            fill="none"
            stroke="#34D399"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
        </g>

        <g transform="translate(1228, 36) rotate(22)" opacity="0.58">
          <path
            d="M180 180 C 170 85, 95 25, 10 18 C 22 108, 92 168, 180 180 Z"
            fill="url(#ecoEdgeLeafGrad)"
            stroke="#00F5A0"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
        </g>

        <g transform="translate(1165, 700) rotate(-18)" opacity="0.55">
          <path
            d="M220 240 C 210 120, 120 45, 18 32 C 32 145, 118 220, 220 240 Z"
            fill="url(#ecoEdgeLeafGrad)"
            stroke="#34D399"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
        </g>
      </svg>

      {/* Subtle National Ornament Overlay */}
      <NationalPatternBg
        pattern={pattern}
        opacity={Math.min(0.032, Math.max(0.015, patternOpacity * 0.65))}
        className="absolute inset-0"
      />

      {/* Deep Edge Vignette for Elevated Center Content Focus */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, transparent 32%, rgba(1, 10, 6, 0.56) 100%)',
        }}
      />
    </div>
  );
};
