/** Chart color tokens — reference CSS custom properties for consistency. */
export const CHART_COLORS = {
  issued: 'var(--ibi-color-primary)',
  paid: 'var(--ibi-color-apricot)',
  overdue: 'var(--ibi-color-overdue)',
  pending: 'var(--ibi-color-pending)',
  accent: 'var(--ibi-color-primary-light)',
  muted: 'var(--ibi-color-ink-muted)',
  line: 'var(--ibi-color-line)',
} as const;

export const CHART_HEIGHT = 226 as const;
