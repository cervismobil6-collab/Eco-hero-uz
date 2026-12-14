import React from 'react';
import { NationalPatternId } from '../../types/eco';
import { NationalPatternBg } from './NationalPatternBg';
import aerialForestCanopyBg from '../../assets/images/aerial_forest_canopy_bg_1797152105664.webp';
import satelliteEarthEcosystemBg from '../../assets/images/satellite_earth_ecosystem_bg_1797152104505.webp';
import alpineMeadowForestBg from '../../assets/images/alpine_meadow_forest_bg_1797152104114.webp';
import sunlitBotanicalFernBg from '../../assets/images/sunlit_botanical_fern_bg_1797152104918.webp';
import realWoodlandPortrait from '../../assets/images/real_woodland_portrait_1797137331880.webp';
import greenCityParkPhoto from '../../assets/images/green_city_park_photo_1795843393037.webp';
import realValleyRiverPhoto from '../../assets/images/real_valley_river_photo_1797137332172.webp';
import realForestCanopyPhoto from '../../assets/images/real_forest_canopy_photo_1797137332858.webp';
import riverSensorBgImg from '../../assets/images/photo_river_sensor_1797134083305.webp';

interface EcoGlobalBackdropProps {
  activeTab?: string;
  pattern?: NationalPatternId;
  patternOpacity?: number;
}

type SceneVariant =
  | 'home'
  | 'monitoring'
  | 'ai'
  | 'shop'
  | 'valley'
  | 'forest'
  | 'report'
  | 'cabinet';

function resolveSceneVariant(activeTab?: string): SceneVariant {
  const tab = String(activeTab || 'home').toLowerCase();
  if (['monitoring', 'eco_monitoring', 'eco-monitoring', 'eco_intelligence'].includes(tab)) {
    return 'monitoring';
  }
  if (['ai', 'quiz', 'knowledge', 'innovation', 'eco_bilim', 'bilim', 'eco_tests'].includes(tab)) {
    return 'ai';
  }
  if (['shop', 'coins', 'coin', 'rewards', 'eco_rewards', 'partners', 'voucher'].includes(tab)) {
    return 'shop';
  }
  if (['missions', 'tasks', 'ambassador', 'media', 'creator', 'referral', 'referrals', 'invite'].includes(tab)) {
    return 'forest';
  }
  if (['rating', 'leaderboard', 'championship', 'battle', 'school_battle'].includes(tab)) {
    return 'valley';
  }
  if (['report', 'impact', 'analytics'].includes(tab)) {
    return 'report';
  }
  if (['admin', 'profile', 'user', 'school'].includes(tab)) {
    return 'cabinet';
  }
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
    desktopSrc: aerialForestCanopyBg,
    mobileSrc: realWoodlandPortrait,
    scrimGradient:
      'linear-gradient(180deg, rgba(245, 241, 231, 0.24) 0%, rgba(232, 220, 197, 0.30) 46%, rgba(245, 241, 231, 0.48) 100%)',
    topGlowColor: 'rgba(214, 168, 62, 0.22)',
  },
  monitoring: {
    desktopSrc: satelliteEarthEcosystemBg,
    scrimGradient:
      'linear-gradient(180deg, rgba(245, 241, 231, 0.28) 0%, rgba(232, 220, 197, 0.34) 48%, rgba(245, 241, 231, 0.52) 100%)',
    topGlowColor: 'rgba(84, 175, 160, 0.24)',
  },
  ai: {
    desktopSrc: greenCityParkPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(245, 241, 231, 0.26) 0%, rgba(232, 220, 197, 0.32) 48%, rgba(245, 241, 231, 0.50) 100%)',
    topGlowColor: 'rgba(105, 169, 107, 0.22)',
  },
  shop: {
    desktopSrc: sunlitBotanicalFernBg,
    scrimGradient:
      'linear-gradient(180deg, rgba(245, 241, 231, 0.24) 0%, rgba(232, 220, 197, 0.30) 48%, rgba(245, 241, 231, 0.48) 100%)',
    topGlowColor: 'rgba(214, 168, 62, 0.24)',
  },
  valley: {
    desktopSrc: realValleyRiverPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(245, 241, 231, 0.24) 0%, rgba(232, 220, 197, 0.30) 48%, rgba(245, 241, 231, 0.48) 100%)',
    topGlowColor: 'rgba(214, 168, 62, 0.20)',
  },
  forest: {
    desktopSrc: realForestCanopyPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(245, 241, 231, 0.25) 0%, rgba(232, 220, 197, 0.32) 48%, rgba(245, 241, 231, 0.50) 100%)',
    topGlowColor: 'rgba(105, 169, 107, 0.20)',
  },
  report: {
    desktopSrc: riverSensorBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(245, 241, 231, 0.26) 0%, rgba(232, 220, 197, 0.34) 48%, rgba(245, 241, 231, 0.52) 100%)',
    topGlowColor: 'rgba(84, 175, 160, 0.22)',
  },
  cabinet: {
    desktopSrc: alpineMeadowForestBg,
    scrimGradient:
      'linear-gradient(180deg, rgba(245, 241, 231, 0.26) 0%, rgba(232, 220, 197, 0.32) 48%, rgba(245, 241, 231, 0.50) 100%)',
    topGlowColor: 'rgba(105, 169, 107, 0.20)',
  },
};

