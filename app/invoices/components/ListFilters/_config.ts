import { BUTTON_IDS } from '@/lib/analytics';

import type { FilterChip } from './type';

export const STATUS_CHIPS: readonly FilterChip[] = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'sent', label: 'Sent' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const LIST_FILTER_BUTTON_ID = BUTTON_IDS.LIST_FILTER_STATUS;
