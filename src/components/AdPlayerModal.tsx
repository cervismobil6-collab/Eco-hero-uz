import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Coins,
  ExternalLink,
  Gift,
  ShieldCheck,
  SkipForward,
  Sparkles,
  CheckCircle2,
  Loader2,
  Volume2,
  VolumeX,
  Bot,
  Globe,
  Send,
  X,
  Lock,
  Pause,
  Play,
  Maximize2,
  ArrowUpRight,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { EcoAd } from '../types/eco';
import { useEco } from '../context/EcoContext';
import { openAdTargetUrl, resolveMediaUrl } from '../utils/api';
import {
  enterAndroidImmersiveFullscreen,
  extractAdTelegramChannelHandle,
  isAndroidDevice,
  markInterstitialDismissed,
} from '../utils/adInterstitialController';
import heroEcoForestImg from '../assets/images/hero_eco_forest_1795179384249.jpg';

interface AdPlayerModalProps {
  ad: EcoAd;
  mode: 'interstitial' | 'post_purchase' | 'earn_coins';
  onComplete: (result?: { awardedCoins?: number }) => void;
  onClose?: () => void;
}

function isLogoImage(val?: string): boolean {
  if (!val) return false;
  const s = val.trim();
  return /^(https?:\/\/|\/uploads\/|\/assets\/|data:image\/)/i.test(s);
}

