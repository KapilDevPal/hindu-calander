import { useEffect, useState } from 'react';
import mobileAds, {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
  MaxAdContentRating,
  TestIds,
} from 'react-native-google-mobile-ads';

import { ADMOB_UNITS, ADS_ENABLED } from '@/constants/ads';

/** Real unit IDs in release builds; Google's test IDs while developing (avoids invalid traffic). */
export const AD_UNIT_IDS = {
  banner: __DEV__ ? TestIds.ADAPTIVE_BANNER : ADMOB_UNITS.banner,
  native: __DEV__ ? TestIds.NATIVE : ADMOB_UNITS.native,
};

let startPromise: Promise<boolean> | null = null;

/**
 * Google's recommended start-up order:
 *   1. gather consent (UMP: shows the GDPR/UK form only where it is required),
 *   2. initialise the Mobile Ads SDK only if ads may be requested.
 * Safe to call many times; runs once. Resolves to whether ads can be shown.
 */
export function startAds(): Promise<boolean> {
  if (!ADS_ENABLED) return Promise.resolve(false);
  startPromise ??= (async () => {
    try {
      await AdsConsent.gatherConsent();
    } catch {
      // Consent form failed (e.g. offline). Fall through: canRequestAds may still be true.
    }
    try {
      const { canRequestAds } = await AdsConsent.getConsentInfo();
      if (!canRequestAds) return false;
      await mobileAds().setRequestConfiguration({
        // Devotional app for all ages: keep ads family-friendly.
        maxAdContentRating: MaxAdContentRating.PG,
      });
      await mobileAds().initialize();
      return true;
    } catch {
      return false;
    }
  })();
  return startPromise;
}

/** True once the SDK is initialised and consent allows ad requests. */
export function useAdsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    startAds().then((ok) => {
      if (alive) setReady(ok);
    });
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}

/** Whether the user must be offered a way to change ad consent (GDPR/UK regions). */
export function usePrivacyOptionsRequired() {
  const ready = useAdsReady();
  const [required, setRequired] = useState(false);
  useEffect(() => {
    if (!ADS_ENABLED) return;
    let alive = true;
    AdsConsent.getConsentInfo()
      .then((info) => {
        if (alive) {
          setRequired(info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [ready]);
  return required;
}

/** Re-opens Google's consent form so the user can change their choice. */
export function showPrivacyOptions() {
  AdsConsent.showPrivacyOptionsForm().catch(() => {});
}
