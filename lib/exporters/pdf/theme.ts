export { palette as PDF_COLORS } from '@/lib/palette';

export const PDF_TYPOGRAPHY = {
  eyebrow: 7.5,
  small: 9,
  body: 10.5,
  medium: 11.5,
  lead: 14,
  heading: 20,
  display: 28,
} as const;

export const PDF_SPACING = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 20,
  '2xl': 28,
} as const;

export const PDF_PAGE_PADDING = 40 as const;
