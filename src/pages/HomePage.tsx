import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit2,
  ExternalLink,
  Flame,
  Globe,
  Image as ImageIcon,
  Leaf,
  Play,
  Plus,
  School,
  Send,
  ShieldCheck,
  Sparkles,
  Sprout,
  Target,
  Trash2,
  TreeDeciduous,
  Trophy,
  Users,
  Video,
  X,
  Zap,
  Activity,
} from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import { useEco } from '../context/EcoContext';
import { EcoAdBanner } from '../components/EcoAdBanner';
import { resolveMediaUrl, openAdTargetUrl, isInsideTelegramWebApp } from '../utils/api';
import {
  ECOHERO_NEWS_CHANNEL_URL,
  ECOHERO_NEWS_CHANNEL_USERNAME,
  isGenericEcoHerouzChannelUrl,
  resolveNewsTelegramPostUrl,
  validateEcoHerouzPostInput,
} from '../utils/telegramNews';
import { resolveMissionBadgeMeta, resolveMissionPhoto } from '../utils/missionMedia';
import { getNationalGreeting } from '../config/themes';
import { NationalPatternBg } from '../components/common/NationalPatternBg';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
} from '../components/common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../utils/ecoPhotos';
import { EcoMission, HomePost, HomePostCategory } from '../types/eco';
import heroEcoForestImg from '../assets/images/real_forest_canopy_photo_1797137332858.webp';
import futuristicEcoCityBg from '../assets/images/real_valley_river_photo_1797137332172.webp';
import ecoCoinBadgeImg from '../assets/images/eco_coin_3d_badge_1796305334814.webp';
import earthEmblemImg from '../assets/images/mission_photo_earth_1795603120184.webp';
import ecoCoinVaultImg from '../assets/images/wallet_ecocoin_vault_1795687842608.webp';
import missionPlantingImg from '../assets/images/mission_photo_planting_1795603120304.webp';
import ecoKnowledgeDeskPhoto from '../assets/images/eco_knowledge_desk_photo_1795843393217.webp';

const EcoHero3DBiosphere = lazy(() =>
  import('../components/common/EcoHero3DBiosphere').then(m => ({ default: m.EcoHero3DBiosphere }))
);

const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
];

function formatUzNewsDate(iso?: string): string {
  if (!iso) return 'Bugun';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Bugun';
  const day = d.getDate();
  const month = UZ_MONTHS[d.getMonth()] || '';
  return `${day}-${month}`;
}

