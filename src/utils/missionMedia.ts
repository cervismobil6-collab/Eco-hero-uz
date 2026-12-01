import { EcoMission, EcoMissionSubcategory } from '../types/eco';
import { DEFAULT_SITE_IMAGES } from '../config/siteSettingsDefaults';
import plantingPhoto from '../assets/images/mission_photo_planting_1795603120304.jpg';
import earthPhoto from '../assets/images/mission_photo_earth_1795603120184.jpg';
import englishPhoto from '../assets/images/mission_photo_english_1795603120960.jpg';
import booksPhoto from '../assets/images/mission_photo_books_1795603120993.jpg';
import biologyPhoto from '../assets/images/mission_photo_biology_1795603144271.jpg';
import mathPhoto from '../assets/images/mission_photo_math_1795603145270.jpg';
import logicPhoto from '../assets/images/mission_photo_logic_1795603145582.jpg';
import russianPhoto from '../assets/images/mission_photo_russian_1795603145306.jpg';
import ecologyPhoto from '../assets/images/mission_photo_ecology_1795603146094.jpg';
import cleanNaturePhoto from '../assets/images/report_clean_nature_1795687843689.jpg';
import marketGiftsPhoto from '../assets/images/market_eco_gifts_photo_1795843392666.jpg';
import schoolChampPhoto from '../assets/images/school_championship_photo_1795843393072.jpg';

export type SubjectCategoryKey =
  | 'tasks'
  | 'ecology'
  | 'english'
  | 'russian'
  | 'biology'
  | 'geography'
  | 'math'
  | 'logic'
  | 'literature';

export const ECO_SUBCATEGORY_OPTIONS: { value: EcoMissionSubcategory; label: string }[] = [
  { value: 'tree_planting', label: 'Daraxt ekish' },
  { value: 'area_cleanup', label: 'Hududni tozalash' },
  { value: 'waste_sorting', label: 'Chiqindilarni saralash' },
  { value: 'eco_event', label: 'Ekologik tadbir' },
  { value: 'other', label: 'Boshqa eko-topshiriq' },
];

export function resolveEcoSubcategoryLabel(sub?: string): string {
  const found = ECO_SUBCATEGORY_OPTIONS.find(o => o.value === sub);
  return found ? found.label : 'Ekologik topshiriq';
}

export const MISSION_ADMIN_CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: 'greening', label: "Ekologik missiya (Amaliy)" },
  { value: 'telegram', label: 'Telegram kanal obuna' },
  { value: 'referral', label: "Taklif missiyasi (Referal)" },
  { value: 'ecology', label: 'Ekologiya' },
  { value: 'english', label: 'Ingliz tili' },
  { value: 'russian', label: 'Rus tili' },
  { value: 'biology', label: 'Biologiya' },
  { value: 'geography', label: 'Geografiya' },
  { value: 'math', label: 'Matematika' },
  { value: 'logic', label: 'Mantiqiy savollar' },
  { value: 'literature', label: 'Asar va kitob testlari' },
];

export function resolveMissionSubjectKey(mission: EcoMission): SubjectCategoryKey {
  const cat = String(mission.category || '').toLowerCase().trim();
  const text = `${cat} ${mission.title || ''} ${mission.description || ''}`.toLowerCase();

  if (cat === 'english' || /ingliz|english|a2|b1|b2|grammar|vocabulary/i.test(text)) {
    return 'english';
  }
  if (cat === 'russian' || /rus tili|russian|русск/i.test(text)) {
    return 'russian';
  }
  if (cat === 'biology' || /biolog|hujayra|genetik|anatom|botanik/i.test(text)) {
    return 'biology';
  }
  if (cat === 'geography' || /geograf|yer|okean|qit'a|materik|iqlim/i.test(text)) {
    return 'geography';
  }
  if (cat === 'math' || /matemat|algebra|geometriya|tenglama|hisob/i.test(text)) {
    return 'math';
  }
  if (cat === 'logic' || /mantiq|shaxmat|jumboq|logic/i.test(text)) {
    return 'logic';
  }
  if (cat === 'literature' || /asar|kitob|navoiy|adabiyot|bobur|qodiriy|roman/i.test(text)) {
    return 'literature';
  }
  if (
    mission.type === 'custom_task' ||
    mission.type === 'channel_subscribe' ||
    mission.type === 'referral_invite' ||
    cat === 'greening' ||
    cat === 'tasks' ||
    cat === 'telegram' ||
    cat === 'referral'
  ) {
    return 'tasks';
  }
  if (cat === 'ecology' || /ekolog|plastik|chiqindi|yashil|suv|tabiat|qayta/i.test(text)) {
    return 'ecology';
  }
  return 'ecology';
}

