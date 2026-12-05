import { Platform } from 'react-native';

/**
 * Clean, official-app look: light grey canvas, white cards, crisp near-black
 * text, one saffron accent. Brand maroon/gold are reserved for the logo.
 */
export const colors = {
  background: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF0F3',
  border: '#E1E4E8',
  divider: '#EDEFF2',

  heading: '#111418',
  text: '#1F2328',
  textMuted: '#5F6670',
  textSubtle: '#8A919B',

  accent: '#F26A1B',
  accentPressed: '#D9580D',
  accentSoft: '#FFF1E7',

  // Logo / icon only
  brandMaroon: '#5C1A1B',
  brandGold: '#C9962E',

  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

/** One system sans family everywhere; hierarchy comes from size and weight. */
export const fonts = {
  heading: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'system-ui, sans-serif' }),
  body: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, sans-serif' }),
} as const;

export const shadow = Platform.select({
  ios: {
    shadowColor: '#0B1220',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  android: { elevation: 1 },
  default: { boxShadow: '0 1px 3px rgba(11, 18, 32, 0.08)' },
});
