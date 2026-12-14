import type { InvoiceStatus } from '@/types/invoice';

interface StatusVisual {
  readonly label: string;
  readonly dotClass: string;
  readonly textClass: string;
  readonly bgClass: string;
}

export const INVOICE_STATUS_VISUAL: Readonly<Record<InvoiceStatus, StatusVisual>> = {
  draft: {
    label: 'Draft',
    dotClass: 'bg-ibi-ink-muted',
    textClass: 'text-ibi-ink-gray',
    bgClass: 'bg-ibi-bg-soft',
  },
  sent: {
    label: 'Sent',
    dotClass: 'bg-ibi-func-info',
    textClass: 'text-ibi-primary-deep',
    bgClass: 'bg-ibi-bg-tint',
  },
  paid: {
    label: 'Paid',
    dotClass: 'bg-ibi-func-paid',
    textClass: 'text-ibi-func-paid',
    bgClass: 'bg-[rgba(22,163,74,0.08)]',
  },
  overdue: {
    label: 'Overdue',
    dotClass: 'bg-ibi-func-overdue',
    textClass: 'text-ibi-func-overdue',
    bgClass: 'bg-[rgba(220,38,38,0.08)]',
  },
  cancelled: {
    label: 'Cancelled',
    dotClass: 'bg-ibi-ink-muted',
    textClass: 'text-ibi-ink-muted',
    bgClass: 'bg-ibi-bg-soft',
  },
};
