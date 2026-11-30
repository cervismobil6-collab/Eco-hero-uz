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
 * Replaces inline banner cards with frequency-capped Full-Screen Immersive Interstitial Ads.
 * Uses the existing EcoHero ecoAds / Firestore / native Android SDK pipeline without showing errors on load failure.
 */
export const EcoAdBanner: React.FC<EcoAdBannerProps> = ({ placement, ad: customAd }) => {
  const {
    ecoAds,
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

    const candidate =
      customAd && customAd.status === 'active' && canShowAutoInterstitial(customAd.id)
        ? customAd
        : pickEligibleInterstitialAd(ecoAds, placement);

    if (!candidate) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (cancelled || triggeredForMountRef.current) return;
      if (!canShowAutoInterstitial(candidate.id)) return;

      try {
        const mediaReady = await verifyPassiveAdReady(candidate);
        if (cancelled || !mediaReady) return;

        // Re-check cap after async preload
        if (!canShowAutoInterstitial(candidate.id)) return;
        triggeredForMountRef.current = true;

        // 1. Prefer real native / AdMob Interstitial SDK if present in Android wrapper
        const nativeRes = await tryShowNativeInterstitialAd(candidate);
        if (cancelled) return;

        if (nativeRes.handled) {
          markInterstitialShown(candidate.id);
          recordAdImpression(candidate.id);
          return;
        }

        // 2. Otherwise present Full-Screen Immersive Interstitial overlay via EcoHero AdPlayerModal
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
  }, [ecoAds, customAd, placement, hasBlockingModal, activeInterstitialAd, recordAdImpression]);

  if (!activeInterstitialAd) {
    return null;
  }

  const handleClose = () => {
    markInterstitialDismissed(activeInterstitialAd.id);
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
