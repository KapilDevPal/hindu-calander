import * as StoreReview from 'expo-store-review';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/AppLogo';
import { Chevron } from '@/components/Chevron';
import { MonthCard } from '@/components/MonthCard';
import { MoreApps } from '@/components/MoreApps';
import { BannerAdSlot } from '@/components/ads/BannerAdSlot';
import { NativeAdCard } from '@/components/ads/NativeAdCard';
import { CALENDAR_YEAR, MONTHS, type CalendarMonth } from '@/constants/months';
import { colors, fonts, radius, shadow, spacing } from '@/constants/theme';
import { showPrivacyOptions, usePrivacyOptionsRequired } from '@/lib/ads';
import { maybeAskForReview, openRatingPage } from '@/lib/store';

const COLUMNS = 3;
const H_PADDING = spacing.lg;
const GAP = spacing.md;
const MAX_CONTENT_WIDTH = 720; // keeps the grid tidy on tablets / web

// Play Store links only make sense where Google Play exists.
const SHOW_PLAY_LINKS = Platform.OS === 'android' || Platform.OS === 'web';
const CAN_RATE = SHOW_PLAY_LINKS || StoreReview.storeUrl() != null;

function openMonth(month: CalendarMonth) {
  router.push({ pathname: '/month/[id]', params: { id: month.id } });
}

/**
 * The month to feature at the top: the current month during the calendar
 * year, January before it starts, December after it ends.
 */
function getFeatured(now: Date) {
  const year = now.getFullYear();
  if (year === CALENDAR_YEAR) {
    return { month: MONTHS[now.getMonth()]!, label: 'This month', isCurrent: true };
  }
  if (year < CALENDAR_YEAR) {
    return { month: MONTHS[0]!, label: 'Calendar starts', isCurrent: false };
  }
  return { month: MONTHS[MONTHS.length - 1]!, label: 'Last month', isCurrent: false };
}

type Featured = ReturnType<typeof getFeatured>;

function TopBar() {
  return (
    <View style={styles.topBar}>
      <AppLogo size={34} />
      <View style={styles.brandText}>
        <Text style={styles.appName} maxFontSizeMultiplier={1.3} numberOfLines={1}>
          Hindu Calendar
        </Text>
        <Text style={styles.appNameHindi} maxFontSizeMultiplier={1.3} numberOfLines={1}>
          हिन्दू पंचांग
        </Text>
      </View>
      <View style={styles.yearChip} accessibilityLabel={`Year ${CALENDAR_YEAR}`}>
        <Text style={styles.yearChipText} maxFontSizeMultiplier={1.3}>
          {CALENDAR_YEAR}
        </Text>
      </View>
    </View>
  );
}

function FeaturedCard({ featured }: { featured: Featured }) {
  const { month, label } = featured;
  return (
    <Pressable
      onPress={() => openMonth(month)}
      style={({ pressed }) => [styles.featured, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${month.name} ${CALENDAR_YEAR}. Opens the calendar page`}
    >
      <Image source={month.thumbnail} style={styles.featuredThumb} contentFit="cover" contentPosition="top" />
      <View style={styles.featuredText}>
        <Text style={styles.featuredLabel} maxFontSizeMultiplier={1.3}>
          {label.toUpperCase()}
        </Text>
        <Text style={styles.featuredTitle} maxFontSizeMultiplier={1.3} numberOfLines={1}>
          {month.name} {CALENDAR_YEAR}
        </Text>
        <Text style={styles.featuredSub} maxFontSizeMultiplier={1.3} numberOfLines={1}>
          {month.hindiName} · Front & back pages
        </Text>
      </View>
      <View style={styles.featuredArrow}>
        <Chevron direction="right" color={colors.white} size={8} />
      </View>
    </Pressable>
  );
}

function ListHeader({ featured }: { featured: Featured }) {
  return (
    <View>
      <FeaturedCard featured={featured} />
      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.3}>
          All months
        </Text>
        <Text style={styles.sectionMeta} maxFontSizeMultiplier={1.3}>
          {MONTHS.length} months · offline
        </Text>
      </View>
    </View>
  );
}

function ListFooter() {
  const privacyOptionsRequired = usePrivacyOptionsRequired();
  return (
    <View style={styles.footer}>
      <NativeAdCard />
      {SHOW_PLAY_LINKS && <MoreApps />}
      {CAN_RATE && (
        <Pressable
          onPress={openRatingPage}
          style={({ pressed }) => [styles.rate, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Rate this app"
        >
          <Text style={styles.rateStars} allowFontScaling={false}>
            ★★★★★
          </Text>
          <Text style={styles.rateText} maxFontSizeMultiplier={1.3}>
            Enjoying the app? Rate us
          </Text>
        </Pressable>
      )}
      {privacyOptionsRequired && (
        <Pressable onPress={showPrivacyOptions} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.privacyLink} maxFontSizeMultiplier={1.3}>
            Ad privacy settings
          </Text>
        </Pressable>
      )}
    </View>
  );
}

export default function HomeScreen() {
  const featured = getFeatured(new Date());
  const currentMonthId = featured.isCurrent ? featured.month.id : undefined;

  // Back on the home screen after browsing is a natural moment to ask for a review.
  useFocusEffect(
    useCallback(() => {
      void maybeAskForReview();
    }, []),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <TopBar />
      <FlatList
        data={MONTHS}
        keyExtractor={(m) => m.id}
        numColumns={COLUMNS}
        ListHeaderComponent={<ListHeader featured={featured} />}
        renderItem={({ item }) => (
          <MonthCard month={item} isCurrent={item.id === currentMonthId} onPress={openMonth} />
        )}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        style={styles.flatList}
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        ListFooterComponent={<ListFooter />}
      />
      <SafeAreaView edges={['bottom']} style={styles.bannerArea}>
        <BannerAdSlot />
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.surface, // white status-bar area behind the top bar
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: H_PADDING,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  brandText: {
    flex: 1,
  },
  appName: {
    fontFamily: fonts.heading,
    fontSize: 20,
    fontWeight: '700',
    color: colors.heading,
  },
  appNameHindi: {
    fontSize: 12,
    color: colors.textMuted,
  },
  yearChip: {
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  yearChipText: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 0.5,
  },
  bannerArea: {
    backgroundColor: colors.surface,
  },
  flatList: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: H_PADDING,
    paddingTop: spacing.lg,
    gap: GAP,
  },
  row: {
    gap: GAP,
  },
  featured: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    paddingRight: spacing.md,
    ...shadow,
  },
  featuredThumb: {
    width: 52,
    height: 72,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  featuredText: {
    flex: 1,
  },
  featuredLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: colors.accent,
  },
  featuredTitle: {
    fontFamily: fonts.heading,
    fontSize: 18,
    fontWeight: '700',
    color: colors.heading,
    marginTop: 1,
  },
  featuredSub: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 1,
  },
  featuredArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: 18,
    fontWeight: '700',
    color: colors.heading,
  },
  sectionMeta: {
    fontSize: 12,
    color: colors.textMuted,
  },
  footer: {
    gap: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  rate: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  rateStars: {
    color: colors.accent,
    fontSize: 18,
    letterSpacing: 2,
  },
  rateText: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '600',
    color: colors.heading,
  },
  privacyLink: {
    textAlign: 'center',
    fontSize: 13,
    color: colors.textMuted,
    textDecorationLine: 'underline',
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
  },
});
