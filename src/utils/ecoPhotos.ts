import defaultAvatar from '../assets/images/profile_avatar_realistic_1795605008121.jpg';
import districtCommand from '../assets/images/cabinet_district_command_1795687842689.jpg';
import regionalCommand from '../assets/images/regional_command_hero_1795859012840.jpg';
import regionalMap from '../assets/images/regional_map_overview_1795859012323.jpg';
import regionalAi from '../assets/images/regional_ai_analyst_1795859013540.jpg';
import trophyCrest from '../assets/images/eco_trophy_crest_1795179383102.jpg';
import schoolCourtyard from '../assets/images/school_eco_courtyard_1794751453744.jpg';
import marketGifts from '../assets/images/market_eco_gifts_photo_1795843392666.jpg';
import heroForest from '../assets/images/hero_eco_forest_1795179384249.jpg';
import captainBanner from '../assets/images/cabinet_captain_banner_1795687841413.jpg';
import coinBadge from '../assets/images/eco_coin_3d_badge_1796305334814.jpg';
import earthSprout from '../assets/images/kabinet_earth_sprout_1795606728116.jpg';
import medalPodium from '../assets/images/eco_medal_podium_3d_1796305334451.jpg';
import moderatorShield from '../assets/images/cabinet_moderator_shield_1795687841760.jpg';
import ecoWallet from '../assets/images/wallet_ecocoin_vault_1795687842608.jpg';
import ecoCamera from '../assets/images/media_eco_camera_1795687842823.jpg';
import cleanNature from '../assets/images/report_clean_nature_1795687843689.jpg';
import cityPark from '../assets/images/green_city_park_photo_1795843393037.jpg';
import aiCore from '../assets/images/futuristic_eco_ai_core_1796305333985.jpg';

export const ECO_PHOTOS = {
  defaultAvatar,
  districtCommand,
  regionalCommand,
  regionalMap,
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
  cleanNature,
  cityPark,
  aiCore,
} as const;

export type EcoPhotoKey = keyof typeof ECO_PHOTOS;
