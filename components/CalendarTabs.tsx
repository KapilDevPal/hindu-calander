import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CalendarSide } from '@/constants/months';
import { colors, fonts, radius, spacing } from '@/constants/theme';

const TABS: { key: CalendarSide; label: string }[] = [
  { key: 'front', label: 'Front' },
  { key: 'back', label: 'Back' },
];

type Props = {
  value: CalendarSide;
  onChange: (side: CalendarSide) => void;
};

export function CalendarTabs({ value, onChange }: Props) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {TABS.map((tab) => {
        const selected = tab.key === value;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            style={[styles.tab, selected && styles.tabSelected]}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            hitSlop={4}
          >
            <Text style={[styles.label, selected && styles.labelSelected]} maxFontSizeMultiplier={1.4}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignSelf: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    padding: 3,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  tab: {
    minWidth: 120,
    minHeight: 42,
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  tabSelected: {
    backgroundColor: colors.accent,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
  labelSelected: {
    color: colors.white,
  },
});
