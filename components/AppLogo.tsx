import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

/**
 * In-app version of the app icon: a calendar page with a maroon header,
 * gold binder rings and a saffron ॐ. Proportions match
 * scripts/generate-icons.sh so the logo and launcher icon look the same.
 */
export function AppLogo({ size = 64 }: { size?: number }) {
  const k = size / 500; // icon design is a 500-unit-wide page
  const pageH = 490 * k;
  const headerH = 118 * k;
  const ringW = Math.max(3, 24 * k);
  const ringH = 94 * k;
  const ringTop = -34 * k;

  return (
    <View
      style={{ width: size, height: pageH + Math.abs(ringTop) }}
      accessibilityRole="image"
      accessibilityLabel="Hindu Calendar logo"
    >
      <View
        style={[
          styles.page,
          { top: Math.abs(ringTop), width: size, height: pageH, borderRadius: 56 * k },
        ]}
      >
        <View style={[styles.header, { height: headerH }]}>
          <View style={[styles.goldLine, { height: Math.max(1, 6 * k), marginHorizontal: 24 * k }]} />
        </View>
        <View style={styles.body}>
          <Text
            style={[styles.om, { fontSize: 250 * k, lineHeight: 310 * k }]}
            allowFontScaling={false}
          >
            ॐ
          </Text>
        </View>
      </View>
      {[108, 368].map((x) => (
        <View
          key={x}
          style={[
            styles.ring,
            {
              left: x * k,
              top: 0,
              width: ringW,
              height: ringH,
              borderRadius: ringW / 2,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    position: 'absolute',
    left: 0,
    backgroundColor: '#FFF8EA',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  header: {
    backgroundColor: colors.brandMaroon,
    justifyContent: 'flex-end',
  },
  goldLine: {
    backgroundColor: colors.brandGold,
    marginBottom: 4,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  om: {
    color: colors.accent,
    fontWeight: '700',
    textAlign: 'center',
    includeFontPadding: false,
  },
  ring: {
    position: 'absolute',
    backgroundColor: colors.brandGold,
  },
});
