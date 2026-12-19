import { palette } from '@/lib/palette';
export const OFFICE_FONTS = { heading: 'Georgia', body: 'Calibri' } as const;
export const OFFICE_COLORS = Object.fromEntries(
  Object.entries(palette).map(([key, hex]) => [key, hex.slice(1).toUpperCase()]),
) as Record<keyof typeof palette, string>;
export const OFFICE_SPACING = {
  xs: 40, // twips (≈ 0.03")
  sm: 80,
  md: 160,
  lg: 240,
  xl: 400,
} as const;
