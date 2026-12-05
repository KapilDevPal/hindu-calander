/** This app's Play Store / bundle id (must match app.json). */
export const APP_PACKAGE_ID = 'new.hindu.calendar';

export type OtherApp = {
  packageId: string;
  name: string;
  tagline: string;
  /** App icon from its Play Store listing, bundled so it works offline. */
  icon: number;
};

/** Our other apps, promoted on the home screen. */
export const OTHER_APPS: readonly OtherApp[] = [
  {
    packageId: 'com.mandirpedia',
    name: 'Mandirpedia',
    tagline: 'Online puja & temple app',
    icon: require('@/assets/apps/mandirpedia.png'),
  },
  {
    packageId: 'com.kapildevpal.hanuman_chalisa',
    name: 'Hanuman Chalisa',
    tagline: 'हनुमान चालीसा पाठ',
    icon: require('@/assets/apps/hanuman-chalisa.png'),
  },
];

export function playStoreWebUrl(packageId: string) {
  return `https://play.google.com/store/apps/details?id=${packageId}`;
}

export function playStoreMarketUrl(packageId: string) {
  return `market://details?id=${packageId}`;
}
