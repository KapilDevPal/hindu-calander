import * as StoreReview from 'expo-store-review';
import { Linking, Platform } from 'react-native';

import { APP_PACKAGE_ID, playStoreMarketUrl, playStoreWebUrl } from '@/constants/apps';

/**
 * Opens a Play Store listing: the Play Store app on Android (market://),
 * falling back to the web page if it isn't installed.
 */
export async function openPlayStore(packageId: string) {
  if (Platform.OS === 'android') {
    try {
      await Linking.openURL(playStoreMarketUrl(packageId));
      return;
    } catch {
      // Play Store app missing — fall through to the browser.
    }
  }
  await Linking.openURL(playStoreWebUrl(packageId)).catch(() => {});
}

/** "Rate this app" button: always goes to the store page (the in-app sheet may be throttled). */
export async function openRatingPage() {
  const url = StoreReview.storeUrl();
  if (url) {
    await Linking.openURL(url).catch(() => openPlayStore(APP_PACKAGE_ID));
  } else {
    await openPlayStore(APP_PACKAGE_ID);
  }
}

// --- In-app review (Google Play In-App Review API / iOS SKStoreReviewController)

/** Ask only after real engagement, never on first open. */
const MONTH_VIEWS_BEFORE_PROMPT = 3;
let monthViewsThisSession = 0;
let promptedThisSession = false;

/** Call when the user opens a month. */
export function recordMonthView() {
  monthViewsThisSession += 1;
}

/**
 * Call at a natural pause (back on the home screen). After a few month views in
 * one session we ask the OS for the native review sheet. Google Play / Apple
 * enforce their own quotas, so it may not appear; that's expected.
 */
export async function maybeAskForReview() {
  if (promptedThisSession || monthViewsThisSession < MONTH_VIEWS_BEFORE_PROMPT) return;
  promptedThisSession = true;
  try {
    if (Platform.OS !== 'web' && (await StoreReview.hasAction())) {
      await StoreReview.requestReview();
    }
  } catch {
    // Review flow is best-effort; never surface errors to the user.
  }
}
