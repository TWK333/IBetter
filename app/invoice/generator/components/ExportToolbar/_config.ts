import { BUTTON_IDS } from '@/lib/analytics';

import type { ExportOption } from './type';

export const EXPORT_OPTIONS: readonly ExportOption[] = [
  {
    format: 'pdf',
    label: 'Download PDF',
    buttonId: BUTTON_IDS.EXPORT_PDF,
  },
  {
    format: 'word',
    label: 'Download Word',
    buttonId: BUTTON_IDS.EXPORT_WORD,
  },
  {
    format: 'excel',
    label: 'Download Excel',
    buttonId: BUTTON_IDS.EXPORT_EXCEL,
  },
] as const;
