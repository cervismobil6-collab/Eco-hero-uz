import React from 'react';
import { NationalPatternId } from '../../types/eco';
import { NationalPatternBg } from './NationalPatternBg';
import homeWorldLandscapeImg from '../../assets/images/eco_home_bg_landscape_1796203405636.jpg';
import homeWorldPortraitImg from '../../assets/images/eco_home_bg_portrait_1796203405411.jpg';
import futuristicCityBgImg from '../../assets/images/futuristic_eco_city_bg_1796305332736.jpg';
import valleyRiverBgImg from '../../assets/images/futuristic_valley_river_bg_1796305333000.jpg';
import heroForestBgImg from '../../assets/images/hero_eco_forest_1795179384249.jpg';
import kabinetEarthBgImg from '../../assets/images/kabinet_earth_sprout_1795606728116.jpg';
import riverSensorBgImg from '../../assets/images/photo_river_sensor_1797134083305.jpg';

interface EcoGlobalBackdropProps {
  activeTab?: string;
  pattern?: NationalPatternId;
  patternOpacity?: number;
}

type SceneVariant = 'home' | 'ai' | 'shop' | 'valley' | 'cabinet' | 'monitoring';

function resolveSceneVariant(activeTab?: string): SceneVariant {
  const tab = String(activeTab || 'home').toLowerCase();
  if (['monitoring', 'eco_monitoring', 'eco-monitoring', 'eco_intelligence'].includes(tab)) {
    return 'monitoring';
  }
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
      'linear-gradient(180deg, rgba(2, 14, 10, 0.72) 0%, rgba(2, 16, 11, 0.74) 48%, rgba(1, 10, 7, 0.90) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.13)',
  },
  monitoring: {
    desktopSrc: riverSensorBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 14, 11, 0.76) 0%, rgba(2, 17, 13, 0.78) 48%, rgba(1, 10, 8, 0.92) 100%)',
    topGlowColor: 'rgba(56, 189, 248, 0.12)',
  },
  ai: {
    desktopSrc: futuristicCityBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 14, 10, 0.76) 0%, rgba(2, 17, 12, 0.78) 46%, rgba(1, 10, 7, 0.92) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.15)',
  },
  shop: {
    desktopSrc: heroForestBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 14, 10, 0.76) 0%, rgba(2, 17, 12, 0.76) 48%, rgba(1, 10, 7, 0.90) 100%)',
    topGlowColor: 'rgba(251, 191, 36, 0.10)',
  },
  valley: {
    desktopSrc: valleyRiverBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 14, 10, 0.74) 0%, rgba(2, 16, 11, 0.76) 48%, rgba(1, 10, 7, 0.90) 100%)',
    topGlowColor: 'rgba(16, 185, 129, 0.12)',
  },
  cabinet: {
    desktopSrc: kabinetEarthBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 14, 10, 0.78) 0%, rgba(2, 16, 11, 0.78) 50%, rgba(1, 10, 7, 0.92) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.12)',
  },
};

/**
 * Futuristic Green World Fixed Panoramic Backdrop
 * - Fixed viewport background across all non-map views (desktop & Telegram Mini App)
 * - Cohesive section-specific eco landscapes layered with crisp dark emerald scrim and clean contrast
 */
export const EcoGlobalBackdrop: React.FC<EcoGlobalBackdropProps> = ({
  activeTab = 'home',
  pattern = 'atlas',
  patternOpacity = 0.028,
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
            className="sm:hidden absolute inset-0 w-full h-full object-cover object-center scale-[1.02] brightness-90 contrast-105 transition-opacity duration-500"
          />
          <img
            src={scene.desktopSrc}
            alt=""
            loading="eager"
            decoding="async"
            className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center scale-[1.02] brightness-90 contrast-105 transition-opacity duration-500"
          />
        </>
      ) : (
        <img
          src={scene.desktopSrc}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02] brightness-90 contrast-105 transition-opacity duration-500"
        />
      )}

      {/* Controlled 74-88% Dark Emerald Overlay for Crisp Text & Card Contrast */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{ background: scene.scrimGradient }}
      />

      {/* Subtle Crisp Top Emerald Horizon Glow */}
      <div
        className="eco-sunbeam absolute -top-32 left-1/2 -translate-x-1/2 w-[110vw] max-w-[1080px] h-[380px] rounded-full blur-3xl opacity-75"
        style={{
          background: `radial-gradient(ellipse at center, ${scene.topGlowColor} 0%, rgba(16, 185, 129, 0.04) 48%, transparent 74%)`,
        }}
      />

      {/* Refined Edge Botanical Leaf Hairlines & Holographic Orbital Arc */}
      <svg
        className="absolute inset-0 w-full h-full opacity-30"
        viewBox="0 0 1440 960"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="ecoHorizonRing" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00F5A0" stopOpacity="0" />
            <stop offset="50%" stopColor="#00F5A0" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#00F5A0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ecoEdgeLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00F5A0" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#065F46" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        <circle
          cx="720"
          cy="1180"
          r="980"
          fill="none"
          stroke="url(#ecoHorizonRing)"
          strokeWidth="1"
        />

        {/* Delicate Corner Botanical Leaves */}
        <g transform="translate(-26, -18) rotate(-14)" opacity="0.55">
          <path
            d="M40 220 C 50 110, 145 45, 255 38 C 240 148, 155 215, 40 220 Z"
            fill="url(#ecoEdgeLeafGrad)"
            stroke="#34D399"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
          <path
            d="M40 220 Q 140 130, 245 44"
            fill="none"
            stroke="#34D399"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
        </g>

        <g transform="translate(1240, 36) rotate(22)" opacity="0.48">
          <path
            d="M180 180 C 170 85, 95 25, 10 18 C 22 108, 92 168, 180 180 Z"
            fill="url(#ecoEdgeLeafGrad)"
            stroke="#00F5A0"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
        </g>

        <g transform="translate(1175, 710) rotate(-18)" opacity="0.45">
          <path
            d="M220 240 C 210 120, 120 45, 18 32 C 32 145, 118 220, 220 240 Z"
            fill="url(#ecoEdgeLeafGrad)"
            stroke="#34D399"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
        </g>
      </svg>

      {/* Subtle National Ornament Overlay */}
      <NationalPatternBg
        pattern={pattern}
        opacity={Math.min(0.025, Math.max(0.012, patternOpacity * 0.55))}
        className="absolute inset-0"
      />

      {/* Deep Edge Vignette for Elevated Center Content Focus */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, transparent 28%, rgba(1, 10, 6, 0.68) 100%)',
        }}
      />
    </div>
  );
};
