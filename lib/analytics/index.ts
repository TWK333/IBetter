'use client';

import { useCallback, useEffect } from 'react';

import { logger } from '@/lib/logger';

import { PAGE_META, type ButtonId, type PageId } from './pageIds';

export { PAGE_IDS, BUTTON_IDS, buildButtonId } from './pageIds';
export type { PageId, ButtonId } from './pageIds';

/**
 * Whether the analytics pipeline is enabled. Flip via
 * `NEXT_PUBLIC_ANALYTICS_ENABLED=true` in `.env.local`.
 */
const isAnalyticsEnabled = (): boolean => {
  if (typeof window === 'undefined') return false;
  return process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true';
};

interface TrackPayload {
  readonly pageId: PageId;
  readonly buttonId?: ButtonId | string;
  readonly extras?: Record<string, unknown>;
}

interface AnalyticsApi {
  trackPage: (extras?: Record<string, unknown>) => void;
  trackClick: (buttonId: ButtonId | string, extras?: Record<string, unknown>) => void;
}

const dispatch = (event: 'page_view' | 'button_click', payload: TrackPayload): void => {
  if (!isAnalyticsEnabled()) {
    logger.debug(`analytics.${event} (suppressed)`, payload);
    return;
  }

  // Hook-in point for a real analytics provider (Segment / GA / custom beacon).
  // Keep it decoupled: a single `window` event that an injected SDK can listen
  // to avoids hard-coding any vendor here.
  window.dispatchEvent(new CustomEvent('ibi:analytics', { detail: { type: event, ...payload } }));
  logger.info(`analytics.${event}`, payload);
};

/**
 * Primary analytics hook — call once per page, ideally in the page component.
 * `trackClick` is stable and safe to pass to deeply nested handlers.
 */
export const useAnalytics = (pageId: PageId): AnalyticsApi => {
  useEffect(() => {
    dispatch('page_view', { pageId, extras: PAGE_META[pageId] });
  }, [pageId]);

  const trackPage = useCallback(
    (extras?: Record<string, unknown>): void => {
      dispatch('page_view', { pageId, extras: { ...PAGE_META[pageId], ...extras } });
    },
    [pageId],
  );

  const trackClick = useCallback(
    (buttonId: ButtonId | string, extras?: Record<string, unknown>): void => {
      dispatch('button_click', { pageId, buttonId, extras });
    },
    [pageId],
  );

  return { trackPage, trackClick };
};
