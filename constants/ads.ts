import { Platform } from 'react-native';

/**
 * AdMob configuration ("Thakur Prasad Calendar 2027" in the AdMob console).
 * The app ID itself lives in app.json (react-native-google-mobile-ads plugin).
 */
export const ADMOB_UNITS = {
  banner: 'ca-app-pub-8048322787870165/3022417298',
  native: 'ca-app-pub-8048322787870165/7787658815',
} as const;

/**
 * Ads run on Android only: the AdMob app above is an Android app.
 * For iOS, create an iOS app in AdMob, put its app ID in app.json (iosAppId)
 * and its unit IDs here, then enable 'ios'.
 */
export const ADS_ENABLED = Platform.OS === 'android';
