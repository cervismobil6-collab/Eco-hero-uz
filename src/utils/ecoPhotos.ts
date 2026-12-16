import defaultAvatar from '../assets/images/profile_avatar_realistic_1795605008121.webp';
import districtCommand from '../assets/images/cabinet_district_command_1795687842689.jpg';
import regionalCommand from '../assets/images/regional_command_hero_1795859012840.jpg';
import regionalMap from '../assets/images/regional_map_overview_1795859012323.jpg';
import satelliteEarth from '../assets/images/satellite_earth_ecosystem_bg_1797152104505.webp';
import regionalAi from '../assets/images/regional_ai_analyst_1795859013540.jpg';
import trophyCrest from '../assets/images/eco_trophy_crest_1795179383102.jpg';
import schoolCourtyard from '../assets/images/school_eco_courtyard_1794751453744.jpg';
import marketGifts from '../assets/images/market_eco_gifts_photo_1795843392666.jpg';
import heroForest from '../assets/images/real_forest_canopy_photo_1797137332858.webp';
import captainBanner from '../assets/images/cabinet_captain_banner_1795687841413.jpg';
import coinBadge from '../assets/images/eco_coin_3d_badge_1796305334814.webp';
import earthSprout from '../assets/images/real_sprout_emblem_photo_1797137332733.webp';
import medalPodium from '../assets/images/eco_medal_podium_3d_1796305334451.jpg';
import moderatorShield from '../assets/images/cabinet_moderator_shield_1795687841760.jpg';
import ecoWallet from '../assets/images/wallet_ecocoin_vault_1795687842608.webp';
import ecoCamera from '../assets/images/media_eco_camera_1795687842823.jpg';
import mediaCamera from '../assets/images/media_eco_camera_1795687842823.jpg';
import cleanNature from '../assets/images/report_clean_nature_1795687843689.jpg';
import cityPark from '../assets/images/green_city_park_photo_1795843393037.webp';
import greenPark from '../assets/images/green_city_park_photo_1795843393037.webp';
import aiCore from '../assets/images/futuristic_eco_ai_core_1796305333985.webp';
import knowledgeDesk from '../assets/images/eco_knowledge_desk_photo_1795843393217.webp';
import recyclingHub from '../assets/images/photo_recycling_hub_1797134083399.jpg';
import riverSensor from '../assets/images/photo_river_sensor_1797134083305.webp';
import shopBottle from '../assets/images/photo_eco_thermos_1797134082283.jpg';
import youthPlanting from '../assets/images/photo_youth_planting_1797134083352.jpg';
import tashkentSchool from '../assets/images/school_tashkent_campus_1794751452009.jpg';
import samarkandSchool from '../assets/images/school_samarkand_campus_1794751452764.jpg';
import ferganaSchool from '../assets/images/school_fergana_campus_1794751452729.jpg';
import bukharaSchool from '../assets/images/school_bukhara_campus_1794751453733.jpg';

export const ECO_PHOTOS = {
  defaultAvatar,
  districtCommand,
  regionalCommand,
  regionalMap,
  satelliteEarth,
  regionalAi,
  trophyCrest,
  schoolCourtyard,
  marketGifts,
  heroForest,
  captainBanner,
  coinBadge,
  earthSprout,
  medalPodium,
  moderatorShield,
  ecoWallet,
  ecoCamera,
  mediaCamera,
  cleanNature,
  cityPark,
  greenPark,
  aiCore,
  knowledgeDesk,
  recyclingHub,
  riverSensor,
  shopBottle,
  youthPlanting,
  tashkentSchool,
  samarkandSchool,
  ferganaSchool,
  bukharaSchool,
} as const;

export type EcoPhotoKey = keyof typeof ECO_PHOTOS;
