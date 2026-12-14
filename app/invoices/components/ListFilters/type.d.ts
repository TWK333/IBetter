import type { InvoiceStatus } from '@/types/invoice';

export type FilterStatus = InvoiceStatus | 'all';

export interface FilterChip {
  readonly value: FilterStatus;
  readonly label: string;
}

export interface ListFiltersProps {
  chips: readonly FilterChip[];
  current: FilterStatus;
  initialSearch: string;
  className?: string;
}
