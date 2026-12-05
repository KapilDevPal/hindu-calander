import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CalendarMonth } from '@/constants/months';
import { colors, fonts, radius, shadow, spacing } from '@/constants/theme';

type Props = {
  month: CalendarMonth;
  isCurrent?: boolean;
  onPress: (month: CalendarMonth) => void;
};

/** Grows to fill its grid column (flex: 1), so no width maths is needed. */
function MonthCardBase({ month, isCurrent, onPress }: Props) {
  return (
    <Pressable
      onPress={() => onPress(month)}
      style={({ pressed }) => [
        styles.card,
        isCurrent && styles.cardCurrent,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${month.name}${isCurrent ? ', this month' : ''}`}
      accessibilityHint="Opens the front and back calendar pages"
    >
      <View style={styles.thumbWrap}>
        <Image
          source={month.thumbnail}
          style={styles.thumb}
          // Cropping (never stretching) keeps the printed header visible.
          contentFit="cover"
          contentPosition="top"
          recyclingKey={month.id}
          transition={120}
        />
        {isCurrent && (
          <View style={styles.badge}>
            <Text style={styles.badgeText} maxFontSizeMultiplier={1.2}>
              THIS MONTH
            </Text>
          </View>
        )}
      </View>
      <View style={styles.labels}>
        <Text style={styles.name} numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {month.name}
        </Text>
        <Text style={styles.hindi} numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {month.hindiName}
        </Text>
      </View>
    </Pressable>
  );
}

export const MonthCard = memo(MonthCardBase);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 6,
    ...shadow,
  },
  cardCurrent: {
    borderColor: colors.accent,
    borderWidth: 2,
    backgroundColor: colors.accentSoft,
  },
  badge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.accent,
    paddingVertical: 3,
    alignItems: 'center',
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  thumbWrap: {
    aspectRatio: 0.66,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
  thumb: {
    flex: 1,
  },
  labels: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: 2,
  },
  name: {
    fontFamily: fonts.heading,
    fontSize: 15,
    fontWeight: '700',
    color: colors.heading,
  },
  hindi: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
});
