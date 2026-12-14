import type { Invoice, InvoiceStatus } from '@/types/invoice';

export interface InvoiceListItem {
  id: string;
  invoiceNo: string;
  status: InvoiceStatus;
  clientName: string;
  issueDate: string;
  dueDate: string;
  grandTotal: string;
}

export interface InvoiceListTableProps {
  items: readonly InvoiceListItem[];
  className?: string;
  /** When provided, checkboxes appear for multi-select. */
  selectable?: boolean;
  selectedIds?: ReadonlySet<string>;
  onToggle?: (id: string) => void;
  onToggleAll?: () => void;
}

export type InvoiceLike = Pick<
  Invoice,
  'id' | 'invoiceNo' | 'status' | 'client' | 'issueDate' | 'dueDate' | 'totals'
>;
