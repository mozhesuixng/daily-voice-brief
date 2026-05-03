export const colors = {
  background: '#F7F3EA',
  surface: '#FFFFFF',
  surfaceWarm: '#FFF7E8',
  primary: '#123A5A',
  primarySoft: '#D7ECF3',
  accent: '#F6A33A',
  accentSoft: '#FFE4B8',
  accentLight: '#FFF3DD',
  text: '#1A2B3C',
  textSecondary: '#5A6B7C',
  textMuted: '#8A959F',
  border: '#E5DDD2',
  borderWarm: '#F0E6D4',
  success: '#2F855A',
  warning: '#B7791F',
  danger: '#C2410C',
  playingGreen: '#3C7D5A',
  gradientStart: '#F9D68A',
  gradientEnd: '#F7F3EA',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: '#3A3025',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  player: {
    shadowColor: '#123A5A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
} as const;

export const typography = {
  hero: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: colors.primary,
  },
  title: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.textSecondary,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '600' as const,
    letterSpacing: 1,
    color: colors.accent,
    textTransform: 'uppercase' as const,
  },
} as const;
