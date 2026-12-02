import React, { useEffect, useRef, useState } from 'react';
import { useEco } from '../context/EcoContext';
import { EcoAd, EcoAdPlacement } from '../types/eco';
import { AdPlayerModal } from './AdPlayerModal';
import {
  canShowAutoInterstitial,
  markInterstitialDismissed,
  markInterstitialShown,
  pickEligibleInterstitialAd,
  tryShowNativeInterstitialAd,
  verifyPassiveAdReady,
} from '../utils/adInterstitialController';

interface EcoAdBannerProps {
  placement: Exclude<EcoAdPlacement, 'post_purchase' | 'earn_coins'>;
  className?: string;
  ad?: EcoAd;
}

/**
 * Full-Screen Interstitial Placement Controller
 * - On Eco Bozor entry (`placement === 'shop_top'`), queries the backend Smart Ad System
 *   (`POST /api/ads/smart-check`) which enforces the strict 2-hour per-user cooldown,
 *   re-verifies Telegram channel subscriptions via getChatMember, and serves the next
 *   sequential unsubscribed ad (`1 -> 2 -> 3 -> 1`).
 * - Shows zero timers or countdowns and fails silently if no ad is ready.
 */
export const EcoAdBanner: React.FC<EcoAdBannerProps> = ({ placement, ad: customAd }) => {
  const {
    ecoAds,
    userAdState,
    checkSmartShopAd,
    recordAdImpression,
    authModalOpen,
    onboardingModalOpen,
    roleRequestModalOpen,
    dailyStreakModalOpen,
  } = useEco();

  const [activeInterstitialAd, setActiveInterstitialAd] = useState<EcoAd | null>(null);
  const triggeredForMountRef = useRef(false);

  const hasBlockingModal =
    authModalOpen || onboardingModalOpen || roleRequestModalOpen || dailyStreakModalOpen;

  useEffect(() => {
    if (triggeredForMountRef.current || activeInterstitialAd || hasBlockingModal) {
      return;
    }

    let cancelled = false;

    if (placement === 'shop_top' && !customAd) {
      triggeredForMountRef.current = true;
      const timer = window.setTimeout(async () => {
        if (cancelled) return;
        try {
          const smartRes = await checkSmartShopAd({ forceRecheck: true });
          if (cancelled || !smartRes.shouldShow || !smartRes.ad) return;

          const mediaReady = await verifyPassiveAdReady(smartRes.ad);
          if (cancelled || !mediaReady) return;

          const nativeRes = await tryShowNativeInterstitialAd(smartRes.ad);
          if (cancelled) return;
          if (nativeRes.handled) return;

          setActiveInterstitialAd(smartRes.ad);
        } catch {
          // Silent fallback: never block or show errors to user
        }
      }, 350);

      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    const subscribedSet = new Set(userAdState?.subscribedAdIds || []);
    const unsubscribedAds = ecoAds.filter(a => a && !subscribedSet.has(a.id));

    const candidate =
      customAd && customAd.status === 'active' && !subscribedSet.has(customAd.id) && canShowAutoInterstitial(customAd.id)
        ? customAd
        : pickEligibleInterstitialAd(unsubscribedAds, placement);

    if (!candidate) {
      return;
    }

    const timer = window.setTimeout(async () => {
      if (cancelled || triggeredForMountRef.current) return;
      if (!canShowAutoInterstitial(candidate.id)) return;

      try {
        const mediaReady = await verifyPassiveAdReady(candidate);
        if (cancelled || !mediaReady) return;

        if (!canShowAutoInterstitial(candidate.id)) return;
        triggeredForMountRef.current = true;

        const nativeRes = await tryShowNativeInterstitialAd(candidate);
        if (cancelled) return;

        if (nativeRes.handled) {
          markInterstitialShown(candidate.id);
          recordAdImpression(candidate.id);
          return;
        }

        markInterstitialShown(candidate.id);
        setActiveInterstitialAd(candidate);
      } catch {
        // Silent fallback: never surface ad errors to the user
      }
    }, 1400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    ecoAds,
    userAdState?.subscribedAdIds,
    customAd,
    placement,
    hasBlockingModal,
    activeInterstitialAd,
    checkSmartShopAd,
    recordAdImpression,
  ]);

  if (!activeInterstitialAd) {
    return null;
  }

  const handleClose = () => {
    if (placement !== 'shop_top') {
      markInterstitialDismissed(activeInterstitialAd.id);
    }
    setActiveInterstitialAd(null);
  };

  return (
    <AdPlayerModal
      ad={activeInterstitialAd}
      mode="interstitial"
      onComplete={handleClose}
      onClose={handleClose}
    />
  );
};
