import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CalendarTabs } from '@/components/CalendarTabs';
import { CalendarViewer } from '@/components/CalendarViewer';
import { Chevron } from '@/components/Chevron';
import {
  CALENDAR_YEAR,
  getMonthIndex,
  MONTHS,
  type CalendarMonth,
  type CalendarSide,
} from '@/constants/months';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { recordMonthView } from '@/lib/store';
import { BannerAdSlot } from '@/components/ads/BannerAdSlot';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function MonthScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const index = getMonthIndex(id);
  const month = MONTHS[index];

  if (!month) {
    return (
      <SafeAreaView style={styles.safe}>
        <TopBar title="Not found" onBack={goBack} />
        <View style={styles.center}>
          <Text style={styles.notFound}>This month could not be found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Keyed by month so the viewer resets to the front side on month change.
  return <MonthContent key={month.id} month={month} index={index} />;
}

function MonthContent({ month, index }: { month: CalendarMonth; index: number }) {
  const [side, setSide] = useState<CalendarSide>('front');
  const [zoomed, setZoomed] = useState(false);

  // Counts towards the (best-effort) in-app review prompt shown back on Home.
  useEffect(() => {
    recordMonthView();
  }, []);
  const prev = MONTHS[index - 1];
  const next = MONTHS[index + 1];

  // Swap the param in place rather than pushing, so Back always returns home.
  const goTo = (m: CalendarMonth) => router.setParams({ id: m.id });

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <TopBar
        title={`${month.name} ${CALENDAR_YEAR}`}
        subtitle={`${month.hindiName} · Month ${month.number} of ${MONTHS.length}`}
        onBack={goBack}
      />

      <View style={styles.tabs}>
        <CalendarTabs value={side} onChange={setSide} />
      </View>

      <View style={styles.viewer}>
        <CalendarViewer
          month={month}
          side={side}
          onSideChange={setSide}
          onZoomedChange={setZoomed}
        />
      </View>

      <Text style={styles.hint} maxFontSizeMultiplier={1.4} accessibilityLiveRegion="polite">
        {zoomed
          ? 'Drag to move around · Tap Fit to see the whole page'
          : 'Pinch, double-tap or use + to zoom · Swipe to flip the page'}
      </Text>

      <View style={styles.footer}>
        <NavButton label={prev?.name} direction="left" onPress={prev ? () => goTo(prev) : undefined} />
        <NavButton label={next?.name} direction="right" onPress={next ? () => goTo(next) : undefined} />
      </View>

      <BannerAdSlot />
    </SafeAreaView>
  );
}

function TopBar({ title, subtitle, onBack }: { title: string; subtitle?: string; onBack: () => void }) {
  return (
    <View style={styles.topBar}>
      <Pressable
        onPress={onBack}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Back to all months"
        hitSlop={8}
      >
        <Chevron direction="left" color={colors.heading} />
      </Pressable>
      <View style={styles.titleWrap}>
        <Text style={styles.title} numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} maxFontSizeMultiplier={1.4}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {/* Spacer to keep the title centred. */}
      <View style={styles.backButtonSpacer} />
    </View>
  );
}

function NavButton({
  label,
  direction,
  onPress,
}: {
  label?: string;
  direction: 'left' | 'right';
  onPress?: () => void;
}) {
  const disabled = !onPress;
  const color = disabled ? colors.border : colors.heading;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.navButton,
        direction === 'right' && styles.navButtonRight,
        disabled && styles.navDisabled,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label ? `${direction === 'left' ? 'Previous' : 'Next'} month, ${label}` : undefined}
      accessibilityState={{ disabled }}
    >
      {direction === 'left' && <Chevron direction="left" color={color} size={8} />}
      <Text style={[styles.navLabel, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.4}>
        {label ?? (direction === 'left' ? 'Previous' : 'Next')}
      </Text>
      {direction === 'right' && <Chevron direction="right" color={color} size={8} />}
    </Pressable>
  );
}

const BUTTON = 44;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFound: {
    color: colors.textMuted,
    fontSize: 15,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backButtonSpacer: {
    width: BUTTON,
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 21,
    fontWeight: '700',
    color: colors.heading,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 1,
  },
  tabs: {
    paddingBottom: spacing.md,
  },
  viewer: {
    flex: 1,
    marginHorizontal: spacing.sm,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hint: {
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
    fontSize: 13,
    color: colors.textMuted,
    paddingTop: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navButtonRight: {
    justifyContent: 'flex-end',
  },
  navDisabled: {
    backgroundColor: 'transparent',
  },
  navLabel: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
