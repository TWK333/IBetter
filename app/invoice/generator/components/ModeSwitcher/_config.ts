import { BUTTON_IDS } from '@/lib/analytics';

import type { ModeOption } from './type';

export const MODE_OPTIONS: readonly ModeOption[] = [
  {
    value: 'conversation',
    label: 'Conversation',
    hint: 'Guided · one question at a time',
    buttonId: BUTTON_IDS.GENERATOR_MODE_CONVERSATION,
  },
  {
    value: 'form',
    label: 'Form',
    hint: 'Sectioned · jump around freely',
    buttonId: BUTTON_IDS.GENERATOR_MODE_FORM,
  },
] as const;
