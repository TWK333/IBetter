import { BUTTON_IDS } from '@/lib/analytics';

import type { ExportOption } from './type';

export const EXPORT_OPTIONS: readonly ExportOption[] = [
  {
    format: 'pdf',
    label: 'Download PDF',
    hint: 'High-fidelity print-ready export',
    available: true,
    buttonId: BUTTON_IDS.EXPORT_PDF,
  },
  {
    format: 'word',
    label: 'Export to Word',
    hint: 'Editable .docx — Georgia + Calibri',
    available: true,
    buttonId: BUTTON_IDS.EXPORT_WORD,
  },
  {
    format: 'excel',
    label: 'Export to Excel',
    hint: 'Live SUM formulas in .xlsx',
    available: true,
    buttonId: BUTTON_IDS.EXPORT_EXCEL,
  },
] as const;
