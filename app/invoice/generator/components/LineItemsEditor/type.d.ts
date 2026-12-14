import type { SstRate } from '@/lib/constants/malaysia';
import type { LineItem } from '@/types/invoice';

export { LineItem };
export type { SstRate };

export interface LineItemsEditorProps {
  className?: string;
  /** When true, number inputs are more compact (used on sidebar previews). */
  compact?: boolean;
}
