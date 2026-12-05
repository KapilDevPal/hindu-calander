import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OTHER_APPS, type OtherApp } from '@/constants/apps';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { openPlayStore } from '@/lib/store';

/** "More from us": links to our other apps on Google Play. */
export function MoreApps() {
  return (
    <View style={styles.card}>
      <Text style={styles.title} maxFontSizeMultiplier={1.4}>
        More apps from us
      </Text>
      {OTHER_APPS.map((app, i) => (
        <AppRow key={app.packageId} app={app} last={i === OTHER_APPS.length - 1} />
      ))}
    </View>
  );
}

function AppRow({ app, last }: { app: OtherApp; last: boolean }) {
  return (
    <Pressable
      onPress={() => openPlayStore(app.packageId)}
      style={({ pressed }) => [styles.row, !last && styles.rowBorder, pressed && styles.pressed]}
      accessibilityRole="link"
      accessibilityLabel={`${app.name}. ${app.tagline}. Opens Google Play`}
    >
      <Image source={app.icon} style={styles.icon} accessibilityIgnoresInvertColors />
      <View style={styles.rowText}>
        <Text style={styles.name} numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {app.name}
        </Text>
        <Text style={styles.tagline} numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {app.tagline}
        </Text>
      </View>
      <View style={styles.get}>
        <Text style={styles.getText} maxFontSizeMultiplier={1.2}>
          Get
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '700',
    color: colors.heading,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 64,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  rowText: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  tagline: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  get: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  getText: {
    color: colors.accent,
    fontWeight: '800',
    fontSize: 14,
  },
  pressed: {
    opacity: 0.6,
  },
});