export const HomePage: React.FC = () => {
  const {
    setActiveTab,
    user,
    homePosts,
    ecoMissions,
    missionCompletions,
    missionSubmissions,
    openMissionInTab,
    triggerHaptic,
    createHomePost,
    updateHomePost,
    deleteHomePost,
    uploadMediaFile,
    showNotification,
    siteSettings,
    language,
    t,
    resolveSiteImage,
    studentsLeaderboard,
    schools,
    liveMetrics,
    partners,
  } = useEco();

  const newsScrollRef = useRef<HTMLDivElement | null>(null);
  const newsTrackRef = useRef<HTMLDivElement | null>(null);
  const touchPauseTimerRef = useRef<number | null>(null);
  const slideFinishTimerRef = useRef<number | null>(null);
  const isSlidingRef = useRef(false);
  const activeHomePostsRef = useRef<HomePost[]>([]);
  const [activeNewsIdx, setActiveNewsIdx] = useState(0);

  // Client-only cyclic post order for 10-second fair rotation (never mutates Firebase)
  const [orderedPostIds, setOrderedPostIds] = useState<string[]>([]);
  const [isSliding, setIsSliding] = useState(false);
  const [slideShiftPx, setSlideShiftPx] = useState(0);
  const [openedPost, setOpenedPost] = useState<HomePost | null>(null);
  const [playingVideoPostId, setPlayingVideoPostId] = useState<string | null>(null);
  const [isCarouselInteracting, setIsCarouselInteracting] = useState(false);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [rotationCycleNonce, setRotationCycleNonce] = useState(0);

  // Independent 5-second rotation state for Tezkor Missiyalar carousel (never mutates Firebase)
  const missionScrollRef = useRef<HTMLDivElement | null>(null);
  const missionTrackRef = useRef<HTMLDivElement | null>(null);
  const missionTouchPauseTimerRef = useRef<number | null>(null);
  const missionSlideFinishTimerRef = useRef<number | null>(null);
  const isMissionSlidingRef = useRef(false);
  const activeFeaturedMissionsRef = useRef<EcoMission[]>([]);
  const [orderedMissionIds, setOrderedMissionIds] = useState<string[]>([]);
  const [isMissionSliding, setIsMissionSliding] = useState(false);
  const [missionSlideShiftPx, setMissionSlideShiftPx] = useState(0);
  const [isMissionInteracting, setIsMissionInteracting] = useState(false);
  const [isMissionHovered, setIsMissionHovered] = useState(false);
  const [missionCycleNonce, setMissionCycleNonce] = useState(0);

  // Super Admin inline post editor state
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<HomePost | null>(null);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState<HomePostCategory>('news');
  const [postImageUrl, setPostImageUrl] = useState('');
  const [postVideoUrl, setPostVideoUrl] = useState('');
  const [postCtaText, setPostCtaText] = useState('');
  const [postCtaUrl, setPostCtaUrl] = useState('');
  const [postTelegramInput, setPostTelegramInput] = useState('');
  const [postPinned, setPostPinned] = useState(false);
  const [savingPost, setSavingPost] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const isSuperAdmin = user.role === 'super_admin';

  const activeHomePosts = useMemo(
    () =>
      [...homePosts]
        .filter(p => p.status === 'active')
        .sort((a, b) => Number(b.isPinned) - Number(a.isPinned)),
    [homePosts]
  );

  useEffect(() => {
    activeHomePostsRef.current = activeHomePosts;
  }, [activeHomePosts]);

  // Sync client-side rotation queue whenever activeHomePosts list changes
  useEffect(() => {
    const activeIds = activeHomePosts.map(p => p.id);
    const activeSet = new Set(activeIds);
    setOrderedPostIds(prev => {
      if (prev.length === 0) return activeIds;
      const kept = prev.filter(id => activeSet.has(id));
      const keptSet = new Set(kept);
      const newlyAdded = activeIds.filter(id => !keptSet.has(id));
      const next = [...newlyAdded, ...kept];
      if (next.length === prev.length && next.every((id, idx) => id === prev[idx])) {
        return prev;
      }
      return next;
    });
  }, [activeHomePosts]);

  const rotatedPosts = useMemo(() => {
    if (activeHomePosts.length === 0) return [];
    const byId = new Map(activeHomePosts.map(p => [p.id, p]));
    const resolved: HomePost[] = [];
    const seen = new Set<string>();
    for (const id of orderedPostIds) {
      const post = byId.get(id);
      if (post && !seen.has(id)) {
        resolved.push(post);
        seen.add(id);
      }
    }
    for (const post of activeHomePosts) {
      if (!seen.has(post.id)) {
        resolved.push(post);
      }
    }
    return resolved;
  }, [activeHomePosts, orderedPostIds]);

  const renderPosts = useMemo(
    () =>
      isSliding && rotatedPosts.length > 1
        ? [...rotatedPosts, rotatedPosts[0]]
        : rotatedPosts,
    [isSliding, rotatedPosts]
  );

  // Pause rotation if tab/WebView goes hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (touchPauseTimerRef.current) {
        window.clearTimeout(touchPauseTimerRef.current);
      }
      if (slideFinishTimerRef.current) {
        window.clearTimeout(slideFinishTimerRef.current);
      }
      if (missionTouchPauseTimerRef.current) {
        window.clearTimeout(missionTouchPauseTimerRef.current);
      }
      if (missionSlideFinishTimerRef.current) {
        window.clearTimeout(missionSlideFinishTimerRef.current);
      }
    };
  }, []);

  // Active non-quiz missions for 5-second HomePage mission posts carousel
  const activeFeaturedMissions = useMemo(
    () =>
      [...ecoMissions]
        .filter(m => m.status === 'active' && m.type !== 'quiz')
        .sort((a, b) => Number(b.rewardCoins || 0) - Number(a.rewardCoins || 0)),
    [ecoMissions]
  );

  useEffect(() => {
    activeFeaturedMissionsRef.current = activeFeaturedMissions;
  }, [activeFeaturedMissions]);

  useEffect(() => {
    const activeIds = activeFeaturedMissions.map(m => m.id);
    const activeSet = new Set(activeIds);
    setOrderedMissionIds(prev => {
      if (prev.length === 0) return activeIds;
      const kept = prev.filter(id => activeSet.has(id));
      const keptSet = new Set(kept);
      const newlyAdded = activeIds.filter(id => !keptSet.has(id));
      const next = [...newlyAdded, ...kept];
      if (next.length === prev.length && next.every((id, idx) => id === prev[idx])) {
        return prev;
      }
      return next;
    });
  }, [activeFeaturedMissions]);

  const rotatedMissions = useMemo(() => {
    if (activeFeaturedMissions.length === 0) return [];
    const byId = new Map(activeFeaturedMissions.map(m => [m.id, m]));
    const resolved: EcoMission[] = [];
    const seen = new Set<string>();
    for (const id of orderedMissionIds) {
      const m = byId.get(id);
      if (m && !seen.has(id)) {
        resolved.push(m);
        seen.add(id);
      }
    }
    for (const m of activeFeaturedMissions) {
      if (!seen.has(m.id)) resolved.push(m);
    }
    return resolved;
  }, [activeFeaturedMissions, orderedMissionIds]);

  const renderMissions = useMemo(
    () =>
      isMissionSliding && rotatedMissions.length > 1
        ? [...rotatedMissions, rotatedMissions[0]]
        : rotatedMissions,
    [isMissionSliding, rotatedMissions]
  );

  const completeMissionSlideRotation = () => {
    if (!isMissionSlidingRef.current) return;
    isMissionSlidingRef.current = false;
    if (missionSlideFinishTimerRef.current) {
      window.clearTimeout(missionSlideFinishTimerRef.current);
      missionSlideFinishTimerRef.current = null;
    }
    setOrderedMissionIds(prev => {
      const base = prev.length > 0 ? prev : activeFeaturedMissionsRef.current.map(m => m.id);
      if (base.length <= 1) return base;
      const [first, ...rest] = base;
      return [...rest, first];
    });
    setIsMissionSliding(false);
    setMissionSlideShiftPx(0);
  };

  const handleMissionTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== missionTrackRef.current || e.propertyName !== 'transform') return;
    completeMissionSlideRotation();
  };

  const triggerNextMissionSlide = () => {
    if (rotatedMissions.length <= 1 || isMissionSlidingRef.current) return;
    const scrollEl = missionScrollRef.current;
    const trackEl = missionTrackRef.current;
    if (scrollEl && scrollEl.scrollLeft > 4) {
      scrollEl.scrollTo({ left: 0, behavior: 'smooth' });
      return;
    }
    if (!trackEl) {
      setOrderedMissionIds(prev => {
        if (prev.length <= 1) return prev;
        const [first, ...rest] = prev;
        return [...rest, first];
      });
      return;
    }
    const cards = trackEl.querySelectorAll<HTMLElement>('[data-mission-card]');
    if (cards.length < 2) return;
    const stepPx = Math.max(180, cards[1].offsetLeft - cards[0].offsetLeft);
    isMissionSlidingRef.current = true;
    setMissionSlideShiftPx(stepPx);
    setIsMissionSliding(true);
    if (missionSlideFinishTimerRef.current) {
      window.clearTimeout(missionSlideFinishTimerRef.current);
    }
    missionSlideFinishTimerRef.current = window.setTimeout(() => {
      completeMissionSlideRotation();
    }, 450);
  };

  const shiftMissionPrev = () => {
    if (rotatedMissions.length <= 1) return;
    if (isMissionSlidingRef.current) {
      completeMissionSlideRotation();
    }
    setOrderedMissionIds(prev => {
      const base = prev.length > 0 ? prev : activeFeaturedMissions.map(m => m.id);
      if (base.length <= 1) return base;
      const last = base[base.length - 1];
      return [last, ...base.slice(0, base.length - 1)];
    });
    setMissionCycleNonce(n => n + 1);
    missionScrollRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const shiftMissionNext = () => {
    setMissionCycleNonce(n => n + 1);
    triggerNextMissionSlide();
  };

  const focusMissionById = (missionId: string) => {
    if (isMissionSlidingRef.current) {
      isMissionSlidingRef.current = false;
      if (missionSlideFinishTimerRef.current) {
        window.clearTimeout(missionSlideFinishTimerRef.current);
        missionSlideFinishTimerRef.current = null;
      }
      setIsMissionSliding(false);
      setMissionSlideShiftPx(0);
    }
    setOrderedMissionIds(prev => {
      const base = prev.length > 0 ? prev : activeFeaturedMissions.map(m => m.id);
      const targetIdx = base.indexOf(missionId);
      if (targetIdx <= 0) return base;
      return [...base.slice(targetIdx), ...base.slice(0, targetIdx)];
    });
    setMissionCycleNonce(n => n + 1);
    missionScrollRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const isMissionRotationPaused = Boolean(
    openedPost ||
      postModalOpen ||
      isMissionInteracting ||
      isMissionHovered ||
      isTabHidden ||
      rotatedMissions.length <= 1
  );

  // 5-second automatic rotation for HomePage Tezkor Missiyalar carousel
  useEffect(() => {
    if (isMissionRotationPaused || rotatedMissions.length <= 1) return;
    const intervalId = window.setInterval(() => {
      triggerNextMissionSlide();
    }, 5000);
    return () => window.clearInterval(intervalId);
  }, [isMissionRotationPaused, rotatedMissions.length, missionCycleNonce]);

  const completeSlideRotation = () => {
    if (!isSlidingRef.current) return;
    isSlidingRef.current = false;
    if (slideFinishTimerRef.current) {
      window.clearTimeout(slideFinishTimerRef.current);
      slideFinishTimerRef.current = null;
    }
    setOrderedPostIds(prev => {
      const base = prev.length > 0 ? prev : activeHomePostsRef.current.map(p => p.id);
      if (base.length <= 1) return base;
      const [first, ...rest] = base;
      return [...rest, first];
    });
    setIsSliding(false);
    setSlideShiftPx(0);
    setActiveNewsIdx(0);
  };

  const handleTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== newsTrackRef.current || e.propertyName !== 'transform') return;
    completeSlideRotation();
  };

  const isRotationPaused = Boolean(
    openedPost ||
      playingVideoPostId ||
      postModalOpen ||
      isCarouselInteracting ||
      isCarouselHovered ||
      isTabHidden ||
      rotatedPosts.length <= 1
  );

  const canRotatePosts = rotatedPosts.length > 1;

  // Fair 10-second rotation: smooth GPU slide left, then first post moves to last atomically
  useEffect(() => {
    if (isRotationPaused || !canRotatePosts) return;
    const intervalId = window.setInterval(() => {
      if (isSlidingRef.current) return;
      const scrollEl = newsScrollRef.current;
      const trackEl = newsTrackRef.current;
      if (!trackEl) return;

      if (scrollEl && scrollEl.scrollLeft > 4) {
        scrollEl.scrollTo({ left: 0, behavior: 'smooth' });
        return;
      }

      const cards = trackEl.querySelectorAll<HTMLElement>('[data-news-card]');
      if (cards.length < 2) return;
      const stepPx = Math.max(200, cards[1].offsetLeft - cards[0].offsetLeft);

      isSlidingRef.current = true;
      setSlideShiftPx(stepPx);
      setIsSliding(true);
      if (slideFinishTimerRef.current) {
        window.clearTimeout(slideFinishTimerRef.current);
      }
      slideFinishTimerRef.current = window.setTimeout(() => {
        completeSlideRotation();
      }, 480);
    }, 10000);
    return () => window.clearInterval(intervalId);
  }, [isRotationPaused, canRotatePosts, rotationCycleNonce]);

  // Close inline playback / opened post if deleted
  useEffect(() => {
    if (openedPost) {
      const fresh = activeHomePosts.find(p => p.id === openedPost.id);
      if (!fresh) setOpenedPost(null);
      else if (fresh !== openedPost) setOpenedPost(fresh);
    }
    if (playingVideoPostId && !activeHomePosts.some(p => p.id === playingVideoPostId)) {
      setPlayingVideoPostId(null);
    }
  }, [activeHomePosts, openedPost, playingVideoPostId]);

  const postCategoryMeta: Record<
    string,
    { label: string; icon: React.ComponentType<{ className?: string }>; badgeClass: string }
  > = {
    news: {
      label: 'Ekologiya',
      icon: Leaf,
      badgeClass: 'text-emerald-300 border-emerald-400/40 bg-[#051811]/85',
    },
    website: {
      label: 'Energetika',
      icon: Zap,
      badgeClass: 'text-amber-300 border-amber-400/40 bg-[#141707]/85',
    },
    bot_news: {
      label: 'Platforma',
      icon: Globe,
      badgeClass: 'text-sky-300 border-sky-400/40 bg-[#061822]/85',
    },
    channel_ad: {
      label: 'Telegram',
      icon: Send,
      badgeClass: 'text-cyan-300 border-cyan-400/40 bg-[#061822]/85',
    },
    school_event: {
      label: 'Maktab',
      icon: Sprout,
      badgeClass: 'text-emerald-300 border-emerald-400/40 bg-[#051811]/85',
    },
  };

  const pauseCarouselForTouch = () => {
    if (touchPauseTimerRef.current) {
      window.clearTimeout(touchPauseTimerRef.current);
      touchPauseTimerRef.current = null;
    }
    setIsCarouselInteracting(true);
  };

  const resumeCarouselAfterTouch = () => {
    if (touchPauseTimerRef.current) {
      window.clearTimeout(touchPauseTimerRef.current);
    }
    touchPauseTimerRef.current = window.setTimeout(() => {
      setIsCarouselInteracting(false);
    }, 2200);
  };

  const handleNewsScroll = () => {
    const el = newsScrollRef.current;
    if (!el || rotatedPosts.length <= 1) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = el.scrollLeft / maxScroll;
    const nextIdx = Math.min(
      rotatedPosts.length - 1,
      Math.max(0, Math.round(ratio * (rotatedPosts.length - 1)))
    );
    if (nextIdx !== activeNewsIdx) {
      setActiveNewsIdx(nextIdx);
    }
  };

  const focusPostById = (postId: string) => {
    if (isSlidingRef.current) {
      isSlidingRef.current = false;
      if (slideFinishTimerRef.current) {
        window.clearTimeout(slideFinishTimerRef.current);
        slideFinishTimerRef.current = null;
      }
      setIsSliding(false);
      setSlideShiftPx(0);
    }
    setOrderedPostIds(prev => {
      const base = prev.length > 0 ? prev : activeHomePosts.map(p => p.id);
      const targetIdx = base.indexOf(postId);
      if (targetIdx <= 0) return base;
      return [...base.slice(targetIdx), ...base.slice(0, targetIdx)];
    });
    setActiveNewsIdx(0);
    setRotationCycleNonce(n => n + 1);
    const el = newsScrollRef.current;
    if (el) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const handleOpenPostReader = (post: HomePost) => {
    triggerHaptic('light');
    setPlayingVideoPostId(null);
    setOpenedPost(post);
  };

  const defaultPostImage = resolveSiteImage('defaultPostImageUrl', '/assets/schools/eco_courtyard.jpg');
  const newsEmblemSrc = resolveMediaUrl(resolveSiteImage('newsEmblemUrl', earthEmblemImg)) || earthEmblemImg;
  const heroBannerSrc =
    resolveMediaUrl(resolveSiteImage('homeHeroBannerUrl', futuristicEcoCityBg)) || futuristicEcoCityBg;

  const resolvePostAction = (post: HomePost) => {
    const telegramPostUrl = resolveNewsTelegramPostUrl(post);
    const fallbackCtaUrl =
      post.category !== 'news' &&
      post.ctaUrl &&
      !isGenericEcoHerouzChannelUrl(post.ctaUrl)
        ? post.ctaUrl
        : '';
    const targetUrl = telegramPostUrl || fallbackCtaUrl;
    const buttonLabel = telegramPostUrl
      ? post.category === 'news'
        ? t('home.newsReadMore')
        : post.ctaText?.trim() || t('home.newsReadMore')
      : post.ctaText?.trim() || 'Ochish';
    return { targetUrl, buttonLabel };
  };

  const handleUploadInlineImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 80 * 1024 * 1024) {
      showNotification('Fayl hajmi 80 MB dan oshmasligi kerak', 'warning');
      e.target.value = '';
      return;
    }
    setUploadingMedia(true);
    try {
      const up = await uploadMediaFile(file, file.name);
      if (up.success && up.url) {
        setPostImageUrl(up.url);
        showNotification('Rasm muvaffaqiyatli yuklandi!', 'success');
      } else {
        showNotification(up.error || 'Rasm yuklashda xatolik', 'warning');
      }
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handleUploadInlineVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 80 * 1024 * 1024) {
      showNotification('Video hajmi 80 MB dan oshmasligi kerak', 'warning');
      e.target.value = '';
      return;
    }
    setUploadingVideo(true);
    try {
      const up = await uploadMediaFile(file, file.name);
      if (up.success && up.url) {
        setPostVideoUrl(up.url);
        showNotification('Video muvaffaqiyatli yuklandi!', 'success');
      } else {
        showNotification(up.error || 'Video yuklashda xatolik', 'warning');
      }
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const openCreatePost = () => {
    setEditingPost(null);
    setPostTitle('');
    setPostContent('');
    setPostCategory('news');
    setPostImageUrl('/assets/schools/eco_courtyard.jpg');
    setPostVideoUrl('');
    setPostCtaText('');
    setPostCtaUrl('');
    setPostTelegramInput('');
    setPostPinned(false);
    setPostModalOpen(true);
  };

  const openEditPost = (post: HomePost) => {
    setEditingPost(post);
    setPostTitle(post.title);
    setPostContent(post.content);
    setPostCategory(post.category);
    setPostImageUrl(post.imageUrl || '');
    setPostVideoUrl(post.videoUrl || '');
    setPostCtaText(post.ctaText || '');
    setPostCtaUrl(post.ctaUrl || '');
    setPostTelegramInput(post.telegramPostUrl || post.telegramPostId || '');
    setPostPinned(Boolean(post.isPinned));
    setPostModalOpen(true);
  };

  const inlineTgValidation = validateEcoHerouzPostInput(postTelegramInput);

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim() || savingPost) return;
    if (!inlineTgValidation.valid) {
      showNotification(inlineTgValidation.error || 'Telegram post havolasi noto‘g‘ri', 'warning');
      return;
    }
    if (isGenericEcoHerouzChannelUrl(postCtaUrl)) {
      showNotification(
        `Umumiy kanal havolasi emas, aniq post ID yoki ${ECOHERO_NEWS_CHANNEL_URL}/POST_ID kiriting`,
        'warning'
      );
      return;
    }
    setSavingPost(true);
    try {
      const tgPayload = {
        telegramPostId: inlineTgValidation.normalized?.postId || '',
        telegramPostUrl: inlineTgValidation.normalized?.postUrl || '',
        telegramPostInput: postTelegramInput.trim(),
      };
      if (editingPost) {
        const res = await updateHomePost(editingPost.id, {
          title: postTitle.trim(),
          content: postContent.trim(),
          category: postCategory,
          imageUrl: postImageUrl.trim() || undefined,
          videoUrl: postVideoUrl.trim(),
          ctaText: postCtaText.trim(),
          ctaUrl: postCtaUrl.trim(),
          ...tgPayload,
          isPinned: postPinned,
        });
        if (res.success) {
          setPostModalOpen(false);
          setEditingPost(null);
        }
      } else {
        const res = await createHomePost({
          title: postTitle.trim(),
          content: postContent.trim(),
          category: postCategory,
          imageUrl: postImageUrl.trim() || undefined,
          videoUrl: postVideoUrl.trim() || undefined,
          ctaText: postCtaText.trim() || undefined,
          ctaUrl: postCtaUrl.trim() || undefined,
          ...tgPayload,
          isPinned: postPinned,
        });
        if (res.success) {
          setPostModalOpen(false);
        }
      }
    } finally {
      setSavingPost(false);
    }
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.04 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring' as const, stiffness: 150, damping: 20 },
    },
  };

  const nationalGreeting = useMemo(() => getNationalGreeting(language), [language]);
  const firstName = useMemo(() => {
    const raw = String(user.fullName || '').trim();
    if (!raw || /mehmon|foydalanuvchi|student|guest/i.test(raw)) return '';
    return raw.split(/\s+/)[0] || '';
  }, [user.fullName]);

  const dynamicHomeCards = useMemo(() => {
    const cards = (siteSettings.homeCards || [])
      .filter(c => c.visible !== false)
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
    return cards.map(card => {
      let resolvedPhoto = card.imageUrl;
      if (card.id === 'card_rating' && card.imageUrl === '/assets/eco/ecocoin_vault.jpg') {
        resolvedPhoto = resolveSiteImage('quickRatingPhotoUrl', ecoCoinVaultImg);
      } else if (card.id === 'card_eco_bilim' && card.imageUrl === '/assets/eco/mission_books.jpg') {
        resolvedPhoto = resolveSiteImage('quickBilimPhotoUrl', ecoKnowledgeDeskPhoto);
      }
      return {
        id: card.id,
        title: card.title?.[language] || card.title?.uz || '',
        subtitle: card.subtitle?.[language] || card.subtitle?.uz || '',
        actionLabel: card.actionLabel?.[language] || card.actionLabel?.uz || '',
        photo: resolveMediaUrl(resolvedPhoto) || heroEcoForestImg,
        onClick: () => {
          triggerHaptic('medium');
          if (card.externalUrl && card.externalUrl.trim()) {
            openAdTargetUrl(card.externalUrl.trim());
          } else if (card.targetTab) {
            setActiveTab(card.targetTab);
          }
        },
      };
    });
  }, [siteSettings.homeCards, language, resolveSiteImage, triggerHaptic, setActiveTab]);

  const topSchools = useMemo(
    () =>
      [...schools]
        .sort((a, b) => Number(b.totalCoins || 0) - Number(a.totalCoins || 0))
        .slice(0, 3),
    [schools]
  );

  const topStudents = useMemo(
    () =>
      [...studentsLeaderboard]
        .sort((a, b) => Number(b.ecoCoins || 0) - Number(a.ecoCoins || 0))
        .slice(0, 3),
    [studentsLeaderboard]
  );

  const userLevel = Math.max(1, Math.floor(Math.sqrt(Number(user.totalCoinsEarned || user.ecoCoins || 0) / 80)) + 1);
  const currentStreak = Number(user.streakDays || user.activityStats?.streakDays || 0);
  const userXp = Number(user.totalCoinsEarned || user.ecoCoins || 0) * 4;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="relative w-full max-w-full overflow-x-clip pb-4 sm:pb-6 pt-2 sm:pt-3 space-y-5"
    >
      {/* 3D FUTURISTIC BIOSPHERE HERO COMMAND PANEL */}
      <motion.section
        variants={itemVariants}
        className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8"
      >
        <Eco3DSurface
          variant="vivid"
          className="relative overflow-hidden rounded-[28px] p-4 sm:p-6 lg:p-7"
        >
          <NationalPatternBg
            className="absolute inset-0"
            pattern={siteSettings.theme?.nationalPattern || 'atlas'}
            opacity={0.04}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-radial from-[#00F5A0]/16 via-emerald-500/5 to-transparent blur-2xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-5 lg:gap-7">
            {/* Left Identity, Zero-Pill Telemetry Strip & Primary Actions */}
            <div className="lg:col-span-7 min-w-0 space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#00F5A0]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sprout className="w-3.5 h-3.5 shrink-0" />
                    {siteSettings.brand?.tagline?.[language] || t('brand.slogan')}
                  </span>
                  <span className="text-emerald-300/35">·</span>
                  <span className="text-emerald-100/80 font-mono">LVL {userLevel}</span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-white tracking-tight leading-[1.12] drop-shadow-[0_3px_14px_rgba(0,0,0,0.55)]">
                  {nationalGreeting.greeting}
                  {firstName ? `, ${firstName}` : ''}!
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed max-w-xl">
                  {t('home.heroMotto1')} · {t('home.heroMotto2')}
                </p>
              </div>

              {/* Clean Recessed 3D Telemetry Well */}
              <div className="eco-well rounded-2xl p-3 sm:p-3.5 grid grid-cols-3 gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveTab('coins');
                  }}
                  className="text-left group cursor-pointer rounded-xl px-2 py-1 hover:bg-emerald-400/8 transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-100/70">
                    <img
                      src={ecoCoinBadgeImg}
                      alt=""
                      className="w-4 h-4 rounded-full object-cover shrink-0 border border-amber-300/50"
                    />
                    <span>EcoCoin</span>
                  </div>
                  <div className="text-base sm:text-lg font-black text-amber-300 mt-0.5">
                    <AnimatedMetricNumber value={Number(user.ecoCoins || 0)} />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveTab('admin');
                  }}
                  className="text-left group cursor-pointer rounded-xl px-2 py-1 border-l border-emerald-400/15 hover:bg-emerald-400/8 transition-colors"
                >
                  <div className="flex items-center gap-1 text-[10.5px] font-semibold text-emerald-100/70">
                    <Zap className="w-3.5 h-3.5 text-[#00F5A0] shrink-0" />
                    <span>Tajriba</span>
                  </div>
                  <div className="text-base sm:text-lg font-black text-[#00F5A0] mt-0.5">
                    <AnimatedMetricNumber value={userXp} suffix=" XP" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveTab('missions');
                  }}
                  className="text-left group cursor-pointer rounded-xl px-2 py-1 border-l border-emerald-400/15 hover:bg-emerald-400/8 transition-colors"
                >
                  <div className="flex items-center gap-1 text-[10.5px] font-semibold text-emerald-100/70">
                    <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>Streak</span>
                  </div>
                  <div className="text-base sm:text-lg font-black text-white mt-0.5">
                    <AnimatedMetricNumber value={Math.max(1, currentStreak)} suffix=" kun" />
                  </div>
                </button>
              </div>

              {/* Tactile Action Bar */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('medium');
                    setActiveTab('missions');
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl eco-btn-neon text-xs sm:text-[13px] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Target className="w-4 h-4" />
                  <span>Missiyalarni boshlash</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveTab('map');
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl eco-glass-subtle hover:border-[#00F5A0]/55 text-xs sm:text-[13px] font-bold text-white inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Globe className="w-4 h-4 text-[#00F5A0]" />
                  <span>Ekologik xarita</span>
                </button>
              </div>
            </div>

            {/* Right Interactive 3D Three.js Earth Globe Stage */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center w-full pt-1 pb-1 lg:py-0">
              <div className="relative mx-auto w-full max-w-[285px] sm:max-w-[330px] lg:max-w-[355px] aspect-square flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 rounded-full bg-radial from-[#00F5A0]/18 via-emerald-500/5 to-transparent blur-2xl"
                />
                <Suspense
                  fallback={
                    <div
                      aria-hidden="true"
                      className="w-[78%] h-[78%] rounded-full bg-gradient-to-br from-[#0B3B2B] via-[#06261C] to-[#03140E] border border-emerald-400/20 flex items-center justify-center shadow-inner"
                    >
                      <Globe className="w-12 h-12 text-emerald-400/45 animate-pulse" />
                    </div>
                  }
                >
                  <EcoHero3DBiosphere className="w-full h-full" />
                </Suspense>
              </div>
              <EcoMetaLine
                items={[
                  'Andijon',
                  user.region || "O'zbekiston",
                  user.schoolName || 'EcoHero Tarmog‘i',
                ]}
                className="justify-center mt-1 text-[11px]"
              />
            </div>
          </div>
        </Eco3DSurface>
      </motion.section>

      {/* ECO MONITORING REAL-TIME ENVIRONMENTAL LAUNCH */}
      <motion.section
        variants={itemVariants}
        className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8"
      >
        <Eco3DSurface
          variant="panel"
          interactiveTilt
          onClick={() => {
            triggerHaptic('medium');
            setActiveTab('monitoring');
          }}
          role="button"
          tabIndex={0}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerHaptic('medium');
              setActiveTab('monitoring');
            }
          }}
          className="w-full rounded-[22px] hover:border-[#00F5A0]/60 p-3.5 sm:p-4 flex items-center justify-between gap-3.5 text-left transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border border-[#00F5A0]/35 shrink-0 eco-photo-frame">
              <img
                src={ECO_PHOTOS.riverSensor}
                alt="Eco Monitoring Stansiyasi"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#03150D]/70 via-transparent to-transparent" />
              <Activity className="w-4 h-4 text-[#00F5A0] absolute bottom-1.5 right-1.5 drop-shadow" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                  ECO MONITORING
                </span>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#00F5A0] whitespace-nowrap">
                  Ob-havo · Havo sifati
                </span>
              </div>
              <p className="text-xs text-emerald-100/80 line-clamp-1">
                Hududingiz ob-havosi, PM2.5 / AQI indeksi, sun’iy intellekt tahlili va hududlar solishtirmasi
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl eco-btn-neon text-xs shrink-0 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
            <span>Ochish</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Eco3DSurface>
      </motion.section>

      {/* SECTION 1: EKOLOGIK YANGILIKLAR */}
      <motion.section
        variants={itemVariants}
        className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 space-y-3"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-[#00F5A0]/45 shrink-0 bg-[#04120C] shadow-[0_0_14px_rgba(0,245,160,0.22)]"
            >
              <img
                src={newsEmblemSrc}
                alt={t('home.newsTitle')}
                referrerPolicy="no-referrer"
                onError={e => {
                  if (e.currentTarget.dataset.fallbackUsed) return;
                  e.currentTarget.dataset.fallbackUsed = '1';
                  e.currentTarget.src = earthEmblemImg;
                }}
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="font-display text-base sm:text-xl font-extrabold text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] tracking-tight truncate">
              {t('home.newsTitle')}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isSuperAdmin && (
              <button
                type="button"
                onClick={openCreatePost}
                className="min-h-[36px] px-3 py-1.5 rounded-full border border-[#00F5A0]/45 bg-emerald-500/20 backdrop-blur-md text-[#00F5A0] hover:bg-emerald-500/30 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Post qo‘shish</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setActiveTab('media');
              }}
              className="min-h-[36px] px-3.5 py-1.5 rounded-full eco-glass-subtle hover:border-[#00F5A0]/55 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm shadow-black/20 cursor-pointer transition-all whitespace-nowrap shrink-0"
            >
              <span>{t('home.newsAll')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#00F5A0]" />
            </button>
          </div>
        </div>

        {/* Horizontal Swipe Carousel with 10s smooth GPU slide rotation */}
        {rotatedPosts.length > 0 ? (
          <div
            className="space-y-2.5"
            onMouseEnter={() => setIsCarouselHovered(true)}
            onMouseLeave={() => setIsCarouselHovered(false)}
          >
            <div
              ref={newsScrollRef}
              onScroll={handleNewsScroll}
              onTouchStart={pauseCarouselForTouch}
              onTouchEnd={resumeCarouselAfterTouch}
              onTouchCancel={resumeCarouselAfterTouch}
              className={`overflow-x-auto scrollbar-hide pb-1 ${
                isSliding ? '' : 'snap-x snap-mandatory'
              }`}
            >
              <div
                ref={newsTrackRef}
                onTransitionEnd={handleTrackTransitionEnd}
                style={{
                  transform: isSliding
                    ? `translate3d(-${slideShiftPx}px, 0, 0)`
                    : 'translate3d(0, 0, 0)',
                  transition: isSliding
                    ? 'transform 430ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'none',
                  willChange: isSliding ? 'transform' : 'auto',
                }}
                className="relative flex gap-3 sm:gap-4"
              >
                {renderPosts.map((post, renderIdx) => {
                  const isTailClone = isSliding && renderIdx === renderPosts.length - 1;
                  const catMeta = postCategoryMeta[post.category] || postCategoryMeta.news;
                  const CatIcon = catMeta.icon;
                  const formattedDate = formatUzNewsDate(post.createdAt);
                  const { targetUrl, buttonLabel } = resolvePostAction(post);
                  const isPlayingInline = !isTailClone && playingVideoPostId === post.id;
                  const hasCustomCover =
                    Boolean(post.imageUrl) && post.imageUrl !== '/assets/schools/eco_courtyard.jpg';

                  return (
                    <article
                      key={isTailClone ? `${post.id}__tail_slide` : post.id}
                      data-news-card
                      onClick={() => handleOpenPostReader(post)}
                      className="w-[78vw] max-w-[335px] sm:w-[330px] lg:w-[calc((100%-2rem)/3)] shrink-0 snap-start rounded-[22px] overflow-hidden eco-glass-vivid eco-pressable hover:border-[#00F5A0]/60 flex flex-col justify-between cursor-pointer"
                    >
                      <div className="min-w-0">
                        {/* Card Media Stage (Video or Photo) */}
                        <div className="relative h-36 sm:h-42 bg-[#040D0A] overflow-hidden">
                          {post.videoUrl ? (
                            isPlayingInline ? (
                              <video
                                src={resolveMediaUrl(post.videoUrl)}
                                poster={hasCustomCover ? resolveMediaUrl(post.imageUrl!) : undefined}
                                controls
                                autoPlay
                                playsInline
                                onClick={e => e.stopPropagation()}
                                onPause={() =>
                                  setPlayingVideoPostId(prev => (prev === post.id ? null : prev))
                                }
                                onEnded={() =>
                                  setPlayingVideoPostId(prev => (prev === post.id ? null : prev))
                                }
                                className="w-full h-full object-cover bg-black"
                              />
                            ) : (
                              <>
                                {hasCustomCover ? (
                                  <img
                                    src={resolveMediaUrl(post.imageUrl!)}
                                    loading="lazy"
                                    onError={e => {
                                      if (e.currentTarget.dataset.fallbackUsed) return;
                                      e.currentTarget.dataset.fallbackUsed = '1';
                                      e.currentTarget.src = heroEcoForestImg;
                                    }}
                                    referrerPolicy="no-referrer"
                                    alt={post.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <video
                                    src={resolveMediaUrl(post.videoUrl)}
                                    preload="metadata"
                                    muted
                                    playsInline
                                    className="w-full h-full object-cover"
                                  />
                                )}
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#051A11] via-[#051A11]/25 to-black/25" />
                                <button
                                  type="button"
                                  aria-label="Videoni ijro etish"
                                  onClick={e => {
                                    e.stopPropagation();
                                    triggerHaptic('light');
                                    setPlayingVideoPostId(post.id);
                                  }}
                                  className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-[#04140D]/85 hover:bg-emerald-500 text-white hover:text-[#04110B] border border-[#00F5A0]/65 shadow-[0_0_18px_rgba(0,245,160,0.4)] flex items-center justify-center transition-colors cursor-pointer z-10"
                                >
                                  <Play className="w-5 h-5 fill-current ml-0.5" />
                                </button>
                              </>
                            )
                          ) : (
                            <>
                              <img
                                src={resolveMediaUrl(
                                  !post.imageUrl || post.imageUrl === '/assets/schools/eco_courtyard.jpg'
                                    ? defaultPostImage
                                    : post.imageUrl
                                )}
                                loading="lazy"
                                onError={e => {
                                  if (e.currentTarget.dataset.fallbackUsed) return;
                                  e.currentTarget.dataset.fallbackUsed = '1';
                                  e.currentTarget.src = heroEcoForestImg;
                                }}
                                referrerPolicy="no-referrer"
                                alt={post.title}
                                className="w-full h-full object-cover"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#051A11] via-[#051A11]/25 to-black/25" />
                            </>
                          )}

                          {/* Category Overlay (hidden while controls play to keep video clear) */}
                          {!isPlayingInline && (
                            <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border shadow-sm ${catMeta.badgeClass}`}
                              >
                                <CatIcon className="w-3.5 h-3.5 shrink-0" />
                                <span>{catMeta.label}</span>
                              </span>
                              {post.videoUrl && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border border-purple-400/45 bg-[#120722]/90 text-purple-200">
                                  <Video className="w-3 h-3" />
                                  <span>Video</span>
                                </span>
                              )}
                            </div>
                          )}

                          {/* Super Admin Edit/Delete */}
                          {isSuperAdmin && !isPlayingInline && (
                            <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openEditPost(post);
                                }}
                                className="p-1.5 rounded-xl bg-[#040D0A]/85 text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition-colors cursor-pointer"
                                title="Postni o'zgartirish"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  deleteHomePost(post.id);
                                }}
                                className="p-1.5 rounded-xl bg-[#040D0A]/85 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                                title="Postni o'chirish"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Metadata & Title */}
                        <div className="p-3.5 sm:p-4 pb-2 space-y-2 min-w-0">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-emerald-100/75 tabular-nums">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>{formattedDate}</span>
                            </span>
                            <span className="truncate max-w-[140px] text-emerald-200/75">
                              {post.schoolName || post.authorName || ECOHERO_NEWS_CHANNEL_USERNAME}
                            </span>
                          </div>

                          <h2 className="font-display text-sm sm:text-[15px] font-extrabold text-white leading-snug line-clamp-2">
                            {post.title}
                          </h2>
                        </div>
                      </div>

                      {/* Full-Width Green Read More CTA (only rendered when direct post link exists) */}
                      {targetUrl ? (
                        <div className="px-3.5 sm:px-4 pb-3.5 pt-1.5">
                          <a
                            href={targetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={e => {
                              e.stopPropagation();
                              if (isInsideTelegramWebApp()) {
                                e.preventDefault();
                                openAdTargetUrl(targetUrl);
                              }
                            }}
                            className="w-full min-h-[40px] px-3 py-2 rounded-xl eco-btn-neon text-xs sm:text-[13px] flex items-center justify-center gap-1.5"
                          >
                            <span>{buttonLabel}</span>
                            <ChevronRight className="w-4 h-4 shrink-0" />
                          </a>
                        </div>
                      ) : (
                        <div className="px-3.5 sm:px-4 pb-3.5 pt-0.5">
                          <p className="text-[11px] text-emerald-100/75 line-clamp-2 leading-relaxed">
                            {post.content}
                          </p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Carousel Pagination Dots (reflects active lead post across fair rotation) */}
            {rotatedPosts.length > 1 && (
              <div className="flex items-center justify-center gap-1.5 pt-0.5">
                {activeHomePosts.slice(0, 10).map((post, idx) => {
                  const visibleLead = rotatedPosts[activeNewsIdx] || rotatedPosts[0];
                  const isCurrent = visibleLead?.id === post.id;
                  return (
                    <button
                      key={post.id}
                      type="button"
                      aria-label={`${idx + 1}-yangilik`}
                      onClick={() => focusPostById(post.id)}
                      className={`rounded-full transition-all cursor-pointer ${
                        isCurrent
                          ? 'w-5 h-2 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.55)]'
                          : 'w-2 h-2 bg-emerald-200/35 hover:bg-emerald-200/60'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div
            className="rounded-[22px] border border-emerald-400/28 bg-[#052015]/68 backdrop-blur-md shadow-lg shadow-black/25 p-6 flex items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="font-display text-sm font-extrabold text-white">
                {t('home.newsEmptyTitle')}
              </div>
              <p className="text-xs text-emerald-100/75">
                Rasmiy {ECOHERO_NEWS_CHANNEL_USERNAME} kanali postlarini bu yerdan kuzatishingiz mumkin.
              </p>
            </div>
            <a
              href={ECOHERO_NEWS_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: 'var(--eco-button)', color: 'var(--eco-button-text)' }}
              className="min-h-[40px] px-4 py-2 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 shrink-0"
            >
              <span>Kanal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </motion.section>

      {/* SECTION 2: COMPACT SEQUENTIAL ACTION CARDS (Admin-editable homeCards) */}
      {dynamicHomeCards.length > 0 && (
        <motion.section
          variants={itemVariants}
          className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 space-y-2 sm:space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2.5">
            <h2 className="font-display text-base sm:text-xl font-extrabold text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] tracking-tight truncate">
              {t('home.quickTitle')}
            </h2>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setActiveTab('rewards');
              }}
              className="min-h-[36px] px-3.5 py-1.5 rounded-full eco-glass-subtle hover:border-[#00F5A0]/55 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm shadow-black/20 cursor-pointer transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5A0]"
            >
              <span>{t('home.quickMore')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#00F5A0]" />
            </button>
          </div>

          <div
            className={`grid gap-2.5 sm:gap-3.5 ${
              dynamicHomeCards.length >= 3 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2'
            }`}
          >
            {dynamicHomeCards.map(tile => (
              <motion.button
                key={tile.id}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                type="button"
                onClick={tile.onClick}
                className="relative overflow-hidden rounded-2xl sm:rounded-[20px] eco-glass-vivid hover:border-[#00F5A0]/65 flex flex-col text-left group cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5A0] min-h-[118px]"
              >
                <div className="relative w-full h-[76px] sm:h-24 lg:h-28 overflow-hidden bg-gradient-to-br from-[#0B2E20] via-[#072116] to-[#04120C] shrink-0">
                  <img
                    src={tile.photo}
                    alt={tile.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={e => {
                      if (e.currentTarget.dataset.fallbackUsed) return;
                      e.currentTarget.dataset.fallbackUsed = '1';
                      e.currentTarget.src = heroEcoForestImg;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-[#041B12]/95 via-[#041B12]/40 to-transparent" />
                </div>

                <div className="flex-1 w-full px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex items-center justify-between gap-2 min-w-0">
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-display text-[12px] sm:text-sm lg:text-[15px] font-extrabold text-white leading-tight line-clamp-1">
                      {tile.title}
                    </div>
                    <div className="text-[10px] sm:text-xs font-medium text-emerald-100/80 leading-tight line-clamp-1">
                      {tile.subtitle}
                    </div>
                  </div>

                  <span
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-[#00F5A0]/45 bg-[#00F5A0]/14 text-[#00F5A0] flex items-center justify-center shrink-0 group-hover:translate-x-0.5 group-hover:bg-[#00F5A0]/25 transition-all"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.section>
      )}

      {/* SECTION 3: TEZKOR MISSIYALAR (Directly below Musobaqalar / Eco Bilim; 5s Auto-Rotation) */}
      {rotatedMissions.length > 0 && (
        <motion.section
          variants={itemVariants}
          className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 space-y-2.5 sm:space-y-3"
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[#00F5A0]/45 bg-[#062418]/80 backdrop-blur-md text-[#00F5A0] flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(0,245,160,0.2)]"
              >
                <Target className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base sm:text-xl font-extrabold text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] tracking-tight truncate">
                  {t('home.missionsTitle')}
                </h2>
                <p className="text-[10.5px] sm:text-xs font-medium text-emerald-100/80 truncate">
                  {t('home.missionsSubtitle')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {rotatedMissions.length > 1 && (
                <div className="hidden sm:flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Oldingi missiya"
                    onClick={() => {
                      triggerHaptic('light');
                      shiftMissionPrev();
                    }}
                    className="w-9 h-9 rounded-full bg-[#062418]/75 backdrop-blur-md border border-emerald-400/30 hover:border-emerald-300/60 text-emerald-100 flex items-center justify-center cursor-pointer transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Keyingi missiya"
                    onClick={() => {
                      triggerHaptic('light');
                      shiftMissionNext();
                    }}
                    className="w-9 h-9 rounded-full bg-[#062418]/75 backdrop-blur-md border border-emerald-400/30 hover:border-emerald-300/60 text-emerald-100 flex items-center justify-center cursor-pointer transition-all"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setActiveTab('missions');
                }}
                className="min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-full bg-[#062418]/75 backdrop-blur-md border border-emerald-400/32 hover:border-emerald-300/60 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm shadow-black/20 cursor-pointer transition-all whitespace-nowrap shrink-0"
              >
                <span>{t('home.missionsAll')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-300" />
              </button>
            </div>
          </div>

          <div
            className="space-y-2"
            onMouseEnter={() => setIsMissionHovered(true)}
            onMouseLeave={() => setIsMissionHovered(false)}
          >
            <div
              ref={missionScrollRef}
              onTouchStart={() => {
                if (missionTouchPauseTimerRef.current) {
                  window.clearTimeout(missionTouchPauseTimerRef.current);
                  missionTouchPauseTimerRef.current = null;
                }
                setIsMissionInteracting(true);
              }}
              onTouchEnd={() => {
                if (missionTouchPauseTimerRef.current) {
                  window.clearTimeout(missionTouchPauseTimerRef.current);
                }
                missionTouchPauseTimerRef.current = window.setTimeout(() => {
                  setIsMissionInteracting(false);
                }, 2000);
              }}
              onTouchCancel={() => setIsMissionInteracting(false)}
              className={`overflow-x-auto scrollbar-hide pb-1 ${
                isMissionSliding ? '' : 'snap-x snap-mandatory'
              }`}
            >
              <div
                ref={missionTrackRef}
                onTransitionEnd={handleMissionTrackTransitionEnd}
                style={{
                  transform: isMissionSliding
                    ? `translate3d(-${missionSlideShiftPx}px, 0, 0)`
                    : 'translate3d(0, 0, 0)',
                  transition: isMissionSliding
                    ? 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'none',
                  willChange: isMissionSliding ? 'transform' : 'auto',
                }}
                className="relative flex gap-2.5 sm:gap-3.5"
              >
                {renderMissions.map((mission, idx) => {
                  const isTailClone = isMissionSliding && idx === renderMissions.length - 1;
                  const badge = resolveMissionBadgeMeta(mission);
                  const photoSrc = resolveMissionPhoto(mission, siteSettings.images);
                  const isCompleted = missionCompletions.includes(mission.id);
                  const mySub = missionSubmissions.find(
                    s => s.missionId === mission.id && s.userId === user.uid
                  );

                  return (
                    <article
                      key={isTailClone ? `${mission.id}__mission_tail` : mission.id}
                      data-mission-card
                      onClick={() => {
                        triggerHaptic('medium');
                        openMissionInTab(mission.id);
                      }}
                      className="w-[78vw] max-w-[325px] sm:w-[320px] lg:w-[calc((100%-1.75rem)/3)] shrink-0 snap-start rounded-[20px] overflow-hidden eco-glass-vivid eco-pressable hover:border-[#00F5A0]/60 flex flex-col justify-between cursor-pointer"
                    >
                      <div className="p-3 sm:p-3.5 flex gap-3 items-stretch">
                        <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-2xl overflow-hidden border border-[#00F5A0]/35 bg-[#04120C] shrink-0 shadow-sm">
                          <img
                            src={resolveMediaUrl(photoSrc)}
                            alt={mission.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={e => {
                              if (e.currentTarget.dataset.fallbackUsed) return;
                              e.currentTarget.dataset.fallbackUsed = '1';
                              e.currentTarget.src = missionPlantingImg;
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border truncate ${badge.pillClass}`}
                            >
                              {badge.label}
                            </span>
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10.5px] font-mono font-extrabold text-amber-200 tabular-nums shrink-0">
                              <img
                                src={ecoCoinBadgeImg}
                                alt="EC"
                                className="w-3.5 h-3.5 rounded-full object-cover shrink-0"
                              />
                              <span>+{mission.rewardCoins} EC</span>
                            </span>
                          </div>

                          <h3 className="font-display text-[13px] sm:text-sm font-extrabold text-white leading-snug line-clamp-1">
                            {mission.title}
                          </h3>
                          <p className="text-[11px] text-emerald-100/75 leading-snug line-clamp-2">
                            {mission.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-3 sm:px-3.5 pb-3 pt-0.5 flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-100/80 truncate tabular-nums">
                            {isCompleted ? (
                              <span className="text-[#00F5A0] inline-flex items-center gap-1 font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Bajarilgan
                              </span>
                            ) : mySub?.status === 'pending' ? (
                              <span className="text-amber-300 inline-flex items-center gap-1 font-bold">
                                <Clock className="w-3.5 h-3.5" />
                                Tekshiruvda
                              </span>
                            ) : (
                              <span>+{mission.rewardCoins * 4} XP mukofot</span>
                            )}
                          </span>
                          <div className="h-1 w-24 rounded-full bg-[#03140D]/90 overflow-hidden border border-emerald-400/15">
                            <div
                              className={`h-full rounded-full ${
                                isCompleted
                                  ? 'w-full bg-[#00F5A0]'
                                  : mySub?.status === 'pending'
                                  ? 'w-2/3 bg-amber-400'
                                  : 'w-1/3 bg-emerald-400/80'
                              }`}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            triggerHaptic('medium');
                            openMissionInTab(mission.id);
                          }}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-xl eco-btn-neon text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <span>{isCompleted ? t('home.missionActionView') : t('home.missionActionDo')}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {rotatedMissions.length > 1 && (
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-1.5 mx-auto">
                  {activeFeaturedMissions.slice(0, 10).map((m, idx) => {
                    const isLead = rotatedMissions[0]?.id === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-label={`${idx + 1}-missiya`}
                        onClick={() => focusMissionById(m.id)}
                        className={`rounded-full transition-all cursor-pointer ${
                          isLead
                            ? 'w-5 h-2 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.55)]'
                            : 'w-2 h-2 bg-emerald-200/35 hover:bg-emerald-200/60'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </motion.section>
      )}

      {/* SECTION 4: REYTINGLAR PREVIEW (Yagona dizayn tizimida) */}
      {(topSchools.length > 0 || topStudents.length > 0) && (
        <motion.section
          variants={itemVariants}
          className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-amber-400/45 bg-[#062418]/85 text-amber-300 flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(251,191,36,0.18)]">
                <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base sm:text-xl font-extrabold text-white tracking-tight truncate">
                  Top Reytinglar
                </h2>
                <p className="text-[11px] font-medium text-emerald-100/80 truncate">
                  Eng faol maktablar va EcoHero yetakchilari
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setActiveTab('rating');
              }}
              className="min-h-[36px] px-3.5 py-1.5 rounded-full eco-glass-subtle hover:border-[#00F5A0]/55 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0"
            >
              <span>To&apos;liq reyting</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#00F5A0]" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Top Schools Card */}
            <Eco3DSurface variant="panel" className="rounded-[20px] p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#00F5A0]">
                  <School className="w-3.5 h-3.5" />
                  <span>Top Maktablar</span>
                </span>
                <span className="text-[10.5px] font-semibold text-emerald-100/70">EcoCoin bo&apos;yicha</span>
              </div>
              <div className="space-y-1.5">
                {topSchools.length > 0 ? (
                  topSchools.map((sc, idx) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setActiveTab('rating');
                      }}
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2 eco-well hover:border-[#00F5A0]/45 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black shrink-0 ${
                            idx === 0
                              ? 'bg-amber-400/20 text-amber-300 border border-amber-400/45'
                              : idx === 1
                              ? 'bg-slate-200/15 text-slate-200 border border-slate-300/30'
                              : 'bg-orange-400/15 text-orange-300 border border-orange-400/35'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{sc.name}</div>
                          <div className="text-[10px] text-emerald-100/70 truncate">
                            {sc.district || sc.region}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-extrabold text-amber-300 tabular-nums shrink-0">
                        <AnimatedMetricNumber value={Number(sc.totalCoins || 0)} suffix=" EC" />
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="text-xs text-emerald-100/70 py-3 text-center">Maktablar ma&apos;lumoti yuklanmoqda</div>
                )}
              </div>
            </Eco3DSurface>

            {/* Top Students Card */}
            <Eco3DSurface variant="panel" className="rounded-[20px] p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  <Users className="w-3.5 h-3.5" />
                  <span>Top EcoQahramonlar</span>
                </span>
                <span className="text-[10.5px] font-semibold text-emerald-100/70">Faol ball</span>
              </div>
              <div className="space-y-1.5">
                {topStudents.length > 0 ? (
                  topStudents.map((st, idx) => (
                    <button
                      key={st.uid}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setActiveTab('rating');
                      }}
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2 eco-well hover:border-[#00F5A0]/45 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black shrink-0 ${
                            idx === 0
                              ? 'bg-amber-400/20 text-amber-300 border border-amber-400/45'
                              : idx === 1
                              ? 'bg-slate-200/15 text-slate-200 border border-slate-300/30'
                              : 'bg-orange-400/15 text-orange-300 border border-orange-400/35'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{st.fullName}</div>
                          <div className="text-[10px] text-emerald-100/70 truncate">
                            {st.schoolName || st.district || "O'quvchi"}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-extrabold text-[#00F5A0] tabular-nums shrink-0">
                        <AnimatedMetricNumber value={Number(st.ecoCoins || 0)} suffix=" EC" />
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="text-xs text-emerald-100/70 py-3 text-center">Yetakchilar ro&apos;yxati shakllanmoqda</div>
                )}
              </div>
            </Eco3DSurface>
          </div>
        </motion.section>
      )}

      {/* SECTION 5: PARTNER AD PLACEMENT */}
      <EcoAdBanner placement="home_top" />

      {/* SECTION 6: PLATFORMA HAQIDA UMUMIY MA'LUMOT (Faqat Bosh sahifa pastki qismida) */}
      <motion.section
        variants={itemVariants}
        className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8"
      >
        <Eco3DSurface variant="panel" className="rounded-[22px] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#00F5A0]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>EcoHero O&apos;zbekiston Platformasi</span>
              </div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
                Tabiatni birgalikda asraymiz!
              </h2>
              <p className="text-xs text-emerald-100/80 leading-relaxed max-w-2xl">
                Har bir kichik ekologik harakat katta o&apos;zgarish keltiradi. Maktablar, eko-elchilar va hamkorlar bir tizimda real natija yaratmoqda.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setActiveTab('impact');
                }}
                className="min-h-[38px] px-3.5 py-2 rounded-xl eco-glass-subtle hover:border-[#00F5A0]/55 text-xs font-bold text-white cursor-pointer transition-colors"
              >
                Analitika
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setActiveTab('partners');
                }}
                className="min-h-[38px] px-3.5 py-2 rounded-xl eco-btn-neon text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Hamkorlar ({partners.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="eco-well p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-100/75">
                <Users className="w-3.5 h-3.5 text-[#00F5A0]" />
                <span>Ishtirokchilar</span>
              </div>
              <div className="font-mono text-base sm:text-lg font-black text-white tabular-nums mt-1">
                <AnimatedMetricNumber value={Number(liveMetrics?.totalUsers || studentsLeaderboard.length || 0)} />
              </div>
            </div>
            <div className="eco-well p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-100/75">
                <School className="w-3.5 h-3.5 text-sky-400" />
                <span>Maktablar</span>
              </div>
              <div className="font-mono text-base sm:text-lg font-black text-white tabular-nums mt-1">
                <AnimatedMetricNumber value={Number(liveMetrics?.totalSchools || schools.length || 0)} />
              </div>
            </div>
            <div className="eco-well p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-100/75">
                <TreeDeciduous className="w-3.5 h-3.5 text-emerald-400" />
                <span>Ekilgan daraxtlar</span>
              </div>
              <div className="font-mono text-base sm:text-lg font-black text-[#00F5A0] tabular-nums mt-1">
                <AnimatedMetricNumber value={Number(liveMetrics?.treesPlanted || 0)} />
              </div>
            </div>
            <div className="eco-well p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-100/75">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
                <span>Hal qilingan holatlar</span>
              </div>
              <div className="font-mono text-base sm:text-lg font-black text-amber-300 tabular-nums mt-1">
                <AnimatedMetricNumber value={Number(liveMetrics?.resolvedReports || 0)} />
              </div>
            </div>
          </div>
        </Eco3DSurface>
      </motion.section>

      {/* Post Reader & Video Viewer Modal (pauses auto-rotation while open) */}
      {openedPost && (
        <div
          onClick={() => setOpenedPost(null)}
          className="fixed inset-0 z-[125] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[24px] eco-glass-panel text-white shadow-2xl overflow-hidden"
          >
            <div className="relative bg-black">
              {openedPost.videoUrl ? (
                <video
                  src={resolveMediaUrl(openedPost.videoUrl)}
                  poster={
                    openedPost.imageUrl && openedPost.imageUrl !== '/assets/schools/eco_courtyard.jpg'
                      ? resolveMediaUrl(openedPost.imageUrl)
                      : undefined
                  }
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-72 object-contain bg-black"
                />
              ) : (
                <img
                  src={resolveMediaUrl(openedPost.imageUrl || '/assets/schools/eco_courtyard.jpg')}
                  onError={e => {
                    e.currentTarget.src = heroEcoForestImg;
                  }}
                  referrerPolicy="no-referrer"
                  alt={openedPost.title}
                  className="w-full max-h-64 object-cover"
                />
              )}
              <button
                type="button"
                aria-label="Yopish"
                onClick={() => setOpenedPost(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/65 hover:bg-black/85 border border-emerald-400/25 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-200/75 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#00F5A0]" />
                  <span>{formatUzNewsDate(openedPost.createdAt)}</span>
                </span>
                <span className="truncate">
                  {openedPost.schoolName || openedPost.authorName || ECOHERO_NEWS_CHANNEL_USERNAME}
                </span>
              </div>

              <h3 className="font-display text-base sm:text-lg font-extrabold text-white leading-snug">
                {openedPost.title}
              </h3>

              <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed whitespace-pre-line">
                {openedPost.content}
              </p>

              {(() => {
                const { targetUrl, buttonLabel } = resolvePostAction(openedPost);
                if (!targetUrl) return null;
                return (
                  <a
                    href={targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => {
                      if (isInsideTelegramWebApp()) {
                        e.preventDefault();
                        openAdTargetUrl(targetUrl);
                      }
                    }}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl eco-btn-neon text-sm flex items-center justify-center gap-2"
                  >
                    <span>{buttonLabel}</span>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </a>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Super Admin Inline Post Create / Edit Modal */}
      {isSuperAdmin && postModalOpen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl eco-glass-panel text-white p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black uppercase">
                {editingPost ? "Postni O'zgartirish" : "Yangi Post Qo'shish"}
              </h3>
              <button
                type="button"
                onClick={() => setPostModalOpen(false)}
                className="p-1.5 text-emerald-100/75 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSavePost} className="space-y-3 text-xs">
              <select
                value={postCategory}
                onChange={e => setPostCategory(e.target.value as HomePostCategory)}
                className="eco-glass-input w-full px-3.5 py-2.5 rounded-xl font-semibold outline-none"
              >
                <option value="news" className="bg-[#041B12] text-white">Eko-yangilik</option>
                <option value="bot_news" className="bg-[#041B12] text-white">Bot yangiligi</option>
                <option value="channel_ad" className="bg-[#041B12] text-white">Telegram kanal</option>
                <option value="school_event" className="bg-[#041B12] text-white">Maktab tadbiri</option>
                <option value="website" className="bg-[#041B12] text-white">Foydali sayt</option>
              </select>
              <input
                type="text"
                required
                value={postTitle}
                onChange={e => setPostTitle(e.target.value)}
                placeholder="Post sarlavhasi"
                className="eco-glass-input w-full px-3.5 py-2.5 rounded-xl font-semibold outline-none"
              />
              <textarea
                rows={3}
                required
                value={postContent}
                onChange={e => setPostContent(e.target.value)}
                placeholder="Post matni"
                className="eco-glass-input w-full px-3.5 py-2.5 rounded-xl font-semibold outline-none resize-none"
              />
              <div className="flex items-center gap-3">
                <label className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-sky-600/20 border border-sky-400/45 text-sky-200 font-bold flex items-center justify-center gap-2 cursor-pointer">
                  <ImageIcon className="w-4 h-4" />
                  <span>{uploadingMedia ? 'Rasm yuklanmoqda...' : 'Post rasmini yuklash'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadInlineImage}
                    className="hidden"
                  />
                </label>
                {postImageUrl && (
                  <img
                    src={resolveMediaUrl(postImageUrl)}
                    alt="Post preview"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover border border-sky-400/45 shrink-0"
                  />
                )}
              </div>
              <div className="space-y-2 p-3 rounded-xl eco-glass-subtle border-purple-400/30">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex-1 px-3 py-2 rounded-xl bg-purple-600/20 border border-purple-400/45 text-purple-200 font-bold flex items-center justify-center gap-2 cursor-pointer">
                    <Video className="w-4 h-4" />
                    <span>{uploadingVideo ? 'Video yuklanmoqda...' : 'Video yuklash (80 MB gacha)'}</span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleUploadInlineVideo}
                      className="hidden"
                    />
                  </label>
                  {postVideoUrl && (
                    <button
                      type="button"
                      onClick={() => setPostVideoUrl('')}
                      title="Videoni olib tashlash"
                      className="p-2 rounded-xl border border-rose-400/45 text-rose-300 hover:bg-rose-500/15 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={postVideoUrl}
                  onChange={e => setPostVideoUrl(e.target.value)}
                  placeholder="Yoki video havolasini kiriting (https://...)"
                  className="eco-glass-input w-full px-3 py-2 rounded-lg font-mono text-[11px] outline-none"
                />
                {postVideoUrl && (
                  <video
                    src={resolveMediaUrl(postVideoUrl)}
                    controls
                    playsInline
                    muted
                    className="w-full max-h-28 rounded-lg bg-black object-cover"
                  />
                )}
              </div>
              <div className="space-y-1.5 p-3 rounded-xl eco-glass-subtle">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#00F5A0]">
                  <span>Telegram post ({ECOHERO_NEWS_CHANNEL_USERNAME})</span>
                  <span className="text-[10px] font-normal text-emerald-100/70">ixtiyoriy</span>
                </div>
                <input
                  type="text"
                  value={postTelegramInput}
                  onChange={e => setPostTelegramInput(e.target.value)}
                  placeholder={`Post ID (125) yoki ${ECOHERO_NEWS_CHANNEL_URL}/125`}
                  className="eco-glass-input w-full px-3 py-2 rounded-lg font-mono text-xs outline-none"
                />
                {postTelegramInput.trim() ? (
                  inlineTgValidation.valid && inlineTgValidation.normalized ? (
                    <p className="text-[10px] text-[#00F5A0] font-mono truncate">
                      «Batafsil o‘qish» → {inlineTgValidation.normalized.postUrl}
                    </p>
                  ) : (
                    <p className="text-[10px] text-rose-300">{inlineTgValidation.error}</p>
                  )
                ) : (
                  <p className="text-[10px] text-emerald-100/70">
                    Bo‘sh qolsa tugma ko‘rinmaydi.
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={postCtaText}
                  onChange={e => setPostCtaText(e.target.value)}
                  placeholder="Tugma matni (ixtiyoriy)"
                  className="eco-glass-input w-full px-3.5 py-2.5 rounded-xl font-semibold outline-none"
                />
                <input
                  type="text"
                  value={postCtaUrl}
                  onChange={e => setPostCtaUrl(e.target.value)}
                  placeholder="Qo‘shimcha havola (ixtiyoriy)"
                  className="eco-glass-input w-full px-3.5 py-2.5 rounded-xl font-semibold outline-none"
                />
              </div>
              <label className="flex items-center gap-2 text-emerald-100 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={postPinned}
                  onChange={e => setPostPinned(e.target.checked)}
                  className="rounded accent-[#00F5A0]"
                />
                <span>Yuqoriga mahkamlash (Muhim)</span>
              </label>
              <button
                type="submit"
                disabled={savingPost || uploadingMedia || uploadingVideo}
                className="w-full py-3 rounded-xl eco-btn-neon uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {savingPost ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};
