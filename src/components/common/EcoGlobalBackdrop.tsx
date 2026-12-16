import React from 'react';
import { NationalPatternId } from '../../types/eco';
import { NationalPatternBg } from './NationalPatternBg';
import { useDeviceProfile } from '../../utils/devicePerformance';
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
      'linear-gradient(180deg, rgba(14, 19, 16, 0.22) 0%, rgba(20, 26, 22, 0.10) 48%, rgba(12, 17, 14, 0.30) 100%)',
    topGlowColor: 'rgba(184, 66, 51, 0.16)',
  },
  monitoring: {
    desktopSrc: satelliteEarthEcosystemBg,
    scrimGradient:
      'linear-gradient(180deg, rgba(12, 18, 22, 0.24) 0%, rgba(16, 32, 42, 0.14) 48%, rgba(12, 17, 16, 0.34) 100%)',
    topGlowColor: 'rgba(56, 189, 248, 0.18)',
  },
  ai: {
    desktopSrc: greenCityParkPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(14, 19, 16, 0.22) 0%, rgba(20, 26, 22, 0.12) 48%, rgba(12, 17, 14, 0.32) 100%)',
    topGlowColor: 'rgba(45, 106, 66, 0.18)',
  },
  shop: {
    desktopSrc: sunlitBotanicalFernBg,
    scrimGradient:
      'linear-gradient(180deg, rgba(16, 18, 15, 0.22) 0%, rgba(36, 26, 18, 0.12) 48%, rgba(14, 17, 14, 0.32) 100%)',
    topGlowColor: 'rgba(214, 168, 62, 0.18)',
  },
  valley: {
    desktopSrc: realValleyRiverPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(14, 19, 20, 0.22) 0%, rgba(22, 30, 32, 0.12) 48%, rgba(12, 17, 16, 0.32) 100%)',
    topGlowColor: 'rgba(56, 189, 248, 0.18)',
  },
  forest: {
    desktopSrc: realForestCanopyPhoto,
    scrimGradient:
      'linear-gradient(180deg, rgba(14, 19, 16, 0.22) 0%, rgba(20, 28, 22, 0.12) 48%, rgba(12, 17, 14, 0.32) 100%)',
    topGlowColor: 'rgba(45, 106, 66, 0.18)',
  },
  report: {
    desktopSrc: riverSensorBgImg,
    scrimGradient:
      'linear-gradient(180deg, rgba(16, 18, 16, 0.24) 0%, rgba(34, 24, 20, 0.14) 48%, rgba(14, 17, 15, 0.34) 100%)',
    topGlowColor: 'rgba(184, 66, 51, 0.18)',
  },
  cabinet: {
    desktopSrc: alpineMeadowForestBg,
    scrimGradient:
      'linear-gradient(180deg, rgba(14, 19, 16, 0.22) 0%, rgba(24, 28, 22, 0.12) 48%, rgba(12, 17, 14, 0.32) 100%)',
    topGlowColor: 'rgba(109, 68, 43, 0.18)',
  },
};

/**
 * EcoHero Panoramic Nature Photography Backdrop
 * - Preserves all real forest, alpine valley, woodland fern, and Earth satellite photographs
 * - Charcoal & warm earth depth scrims keep foliage vivid behind crisp multi-color surfaces
 */
export const EcoGlobalBackdrop: React.FC<EcoGlobalBackdropProps> = ({
  activeTab = 'home',
  pattern = 'atlas',
  patternOpacity = 0.02,
}) => {
  const variant = resolveSceneVariant(activeTab);
  const scene = SCENE_CONFIG[variant];
  const { isLowPerf } = useDeviceProfile();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-[#1E1916]"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Fallback deep charcoal-earth gradient (0ms initial paint before image decode) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, #1E1916 0%, #2B231D 48%, #202C23 82%, #1C1917 100%)',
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
            className="sm:hidden absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300"
          />
          <img
            src={scene.desktopSrc}
            alt=""
            loading="eager"
            decoding="async"
            className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300"
          />
        </>
      ) : (
        <img
          src={scene.desktopSrc}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300"
        />
      )}

      {/* Atmospheric Charcoal Readability Gradient — keeps nature vivid behind crisp cards */}
      <div
        className="absolute inset-0 transition-all duration-300"
        style={{ background: scene.scrimGradient }}
      />

      {/* Warm Terracotta/Forest Horizon Glow (skipped on weak hardware for 60fps scroll) */}
      {!isLowPerf && (
        <div
          className="eco-sunbeam absolute -top-28 left-1/2 -translate-x-1/2 w-[110vw] max-w-[1080px] h-[340px] rounded-full blur-3xl opacity-55"
          style={{
            background: `radial-gradient(ellipse at center, ${scene.topGlowColor} 0%, rgba(45, 106, 66, 0.08) 48%, transparent 74%)`,
          }}
        />
      )}

      {/* Subtle National Ornament Overlay */}
      {!isLowPerf && (
        <NationalPatternBg
          pattern={pattern}
          opacity={Math.min(0.025, Math.max(0.01, patternOpacity * 0.5))}
          className="absolute inset-0"
        />
      )}

      {/* Gentle Outer Charcoal Edge Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, transparent 48%, rgba(28, 25, 23, 0.36) 100%)',
        }}
      />
    </div>
  );
};