/**
 * EcoHero Panoramic Nature Photography Backdrop
 * - Preserves all real forest, alpine valley, woodland fern, and Earth satellite photographs
 * - Warm cream & natural beige daylight scrims keep nature crisp behind frosted cream glass cards
 */
export const EcoGlobalBackdrop: React.FC<EcoGlobalBackdropProps> = ({
  activeTab = 'home',
  pattern = 'atlas',
  patternOpacity = 0.02,
}) => {
  const variant = resolveSceneVariant(activeTab);
  const scene = SCENE_CONFIG[variant];

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-[#F5F1E7]"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Fallback warm cream-beige gradient (0ms initial paint before image decode) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, #F5F1E7 0%, #E8DCC5 48%, #EFE7D6 82%, #E8DCC5 100%)',
        }}
      />

      {/* Distinct Section-Specific Nature Photograph */}
      {scene.mobileSrc ? (
        <>
          <img
            src={scene.mobileSrc}
            alt=""
            loading="eager"
            decoding="async"
            className="sm:hidden absolute inset-0 w-full h-full object-cover object-center scale-[1.01] brightness-105 saturate-[1.08] contrast-[1.02] transition-opacity duration-500"
          />
          <img
            src={scene.desktopSrc}
            alt=""
            loading="eager"
            decoding="async"
            className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center scale-[1.01] brightness-105 saturate-[1.08] contrast-[1.02] transition-opacity duration-500"
          />
        </>
      ) : (
        <img
          src={scene.desktopSrc}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01] brightness-105 saturate-[1.08] contrast-[1.02] transition-opacity duration-500"
        />
      )}

      {/* Subtle Warm Readability Gradient — preserves nature details behind cream glass cards */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{ background: scene.scrimGradient }}
      />

      {/* Warm Sunlit Horizon Glow */}
      <div
        className="eco-sunbeam absolute -top-28 left-1/2 -translate-x-1/2 w-[110vw] max-w-[1080px] h-[340px] rounded-full blur-3xl opacity-60"
        style={{
          background: `radial-gradient(ellipse at center, ${scene.topGlowColor} 0%, rgba(105, 169, 107, 0.06) 48%, transparent 74%)`,
        }}
      />

      {/* Subtle National Ornament Overlay */}
      <NationalPatternBg
        pattern={pattern}
        opacity={Math.min(0.02, Math.max(0.01, patternOpacity * 0.45))}
        className="absolute inset-0"
      />

      {/* Gentle Outer Edge Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, transparent 48%, rgba(232, 220, 197, 0.34) 100%)',
        }}
      />
    </div>
  );
};
