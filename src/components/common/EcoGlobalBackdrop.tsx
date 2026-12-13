import React from 'react';
import { NationalPatternId } from '../../types/eco';
import { NationalPatternBg } from './NationalPatternBg';
import realSplashLandscape from '../../assets/images/real_splash_landscape_1797137331500.webp';
import realWoodlandPortrait from '../../assets/images/real_woodland_portrait_1797137331880.webp';
import greenCityParkPhoto from '../../assets/images/green_city_park_photo_1795843393037.webp';
import realValleyRiverPhoto from '../../assets/images/real_valley_river_photo_1797137332172.webp';
import realForestCanopyPhoto from '../../assets/images/real_forest_canopy_photo_1797137332858.webp';
import realSplashPortrait from '../../assets/images/real_splash_portrait_1797137330829.webp';
import riverSensorBgImg from '../../assets/images/photo_river_sensor_1797134083305.webp';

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
    desktopSrc: realSplashLandscape,
    mobileSrc: realWoodlandPortrait,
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
    desktopSrc: greenCityParkPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 14, 10, 0.76) 0%, rgba(2, 17, 12, 0.78) 46%, rgba(1, 10, 7, 0.92) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.15)',
  },
  shop: {
    desktopSrc: realForestCanopyPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 14, 10, 0.76) 0%, rgba(2, 17, 12, 0.76) 48%, rgba(1, 10, 7, 0.90) 100%)',
    topGlowColor: 'rgba(251, 191, 36, 0.10)',
  },
  valley: {
    desktopSrc: realValleyRiverPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 14, 10, 0.74) 0%, rgba(2, 16, 11, 0.76) 48%, rgba(1, 10, 7, 0.90) 100%)',
    topGlowColor: 'rgba(16, 185, 129, 0.12)',
  },
  cabinet: {
    desktopSrc: realSplashLandscape,
    mobileSrc: realSplashPortrait,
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
