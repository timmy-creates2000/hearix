export const colors = {
  navy: '#0F172A',
  navyDeep: '#0A1120',
  surface: '#16213A',
  card: '#1B2740',
  cardHi: '#22304D',
  line: '#26344F',
  teal: '#2DD4BF',
  tealDeep: '#0F9E90',
  white: '#FFFFFF',
  ink: '#E7EDF6',
  slate: '#94A3B8',
  slateDim: '#64748B',
  danger: '#F87171',
  gold: '#FBBF24',
  overlay: 'rgba(7,12,22,0.78)',
};

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const fonts = {
  regular: 'Sora_400Regular',
  semibold: 'Sora_600SemiBold',
  bold: 'Sora_700Bold',
};

export const categoryColors: Record<string, [string, string]> = {
  study: ['#4F46E5', '#312E81'],
  gym: ['#F97316', '#9A3412'],
  confidence: ['#EC4899', '#831843'],
  business: ['#0EA5E9', '#0C4A6E'],
  calm: ['#2DD4BF', '#0F766E'],
  summaries: ['#A78BFA', '#4C1D95'],
  default: ['#334155', '#1E293B'],
};

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'title'
  | 'body'
  | 'label'
  | 'caption'
  | 'overline';

export const textStyles: Record<TextVariant, { fontSize: number; lineHeight: number; fontFamily: string; letterSpacing?: number }> = {
  display: { fontSize: 32, lineHeight: 38, fontFamily: fonts.bold, letterSpacing: -0.6 },
  h1: { fontSize: 26, lineHeight: 32, fontFamily: fonts.bold, letterSpacing: -0.4 },
  h2: { fontSize: 19, lineHeight: 25, fontFamily: fonts.semibold, letterSpacing: -0.2 },
  title: { fontSize: 16, lineHeight: 22, fontFamily: fonts.semibold },
  body: { fontSize: 15, lineHeight: 23, fontFamily: fonts.regular },
  label: { fontSize: 13, lineHeight: 18, fontFamily: fonts.semibold },
  caption: { fontSize: 12, lineHeight: 17, fontFamily: fonts.regular },
  overline: { fontSize: 11, lineHeight: 15, fontFamily: fonts.semibold, letterSpacing: 1.6 },
};
