/**
 * Design tokens for the PDF renderer.
 *
 * React-PDF does not resolve CSS variables, so the Royal Editorial palette is
 * duplicated here. Keep this file in sync with `app/globals.css` whenever the
 * brand colours evolve.
 */

export const PDF_COLORS = {
  primaryDeep: '#1E3A8A',
  primary: '#2563EB',
  primaryLight: '#60A5FA',

  inkBlack: '#0A0A0A',
  inkGray: '#1F2937',
  inkMuted: '#6B7280',

  line: '#E5E7EB',
  lineStrong: '#CBD5E1',

  bgWhite: '#FFFFFF',
  bgSoft: '#F8FAFC',
  bgTint: '#EEF2FF',

  paid: '#16A34A',
  overdue: '#DC2626',
  pending: '#F59E0B',
} as const;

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
