import { Image, StyleSheet, Text, View } from 'react-native';
import {
  NativeAdView,
  NativeAsset,
  NativeAssetType,
  NativeMediaView,
  useNativeAd,
} from 'react-native-google-mobile-ads';

import { colors, radius, spacing } from '@/constants/theme';
import { AD_UNIT_IDS, useAdsReady } from '@/lib/ads';

/**
 * Native ad styled like the app's cards, clearly labelled "Ad".
 * The SDK adds the AdChoices icon itself. Renders nothing until an ad loads.
 */
export function NativeAdCard() {
  const ready = useAdsReady();
  const { status, nativeAd } = useNativeAd({ adUnitId: ready ? AD_UNIT_IDS.native : null });

  if (status !== 'loaded' || !nativeAd) return null;

  return (
    <NativeAdView nativeAd={nativeAd} style={styles.card}>
      <View style={styles.header}>
        {nativeAd.icon?.url ? (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image source={{ uri: nativeAd.icon.url }} style={styles.icon} />
          </NativeAsset>
        ) : null}
        <View style={styles.headerText}>
          <View style={styles.titleRow}>
            <Text style={styles.adBadge} maxFontSizeMultiplier={1.2}>
              Ad
            </Text>
            <NativeAsset assetType={NativeAssetType.HEADLINE}>
              <Text style={styles.headline} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                {nativeAd.headline}
              </Text>
            </NativeAsset>
          </View>
          {nativeAd.advertiser ? (
            <NativeAsset assetType={NativeAssetType.ADVERTISER}>
              <Text style={styles.advertiser} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                {nativeAd.advertiser}
              </Text>
            </NativeAsset>
          ) : null}
        </View>
      </View>

      {nativeAd.body ? (
        <NativeAsset assetType={NativeAssetType.BODY}>
          <Text style={styles.body} numberOfLines={2} maxFontSizeMultiplier={1.3}>
            {nativeAd.body}
          </Text>
        </NativeAsset>
      ) : null}

      {nativeAd.mediaContent ? <NativeMediaView style={styles.media} resizeMode="cover" /> : null}

      {nativeAd.callToAction ? (
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <Text style={styles.cta} maxFontSizeMultiplier={1.3}>
            {nativeAd.callToAction}
          </Text>
        </NativeAsset>
      ) : null}
    </NativeAdView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
  },
  headerText: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  adBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
    backgroundColor: '#C9962E',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  headline: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.heading,
  },
  advertiser: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  body: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 18,
  },
  media: {
    width: '100%',
    aspectRatio: 16 / 9,
    minHeight: 120,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  cta: {
    alignSelf: 'stretch',
    textAlign: 'center',
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    color: colors.white,
    fontWeight: '800',
    fontSize: 14,
    overflow: 'hidden',
  },
});
