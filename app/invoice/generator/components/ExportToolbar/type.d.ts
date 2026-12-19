import type { ExportFormat } from '@/types/api';

export interface ExportToolbarProps {
  invoiceId?: string;
  userId: string;
  className?: string;
}

export interface ExportOption {
  readonly format: ExportFormat;
  readonly label: string;
  readonly buttonId: string;
}
