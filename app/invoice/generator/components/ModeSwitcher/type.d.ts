import type { GeneratorMode } from '@/stores/useInvoiceDraftStore';

export interface ModeSwitcherProps {
  className?: string;
}

export interface ModeOption {
  readonly value: GeneratorMode;
  readonly label: string;
  readonly hint: string;
  readonly buttonId: string;
}
