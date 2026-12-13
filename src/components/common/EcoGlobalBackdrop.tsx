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
      'linear-gradient(180deg, rgba(2, 18, 12, 0.34) 0%, rgba(3, 24, 15, 0.40) 46%, rgba(2, 14, 9, 0.62) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.16)',
  },
  monitoring: {
    desktopSrc: satelliteEarthEcosystemBg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 20, 16, 0.36) 0%, rgba(2, 22, 17, 0.44) 48%, rgba(1, 14, 11, 0.66) 100%)',
    topGlowColor: 'rgba(56, 189, 248, 0.15)',
  },
  ai: {
    desktopSrc: greenCityParkPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 20, 13, 0.36) 0%, rgba(3, 25, 16, 0.44) 48%, rgba(2, 15, 10, 0.64) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.16)',
  },
  shop: {
    desktopSrc: sunlitBotanicalFernBg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 20, 12, 0.34) 0%, rgba(3, 24, 15, 0.42) 48%, rgba(2, 14, 9, 0.62) 100%)',
    topGlowColor: 'rgba(251, 191, 36, 0.13)',
  },
  valley: {
    desktopSrc: realValleyRiverPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 18, 13, 0.34) 0%, rgba(3, 22, 15, 0.42) 48%, rgba(2, 14, 10, 0.62) 100%)',
    topGlowColor: 'rgba(16, 185, 129, 0.15)',
  },
  forest: {
    desktopSrc: realForestCanopyPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 20, 12, 0.35) 0%, rgba(3, 24, 15, 0.44) 48%, rgba(2, 14, 9, 0.64) 100%)',
    topGlowColor: 'rgba(52, 211, 153, 0.15)',
  },
  report: {
    desktopSrc: riverSensorBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 19, 14, 0.36) 0%, rgba(3, 24, 17, 0.45) 48%, rgba(2, 15, 10, 0.65) 100%)',
    topGlowColor: 'rgba(16, 185, 129, 0.15)',
  },
  cabinet: {
    desktopSrc: alpineMeadowForestBg,
    scrimGradient:
      'linear-gradient(180deg, rgba(2, 20, 13, 0.36) 0%, rgba(3, 24, 16, 0.44) 48%, rgba(2, 15, 10, 0.64) 100%)',
    topGlowColor: 'rgba(0, 245, 160, 0.15)',
  },
};

/**
 * EcoHero Panoramic Nature Photography Backdrop
 * - Distinct real forest, alpine valley, woodland fern, and Earth satellite landscapes per section
 * - Balanced emerald readability gradient keeps nature crisp & visible behind frosted emerald glass cards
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
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-[#031B12]"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Fallback emerald gradient (0ms initial paint before image decode) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, #042417 0%, #073422 46%, #031D13 78%, #02120B 100%)',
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
            className="sm:hidden absolute inset-0 w-full h-full object-cover object-center scale-[1.01] brightness-100 saturate-[1.10] contrast-[1.04] transition-opacity duration-500"
          />
          <img
            src={scene.desktopSrc}
            alt=""
            loading="eager"
            decoding="async"
            className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center scale-[1.01] brightness-100 saturate-[1.10] contrast-[1.04] transition-opacity duration-500"
          />
        </>
      ) : (
        <img
          src={scene.desktopSrc}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01] brightness-100 saturate-[1.10] contrast-[1.04] transition-opacity duration-500"
        />
      )}

      {/* Subtle Readability Gradient — preserves nature details while anchoring glass contrast */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{ background: scene.scrimGradient }}
      />

      {/* Crisp Atmospheric Emerald Horizon Light */}
      <div
        className="eco-sunbeam absolute -top-28 left-1/2 -translate-x-1/2 w-[110vw] max-w-[1080px] h-[340px] rounded-full blur-3xl opacity-65"
        style={{
          background: `radial-gradient(ellipse at center, ${scene.topGlowColor} 0%, rgba(16, 185, 129, 0.04) 48%, transparent 74%)`,
        }}
      />

      {/* Subtle National Ornament Overlay */}
      <NationalPatternBg
        pattern={pattern}
        opacity={Math.min(0.02, Math.max(0.01, patternOpacity * 0.45))}
        className="absolute inset-0"
      />

      {/* Gentle Outer Edge Vignette (clear center so scenery breathes) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 40%, transparent 42%, rgba(1, 12, 8, 0.38) 100%)',
        }}
      />
    </div>
  );
};
