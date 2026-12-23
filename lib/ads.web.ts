/** Web build: the Google Mobile Ads SDK is native-only, so ads are off. */
export const AD_UNIT_IDS = { banner: '', native: '' };

export function startAds(): Promise<boolean> {
  return Promise.resolve(false);
}

export function useAdsReady() {
  return false;
}

export function usePrivacyOptionsRequired() {
  return false;
}

export function showPrivacyOptions() {}
