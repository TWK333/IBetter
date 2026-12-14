import type { ConversationQuestion } from './type';
import type { GeneratorStage } from '@/stores/useInvoiceDraftStore';

export const stageOfQuestion = (question: ConversationQuestion): GeneratorStage => question.stage;

/** Return the list of questions sequentially up to `cursor`. */
export const historyBefore = (
  all: readonly ConversationQuestion[],
  cursor: number,
): ConversationQuestion[] => all.slice(0, cursor);
