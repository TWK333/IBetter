/**
 * Shared design tokens for Word (.docx) and Excel (.xlsx) exporters.
 *
 * React-PDF can embed custom fonts; Office formats cannot reliably do the same.
 * We pick safe system-font fallbacks that are universally available:
 *   - Georgia (serif heading)  →  replaces Playfair Display
 *   - Calibri (sans-serif body) →  replaces PT Sans
 *
 * Keep colours in sync with `pdf/theme.ts` and `app/globals.css`.
 */

export const OFFICE_FONTS = {
  heading: 'Georgia',
  body: 'Calibri',
} as const;

export const OFFICE_COLORS = {
  primaryDeep: '1E3A8A',
  primary: '2563EB',
  primaryLight: '60A5FA',

  inkBlack: '0A0A0A',
  inkGray: '1F2937',
  inkMuted: '6B7280',

  line: 'E5E7EB',
  lineStrong: 'CBD5E1',

  bgWhite: 'FFFFFF',
  bgSoft: 'F8FAFC',
  bgTint: 'EEF2FF',
} as const;

export const OFFICE_SPACING = {
  xs: 40, // twips (≈ 0.03")
  sm: 80,
  md: 160,
  lg: 240,
  xl: 400,
} as const;
