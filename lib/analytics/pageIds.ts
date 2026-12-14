/**
 * Centralised analytics identifiers for IBetter.
 *
 * Scheme (1-3-2): `{system:2}{page:3}{tab:2}` — e.g. `11 001 01` → `1100101`.
 * IBetter system tier is fixed to `11`.
 *
 * `buttonId = pageId + 3-digit sequence`, e.g. `1100301` + `001` = `1100301001`.
 * Always add new IDs here so there is a single source of truth.
 */

import { ANALYTICS_LEVEL_ONE } from '@/lib/constants/app';

export const PAGE_IDS = {
  DASHBOARD: '1100101',
  INVOICE_LIST: '1100201',
  INVOICE_GENERATOR_CONVERSATION: '1100301',
  INVOICE_GENERATOR_FORM: '1100302',
  INVOICE_PREVIEW: '1100401',
  NOT_FOUND: '1109901',
  ERROR: '1109902',
} as const;

export type PageId = (typeof PAGE_IDS)[keyof typeof PAGE_IDS];

/** Page-level metadata — useful when emitting page view events. */
export const PAGE_META: Readonly<Record<PageId, { title: string; path: string }>> = {
  [PAGE_IDS.DASHBOARD]: { title: 'Dashboard', path: '/' },
  [PAGE_IDS.INVOICE_LIST]: { title: 'Invoices', path: '/invoices' },
  [PAGE_IDS.INVOICE_GENERATOR_CONVERSATION]: {
    title: 'Generator · Conversation',
    path: '/invoice/generator',
  },
  [PAGE_IDS.INVOICE_GENERATOR_FORM]: {
    title: 'Generator · Form',
    path: '/invoice/generator',
  },
  [PAGE_IDS.INVOICE_PREVIEW]: { title: 'Invoice Preview', path: '/invoice/preview' },
  [PAGE_IDS.NOT_FOUND]: { title: 'Not Found', path: '*' },
  [PAGE_IDS.ERROR]: { title: 'Error Boundary', path: '*' },
};

/**
 * Compose a buttonId from a pageId + 3-digit sequence.
 * Throws at dev time if either input is malformed — failing loud beats silent
 * telemetry pollution.
 */
export const buildButtonId = (pageId: PageId, sequence: number): string => {
  if (!pageId.startsWith(ANALYTICS_LEVEL_ONE)) {
    throw new Error(
      `[analytics] pageId "${pageId}" does not belong to IBetter (${ANALYTICS_LEVEL_ONE}).`,
    );
  }
  if (!Number.isInteger(sequence) || sequence < 0 || sequence > 999) {
    throw new Error(`[analytics] button sequence must be 0-999, got "${sequence}".`);
  }
  const padded = sequence.toString().padStart(3, '0');
  return `${pageId}${padded}`;
};

/** Frequently used button ids (extend as pages onboard). */
export const BUTTON_IDS = {
  TOP_NAV_DASHBOARD: buildButtonId(PAGE_IDS.DASHBOARD, 1),
  TOP_NAV_INVOICES: buildButtonId(PAGE_IDS.DASHBOARD, 2),
  TOP_NAV_NEW: buildButtonId(PAGE_IDS.DASHBOARD, 3),
  TOP_NAV_CTA: buildButtonId(PAGE_IDS.DASHBOARD, 99),

  DASHBOARD_QUICK_NEW: buildButtonId(PAGE_IDS.DASHBOARD, 101),
  DASHBOARD_QUICK_TEMPLATES: buildButtonId(PAGE_IDS.DASHBOARD, 102),
  DASHBOARD_QUICK_CLIENTS: buildButtonId(PAGE_IDS.DASHBOARD, 103),

  LIST_FILTER_STATUS: buildButtonId(PAGE_IDS.INVOICE_LIST, 10),
  LIST_EXPORT: buildButtonId(PAGE_IDS.INVOICE_LIST, 20),

  GENERATOR_MODE_CONVERSATION: buildButtonId(PAGE_IDS.INVOICE_GENERATOR_CONVERSATION, 1),
  GENERATOR_MODE_FORM: buildButtonId(PAGE_IDS.INVOICE_GENERATOR_FORM, 1),
  GENERATOR_NEXT: buildButtonId(PAGE_IDS.INVOICE_GENERATOR_CONVERSATION, 10),
  GENERATOR_BACK: buildButtonId(PAGE_IDS.INVOICE_GENERATOR_CONVERSATION, 11),
  GENERATOR_SKIP: buildButtonId(PAGE_IDS.INVOICE_GENERATOR_CONVERSATION, 12),

  EXPORT_PDF: buildButtonId(PAGE_IDS.INVOICE_PREVIEW, 1),
  EXPORT_WORD: buildButtonId(PAGE_IDS.INVOICE_PREVIEW, 2),
  EXPORT_EXCEL: buildButtonId(PAGE_IDS.INVOICE_PREVIEW, 3),
} as const;

export type ButtonId = (typeof BUTTON_IDS)[keyof typeof BUTTON_IDS];
