import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, shadow } from '@/constants/theme';

type Props = {
  scale: number;
  minScale: number;
  maxScale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

/**
 * On-screen zoom buttons, for anyone who finds pinching awkward
 * (one-handed use, older users, accessibility).
 */
export function ZoomControls({ scale, minScale, maxScale, onZoomIn, onZoomOut, onReset }: Props) {
  const zoomed = scale > minScale + 0.01;
  const canZoomIn = scale < maxScale - 0.01;

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      {zoomed && (
        <View style={styles.badge} accessibilityLiveRegion="polite">
          <Text style={styles.badgeText} maxFontSizeMultiplier={1.3}>
            {scale.toFixed(1)}×
          </Text>
        </View>
      )}

      <View style={styles.stack}>
        <ControlButton label="+" a11y="Zoom in" disabled={!canZoomIn} onPress={onZoomIn} />
        <View style={styles.divider} />
        <ControlButton label="−" a11y="Zoom out" disabled={!zoomed} onPress={onZoomOut} />
      </View>

      {zoomed && (
        <Pressable
          onPress={onReset}
          style={({ pressed }) => [styles.fit, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Fit whole page"
          hitSlop={6}
        >
          <Text style={styles.fitText} maxFontSizeMultiplier={1.3}>
            Fit
          </Text>
        </Pressable>
      )}
    </View>
  );
}

function ControlButton({
  label,
  a11y,
  disabled,
  onPress,
}: {
  label: string;
  a11y: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled }}
    >
      <Text
        style={[styles.buttonText, disabled && styles.buttonTextDisabled]}
        maxFontSizeMultiplier={1.2}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const SIZE = 48;

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    backgroundColor: colors.heading,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: fonts.body,
  },
  stack: {
    backgroundColor: 'rgba(255, 255, 255, 0.97)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow,
  },
  button: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
  buttonText: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '500',
    color: colors.heading,
  },
  buttonTextDisabled: {
    color: colors.border,
  },
  fit: {
    minWidth: SIZE,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  fitText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  pressed: {
    opacity: 0.6,
  },
});
