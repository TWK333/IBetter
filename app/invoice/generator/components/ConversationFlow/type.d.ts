import type { GeneratorStage } from '@/stores/useInvoiceDraftStore';
import type { InvoiceDraft } from '@/types/invoice';

/**
 * Each conversation step asks for a single field. The apply function receives
 * the raw user input and produces a patch that is merged into the draft store.
 */
export interface ConversationQuestion {
  readonly id: string;
  readonly stage: GeneratorStage;
  readonly prompt: string;
  readonly helper?: string;
  readonly placeholder?: string;
  /** Describes the value currently stored for display in the history stream. */
  readonly answerOf: (draft: InvoiceDraft) => string | null;
  /** Produce a draft patch from a raw user input. */
  readonly apply: (input: string, draft: InvoiceDraft) => InvoiceDraft;
  /** Skip the question entirely (e.g. jump to a summary when every item has a sensible default). */
  readonly skippable?: boolean;
}

export interface ConversationFlowProps {
  className?: string;
}