export const AdPlayerModal: React.FC<AdPlayerModalProps> = ({ ad, mode, onComplete, onClose }) => {
  const {
    startAdWatch,
    claimAdWatchReward,
    verifyAdSubscription,
    recordAdClick,
    recordAdImpression,
    resolveSiteImage,
  } = useEco();

  const requiredDurationSec = Math.max(5, Math.min(300, Number(ad.skipAfterSeconds || 15)));
  const [earnReady, setEarnReady] = useState(false);
  const [watchSessionId, setWatchSessionId] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [claimedCoins, setClaimedCoins] = useState<number | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [cooldownBlocked, setCooldownBlocked] = useState(false);
  const [muted, setMuted] = useState(true);
  const [videoPaused, setVideoPaused] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [interactiveStep, setInteractiveStep] = useState<0 | 1 | 2>(0);

  // Telegram channel real verification state
  const [channelClicked, setChannelClicked] = useState(false);
  const [verifyingSub, setVerifyingSub] = useState(false);
  const [subVerified, setSubVerified] = useState(false);
  const [subFeedback, setSubFeedback] = useState<string | null>(null);

  const autoClaimTriggeredRef = useRef(false);
  const awaitingChannelReturnRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const isPassiveInterstitial = mode === 'interstitial';
  const isInteractiveAd = ad.type === 'interactive' || ad.type === 'card';
  const androidDevice = isAndroidDevice();
  const telegramChannelHandle = extractAdTelegramChannelHandle(ad);

  const handleCloseInterstitial = useCallback(() => {
    if (isPassiveInterstitial) {
      markInterstitialDismissed(ad.id);
    }
    if (onClose) {
      onClose();
    } else if (isPassiveInterstitial) {
      onComplete();
    }
  }, [isPassiveInterstitial, ad.id, onClose, onComplete]);

  // Android Full-Screen Immersive & body scroll lock while overlay is mounted
  useEffect(() => {
    const exitImmersive = enterAndroidImmersiveFullscreen();
    return () => {
      exitImmersive();
    };
  }, []);

  // Escape key dismissal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (isPassiveInterstitial || onClose)) {
        handleCloseInterstitial();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPassiveInterstitial, onClose, handleCloseInterstitial]);

  useEffect(() => {
    setEarnReady(false);
    setWatchSessionId(null);
    setClaimedCoins(null);
    setClaimError(null);
    setCooldownBlocked(false);
    setVideoPaused(false);
    setVideoReady(false);
    setVideoFailed(false);
    setPosterFailed(false);
    setLogoFailed(false);
    setInteractiveStep(0);
    setChannelClicked(false);
    setVerifyingSub(false);
    setSubVerified(false);
    setSubFeedback(null);
    autoClaimTriggeredRef.current = false;
    awaitingChannelReturnRef.current = false;

    recordAdImpression(ad.id);

    if (mode === 'earn_coins') {
      let active = true;
      let readyTimer: number | null = null;
      startAdWatch(ad.id)
        .then(res => {
          if (!active) return;
          if (res.success && res.watchSessionId) {
            setWatchSessionId(res.watchSessionId);
            const silentMs = Math.max(4000, Number(res.requiredSeconds || requiredDurationSec) * 1000);
            readyTimer = window.setTimeout(() => {
              if (active) setEarnReady(true);
            }, silentMs);
          } else if (res.error) {
            setClaimError(res.error);
            if (res.cooldownActive) {
              setCooldownBlocked(true);
            }
          }
        })
        .catch(() => {
          if (active && onClose) onClose();
        });
      return () => {
        active = false;
        if (readyTimer !== null) window.clearTimeout(readyTimer);
      };
    }
  }, [ad.id, mode, requiredDurationSec]);

  // Silent backend reward claim once earnReady becomes true (no visible timer UI)
  useEffect(() => {
    if (
      mode !== 'earn_coins' ||
      cooldownBlocked ||
      !earnReady ||
      autoClaimTriggeredRef.current ||
      !watchSessionId
    ) {
      return;
    }
    autoClaimTriggeredRef.current = true;
    setClaiming(true);
    claimAdWatchReward(ad.id, watchSessionId)
      .then(res => {
        if (res.success) {
          setClaimedCoins(res.awardedCoins || ad.rewardCoins || 100);
        } else {
          setClaimError(res.error || 'Mukofot berilmadi');
        }
      })
      .finally(() => setClaiming(false));
  }, [mode, cooldownBlocked, earnReady, watchSessionId, ad.id, ad.rewardCoins, claimAdWatchReward]);

  // Silent fallback: if passive interstitial fails to render valid visual & copy, dismiss silently
  useEffect(() => {
    if (!isPassiveInterstitial) return;
    if (posterFailed && (!ad.videoUrl || videoFailed) && !ad.headline?.trim()) {
      handleCloseInterstitial();
    }
  }, [isPassiveInterstitial, posterFailed, videoFailed, ad.videoUrl, ad.headline, handleCloseInterstitial]);

  const handleVerifyChannelSubscription = useCallback(
    async (silentIfNotMember = false) => {
      if (!telegramChannelHandle || verifyingSub || subVerified) return;
      setVerifyingSub(true);
      setSubFeedback(null);
      try {
        const res = await verifyAdSubscription(ad.id);
        if (res.subscribed) {
          setSubVerified(true);
          setSubFeedback("Kanalga obuna tasdiqlandi! Endi bu reklama sizga qayta chiqmaydi.");
          window.setTimeout(() => {
            if (isPassiveInterstitial) {
              if (onClose) onClose();
              else onComplete();
            }
          }, 1100);
        } else if (!silentIfNotMember) {
          setSubFeedback(res.error || "Obuna hali tasdiqlanmadi. Avval kanalga qo'shiling va qayta tekshiring.");
        }
      } finally {
        setVerifyingSub(false);
      }
    },
    [telegramChannelHandle, verifyingSub, subVerified, verifyAdSubscription, ad.id, isPassiveInterstitial, onClose, onComplete]
  );

  // Re-verify automatically when the user returns from Telegram to EcoHero
  useEffect(() => {
    if (!telegramChannelHandle) return;
    const onReturnCheck = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (!awaitingChannelReturnRef.current) return;
      awaitingChannelReturnRef.current = false;
      window.setTimeout(() => {
        handleVerifyChannelSubscription(false);
      }, 650);
    };
    window.addEventListener('focus', onReturnCheck);
    document.addEventListener('visibilitychange', onReturnCheck);
    return () => {
      window.removeEventListener('focus', onReturnCheck);
      document.removeEventListener('visibilitychange', onReturnCheck);
    };
  }, [telegramChannelHandle, handleVerifyChannelSubscription]);

  const rewardAmount = Number(ad.rewardCoins) > 0 ? Number(ad.rewardCoins) : 100;

  const ctaKind =
    ad.ctaType ||
    (/t\.me\/|telegram\.me\//i.test(String(ad.ctaUrl || ''))
      ? /bot$/i.test(String(ad.ctaUrl || ''))
        ? 'telegram_bot'
        : 'telegram_channel'
      : 'website');

  const CtaIcon = ctaKind === 'telegram_bot' ? Bot : ctaKind === 'telegram_channel' ? Send : Globe;
  const resolvedCtaLabel = (() => {
    const raw = String(ad.ctaText || '').trim();
    if (telegramChannelHandle) {
      if (!raw || /^(kanalga o['’`]tish|batafsil ma['’`]lumot|batafsil ko['’`]rish)$/i.test(raw)) {
        return "QO'SHILISH";
      }
      return raw;
    }
    if (raw) return raw;
    return ctaKind === 'telegram_bot' ? "Botga o'tish" : "QO'SHILISH";
  })();

  const resolvedCtaUrl =
    ad.ctaUrl ||
    (telegramChannelHandle
      ? `https://t.me/${telegramChannelHandle.replace(/^@/, '')}`
      : '');

  const handleOpenDestination = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    recordAdClick(ad.id);
    if (telegramChannelHandle) {
      setChannelClicked(true);
      awaitingChannelReturnRef.current = true;
    }
    if (resolvedCtaUrl) {
      openAdTargetUrl(resolvedCtaUrl);
    }
  };

  const toggleVideoPlayPause = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setVideoPaused(false);
    } else {
      el.pause();
      setVideoPaused(true);
    }
  };

  const handleRequestExplicitFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const docEl = document.documentElement as any;
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else if (typeof docEl?.requestFullscreen === 'function') {
        docEl.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      }
    } catch {
      // ignore if unsupported
    }
  };

  const hasSponsorAvatar = isLogoImage(ad.sponsorLogo) && !logoFailed;
  const rawPosterUrl = resolveMediaUrl(ad.imageUrl);
  const defaultAdPoster =
    resolveMediaUrl(resolveSiteImage('adDefaultBannerUrl', heroEcoForestImg)) || heroEcoForestImg;
  const posterUrl = !posterFailed && rawPosterUrl ? rawPosterUrl : defaultAdPoster;
  const videoUrl = ad.videoUrl ? resolveMediaUrl(ad.videoUrl) : '';

  const interactiveSlides = [
    {
      badge: 'Taklif',
      title: ad.headline,
      detail: ad.subheadline || `${ad.sponsorName} hamkorligidagi maxsus ekologik dastur.`,
    },
    {
      badge: 'Afzallik',
      title: ad.sponsorName || 'Rasmiy Hamkor',
      detail: ad.complianceNote || "O'quvchilar va yoshlar uchun xavfsiz va tasdiqlangan hamkorlik.",
    },
    {
      badge: 'Harakat',
      title: resolvedCtaLabel,
      detail: resolvedCtaUrl
        ? `Havolaga o'tish uchun pastdagi tugmani bosing (${ctaKind === 'website' ? 'Rasmiy sahifa' : 'Telegram'}).`
        : 'ECO HERO hamkorlik tarmog‘i',
    },
  ];

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${ad.sponsorName || 'Homiy'} reklamasi`}
      className="fixed inset-0 z-[260] flex items-center justify-center bg-[#020907] sm:bg-[#020907]/95 sm:backdrop-blur-md sm:p-4 overflow-hidden select-none"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onClick={() => {
          if (!videoUrl && !isInteractiveAd && ad.clickOpensLink !== false && resolvedCtaUrl) {
            handleOpenDestination();
          }
        }}
        className={`relative w-full h-[100dvh] sm:h-[94dvh] sm:max-w-[520px] md:max-w-[720px] rounded-none sm:rounded-[28px] bg-[#030B08] sm:border sm:border-emerald-500/30 text-white shadow-2xl overflow-hidden flex flex-col justify-between ${
          !videoUrl && !isInteractiveAd && ad.clickOpensLink !== false && resolvedCtaUrl ? 'cursor-pointer' : ''
        }`}
      >
        {/* FULL-BLEED BACKGROUND VISUAL STAGE */}
        <div className="absolute inset-0 z-0 bg-[#030B08] overflow-hidden">
          {posterUrl && (
            <img
              src={posterUrl}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setPosterFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover ${
                videoUrl && !videoFailed
                  ? 'opacity-30 scale-110 blur-xl'
                  : isInteractiveAd
                  ? 'opacity-45 scale-105'
                  : 'opacity-100'
              }`}
            />
          )}

          {videoUrl && !videoFailed ? (
            <>
              <video
                ref={videoRef}
                key={videoUrl}
                src={videoUrl}
                poster={posterUrl}
                autoPlay
                loop
                playsInline
                preload="auto"
                muted={muted}
                onClick={toggleVideoPlayPause}
                onCanPlay={() => setVideoReady(true)}
                onPlaying={() => {
                  setVideoReady(true);
                  setVideoPaused(false);
                }}
                onWaiting={() => setVideoReady(false)}
                onError={() => {
                  setVideoFailed(true);
                  setVideoReady(true);
                }}
                className="relative z-[1] w-full h-full object-contain sm:object-cover cursor-pointer"
              />
              {!videoReady && (
                <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2 bg-black/45 pointer-events-none">
                  <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
                  <span className="text-[11px] font-bold text-slate-200">Yuklanmoqda...</span>
                </div>
              )}
            </>
          ) : (
            <img
              src={posterUrl}
              alt={ad.title}
              referrerPolicy="no-referrer"
              onError={() => setPosterFailed(true)}
              className={`relative z-[1] w-full h-full object-cover transition-transform duration-700 ${
                isInteractiveAd ? 'opacity-65' : 'opacity-100'
              }`}
            />
          )}

          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/85 via-black/45 to-transparent pointer-events-none z-[3]" />
          <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#020907] via-[#020907]/90 to-transparent pointer-events-none z-[3]" />
        </div>

        {/* TOP SAFE-AREA CONTROLS (Zero timers / countdowns) */}
        <div
          className="relative z-20 shrink-0"
          style={{ paddingTop: 'max(0px, env(safe-area-inset-top))' }}
        >
          <div className="px-3.5 sm:px-5 pt-3.5 pb-2 flex items-center justify-between gap-2">
            {/* Left format controls */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-[10px] font-black uppercase tracking-wider text-amber-300 shrink-0">
                Reklama
              </span>
              {videoUrl && !videoFailed && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      setMuted(m => {
                        const next = !m;
                        if (videoRef.current) videoRef.current.muted = next;
                        return next;
                      });
                    }}
                    className="min-h-[36px] px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-white hover:bg-black/90 cursor-pointer flex items-center gap-1 text-[11px] font-bold"
                    aria-label={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
                  >
                    {muted ? (
                      <VolumeX className="w-3.5 h-3.5 text-amber-400" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span className="hidden xs:inline">{muted ? 'Ovoz' : 'Yoniq'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleVideoPlayPause}
                    className="w-9 h-9 rounded-full bg-black/70 border border-white/15 text-white hover:bg-black/90 cursor-pointer flex items-center justify-center"
                    aria-label={videoPaused ? 'Davom ettirish' : "To'xtatish"}
                  >
                    {videoPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
              {isInteractiveAd && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-bold text-emerald-300 inline-flex items-center gap-1">
                  <Layers className="w-3 h-3" /> Interaktiv
                </span>
              )}
              {androidDevice && (
                <button
                  type="button"
                  onClick={handleRequestExplicitFullscreen}
                  className="w-9 h-9 rounded-full bg-black/70 border border-white/15 text-slate-200 hover:text-white flex items-center justify-center cursor-pointer"
                  aria-label="To'liq ekran"
                  title="To'liq ekran"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Right Close X Button */}
            <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
              <button
                type="button"
                onClick={mode === 'post_purchase' ? () => onComplete() : handleCloseInterstitial}
                aria-label="Reklamani yopish"
                className="w-11 h-11 rounded-full bg-black/80 hover:bg-white/20 border border-white/25 text-white flex items-center justify-center shadow-lg cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* CENTER INTERACTIVE STAGE */}
        {isInteractiveAd && (
          <div
            onClick={e => e.stopPropagation()}
            className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 py-4 overflow-y-auto"
          >
            <div className="w-full max-w-md rounded-3xl bg-[#071812]/88 backdrop-blur-xl border border-emerald-400/30 p-4 sm:p-5 shadow-2xl space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-[#00F5A0] text-[10px] font-black uppercase tracking-wider">
                  {interactiveSlides[interactiveStep].badge}
                </span>
                <div className="flex items-center gap-1">
                  {interactiveSlides.map((slide, idx) => (
                    <button
                      key={slide.badge}
                      type="button"
                      onClick={() => setInteractiveStep(idx as 0 | 1 | 2)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                        interactiveStep === idx
                          ? 'bg-emerald-500 text-[#04110B]'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base sm:text-lg font-black text-white leading-snug">
                  {interactiveSlides[interactiveStep].title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {interactiveSlides[interactiveStep].detail}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setInteractiveStep(prev => ((prev + 1) % 3) as 0 | 1 | 2)}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                >
                  Keyingi ma&apos;lumot →
                </button>
                {resolvedCtaUrl && (
                  <button
                    type="button"
                    onClick={handleOpenDestination}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#04110B] text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Ochish</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* BOTTOM ADVERTISER IDENTITY, DESCRIPTION & CTA HUD */}
        <div
          onClick={e => e.stopPropagation()}
          className="relative z-20 shrink-0 px-4 sm:px-6 pt-6 space-y-3.5 bg-gradient-to-t from-[#020907] via-[#020907]/95 to-transparent"
          style={{ paddingBottom: 'max(18px, env(safe-area-inset-bottom))' }}
        >
          {/* Advertiser Logo + Name + Mode tag */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {hasSponsorAvatar ? (
                <img
                  src={resolveMediaUrl(ad.sponsorLogo!)}
                  alt={ad.sponsorName}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="w-12 h-12 rounded-2xl object-cover border-2 border-emerald-400/50 bg-[#071812] shadow-lg shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00F5A0] to-emerald-600 text-[#04110B] font-black text-base flex items-center justify-center shadow-lg shrink-0">
                  {ad.sponsorLogo && ad.sponsorLogo.trim().length <= 3
                    ? ad.sponsorLogo
                    : (ad.sponsorName || 'E').trim().charAt(0).toUpperCase()}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm sm:text-base font-black text-white truncate">
                    {ad.sponsorName || 'ECO HERO Hamkori'}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#00F5A0] shrink-0" />
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300/90 truncate">
                  {mode === 'post_purchase' ? (
                    <>
                      <Gift className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Sovg&apos;a vaucheringiz tayyorlanmoqda</span>
                    </>
                  ) : mode === 'earn_coins' ? (
                    <>
                      <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>+{rewardAmount} EcoCoin</span>
                    </>
                  ) : (
                    <>
                      <CtaIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>Rasmiy hamkor taklifi</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Ad Headline & Description */}
          <div className="space-y-1">
            <h3 className="text-lg sm:text-2xl font-black text-white leading-tight tracking-tight">
              {ad.headline}
            </h3>
            {ad.subheadline && (
              <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed line-clamp-3">
                {ad.subheadline}
              </p>
            )}
          </div>

          {mode === 'earn_coins' && claimError && (
            <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-xs font-semibold text-amber-200 flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{claimError}</span>
            </div>
          )}

          {mode === 'earn_coins' && claimedCoins !== null && (
            <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center gap-2 text-emerald-200 font-bold text-xs sm:text-sm">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Tabriklaymiz! +{claimedCoins} EcoCoin qo&apos;shildi!</span>
            </div>
          )}

          {subFeedback && (
            <div
              className={`p-3 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
                subVerified
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                  : 'bg-amber-500/15 border-amber-500/35 text-amber-200'
              }`}
            >
              {subVerified ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Send className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <span>{subFeedback}</span>
            </div>
          )}

          {/* Action CTA (QO'SHILISH preserved; Yopish va qaytish removed) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
            {resolvedCtaUrl && (
              <button
                type="button"
                onClick={handleOpenDestination}
                className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#00F5A0] to-[#10B981] hover:brightness-105 text-[#04110B] font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 cursor-pointer active:scale-[0.98] transition-all"
              >
                <CtaIcon className="w-4 h-4 shrink-0" />
                <span>{resolvedCtaLabel}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </button>
            )}

            {telegramChannelHandle && channelClicked && !subVerified && (
              <button
                type="button"
                disabled={verifyingSub}
                onClick={() => handleVerifyChannelSubscription(false)}
                className="sm:w-auto min-h-[48px] px-4 py-3 rounded-2xl bg-white/12 hover:bg-white/20 border border-emerald-400/35 text-emerald-200 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {verifyingSub ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                <span>Obunani tekshirish</span>
              </button>
            )}

            {mode === 'post_purchase' && (
              <button
                type="button"
                onClick={() => onComplete()}
                className="sm:w-auto min-h-[48px] px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 bg-white text-[#04110B] hover:bg-emerald-100 cursor-pointer transition-all"
              >
                <SkipForward className="w-4 h-4" />
                <span>Vaucherni ko&apos;rish</span>
              </button>
            )}

            {mode === 'earn_coins' && (
              <button
                type="button"
                disabled={!earnReady || claiming || cooldownBlocked}
                onClick={() => {
                  if (claimedCoins !== null) {
                    onComplete({ awardedCoins: claimedCoins });
                  } else if (watchSessionId && earnReady && !claiming) {
                    setClaiming(true);
                    claimAdWatchReward(ad.id, watchSessionId)
                      .then(res => {
                        if (res.success) {
                          const coins = res.awardedCoins || rewardAmount;
                          setClaimedCoins(coins);
                          onComplete({ awardedCoins: coins });
                        }
                      })
                      .finally(() => setClaiming(false));
                  }
                }}
                className={`sm:w-auto min-h-[48px] px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  !earnReady || claiming || cooldownBlocked
                    ? 'bg-white/10 text-slate-300 cursor-not-allowed'
                    : 'bg-amber-400 hover:bg-amber-300 text-[#04110B] shadow-lg cursor-pointer'
                }`}
              >
                {claiming ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>+{rewardAmount} EcoCoin...</span>
                  </>
                ) : claimedCoins !== null ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Davom etish (+{claimedCoins})</span>
                  </>
                ) : earnReady ? (
                  <>
                    <Coins className="w-4 h-4" />
                    <span>+{rewardAmount} EcoCoin olish</span>
                  </>
                ) : (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>+{rewardAmount} EcoCoin</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
