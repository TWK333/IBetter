import type { ExportFormat } from '@/types/api';

export interface ExportToolbarProps {
  className?: string;
}

export interface ExportOption {
  readonly format: ExportFormat;
  readonly label: string;
  readonly hint: string;
  readonly available: boolean;
  readonly buttonId: string;
}