export function resolveMissionPhoto(mission: EcoMission, customImages?: Record<string, string>): string {
  if (mission.imageUrl && mission.imageUrl.trim()) {
    return mission.imageUrl.trim();
  }
  const pickCustomSlot = (slotKey: string, bundledFallback: string): string => {
    const custom = customImages?.[slotKey]?.trim();
    const defaultVal = DEFAULT_SITE_IMAGES[slotKey];
    if (custom && custom !== defaultVal) {
      return custom;
    }
    return bundledFallback;
  };

  const key = resolveMissionSubjectKey(mission);
  const titleLower = `${mission.title || ''} ${mission.category || ''} ${mission.ecoSubcategory || ''}`.toLowerCase();

  if (key === 'english') return englishPhoto;
  if (key === 'russian') return russianPhoto;
  if (key === 'biology') return biologyPhoto;
  if (key === 'geography') return pickCustomSlot('missionEarthPhotoUrl', earthPhoto);
  if (key === 'math') return mathPhoto;
  if (key === 'logic') return logicPhoto;
  if (key === 'literature') return pickCustomSlot('missionBooksPhotoUrl', booksPhoto);
  if (mission.type === 'referral_invite') return pickCustomSlot('quickInviteGiftUrl', marketGiftsPhoto);
  if (mission.type === 'channel_subscribe') return pickCustomSlot('quickChampionshipCupUrl', schoolChampPhoto);
  if (key === 'tasks') {
    if (/daraxt|ko'chat|ekish|tree_planting|greening/i.test(titleLower)) {
      return pickCustomSlot('missionPlantingPhotoUrl', plantingPhoto);
    }
    if (/tozala|cleanup|chiqindi|sarala|waste_sorting|area_cleanup/i.test(titleLower)) {
      return pickCustomSlot('missionCleanupPhotoUrl', cleanNaturePhoto);
    }
    if (/tadbir|eco_event/i.test(titleLower)) {
      return pickCustomSlot('quickChampionshipCupUrl', schoolChampPhoto);
    }
    return pickCustomSlot('missionDefaultPhotoUrl', ecologyPhoto);
  }
  if (/daraxt|ko'chat|yashil/i.test(titleLower)) return pickCustomSlot('missionPlantingPhotoUrl', plantingPhoto);
  return pickCustomSlot('missionDefaultPhotoUrl', ecologyPhoto);
}

export function resolveMissionBadgeMeta(mission: EcoMission): {
  label: string;
  pillClass: string;
} {
  const key = resolveMissionSubjectKey(mission);
  if (mission.type === 'custom_task') {
    return {
      label: mission.ecoSubcategory ? resolveEcoSubcategoryLabel(mission.ecoSubcategory) : 'Ekologik missiya',
      pillClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35',
    };
  }
  if (mission.type === 'channel_subscribe') {
    return {
      label: 'Telegram obuna',
      pillClass: 'bg-sky-500/20 text-sky-300 border-sky-400/35',
    };
  }
  if (mission.type === 'referral_invite') {
    return {
      label: 'Taklif missiyasi',
      pillClass: 'bg-amber-500/20 text-amber-300 border-amber-400/35',
    };
  }
  if (key === 'literature') {
    return {
      label: 'Kitob testi',
      pillClass: 'bg-violet-500/20 text-violet-300 border-violet-400/35',
    };
  }
  return {
    label: 'Test',
    pillClass: 'bg-sky-500/20 text-sky-300 border-sky-400/35',
  };
}
