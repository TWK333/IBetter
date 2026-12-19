import type { ProgressStage } from './type';

export const PROGRESS_STAGES: readonly ProgressStage[] = [
  { id: 'seller', label: 'Seller' },
  { id: 'buyer', label: 'Buyer' },
  { id: 'items', label: 'Items' },
  { id: 'tax', label: 'Totals' },
  { id: 'review', label: 'Review' },
] as const;
