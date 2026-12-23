import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';

import { colors } from '@/constants/theme';
import { AD_UNIT_IDS, useAdsReady } from '@/lib/ads';

/**
 * Anchored adaptive banner. Sits on its own strip, separated from buttons
 * by a divider and padding (AdMob policy: no ads crowding interactive controls).
 * Collapses to nothing if ads are off, not consented, or no ad is returned.
 */
export function BannerAdSlot() {
  const ready = useAdsReady();
  const [failed, setFailed] = useState(false);

  if (!ready || failed) return null;

  return (
    <View style={styles.strip}>
      <BannerAd
        unitId={AD_UNIT_IDS.banner}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    alignItems: 'center',
    paddingTop: 6,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
