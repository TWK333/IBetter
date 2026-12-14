import type { InvoiceStatus } from '@/types/invoice';

export interface InvoiceStatusBadgeProps {
  status: InvoiceStatus;
  className?: string;
}
