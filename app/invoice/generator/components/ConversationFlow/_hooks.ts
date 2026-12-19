'use client';

import { useCallback, useMemo, useState } from 'react';

import { BUTTON_IDS, PAGE_IDS, useAnalytics } from '@/lib/analytics';
import {
  selectConversationStep,
  selectDraft,
  useInvoiceDraftStore,
} from '@/stores/useInvoiceDraftStore';

import { CONVERSATION_QUESTIONS } from './_config';
import { historyBefore } from './_util';
import type { ConversationQuestion } from './type';

interface UseConversationFlow {
  readonly questions: readonly ConversationQuestion[];
  readonly current: ConversationQuestion | null;
  readonly history: readonly ConversationQuestion[];
  readonly cursor: number;
  readonly answer: string;
  readonly setAnswer: (value: string) => void;
  readonly isFirst: boolean;
  readonly isLast: boolean;
  readonly submit: () => void;
  readonly rewind: () => void;
  readonly skip: () => void;
  readonly goTo: (index: number) => void;
  readonly isComplete: boolean;
}

export const useConversationFlow = (): UseConversationFlow => {
  const cursor = useInvoiceDraftStore(selectConversationStep);
  const draft = useInvoiceDraftStore(selectDraft);
  const advanceConversation = useInvoiceDraftStore((state) => state.advanceConversation);
  const rewindConversation = useInvoiceDraftStore((state) => state.rewindConversation);
  const setConversationStep = useInvoiceDraftStore((state) => state.setConversationStep);
  const patchDraft = useInvoiceDraftStore((state) => state.patchDraft);
  const setStage = useInvoiceDraftStore((state) => state.setStage);

  const { trackClick } = useAnalytics(PAGE_IDS.INVOICE_GENERATOR_CONVERSATION);

  const current = CONVERSATION_QUESTIONS[cursor] ?? null;
  const history = useMemo(() => historyBefore(CONVERSATION_QUESTIONS, cursor), [cursor]);
  const isFirst = cursor === 0;
  const isLast = cursor >= CONVERSATION_QUESTIONS.length - 1;
  const isComplete = cursor >= CONVERSATION_QUESTIONS.length;

  const initialAnswer = current?.answerOf(draft) ?? '';
  const [answerValue, setAnswerValue] = useState<string>(initialAnswer);

  // Keep the input in sync when the cursor changes.
  const [lastCursor, setLastCursor] = useState<number>(cursor);
  if (lastCursor !== cursor) {
    setLastCursor(cursor);
    setAnswerValue(initialAnswer);
  }

  const submit = useCallback((): void => {
    if (!current) return;
    const trimmed = answerValue.trim();
    if (!trimmed) return;
    const patched = current.apply(trimmed, draft);
    patchDraft(patched);
    advanceConversation();
    const nextStage = CONVERSATION_QUESTIONS[cursor + 1]?.stage ?? 'review';
    setStage(nextStage);
    trackClick(BUTTON_IDS.GENERATOR_NEXT, { questionId: current.id });
  }, [advanceConversation, answerValue, cursor, current, draft, patchDraft, setStage, trackClick]);

  const rewind = useCallback((): void => {
    rewindConversation();
    setStage(CONVERSATION_QUESTIONS[cursor - 1]?.stage ?? 'seller');
    trackClick(BUTTON_IDS.GENERATOR_BACK);
  }, [rewindConversation, trackClick, setStage, cursor]);

  const skip = useCallback((): void => {
    if (!current?.skippable) return;
    advanceConversation();
    setStage(CONVERSATION_QUESTIONS[cursor + 1]?.stage ?? 'review');
    trackClick(BUTTON_IDS.GENERATOR_SKIP, { questionId: current.id });
  }, [advanceConversation, current, trackClick, setStage, cursor]);

  const goTo = useCallback(
    (index: number): void => {
      if (index < 0 || index >= CONVERSATION_QUESTIONS.length) return;
      setConversationStep(index);
      setStage(CONVERSATION_QUESTIONS[index].stage);
    },
    [setConversationStep, setStage],
  );

  return {
    questions: CONVERSATION_QUESTIONS,
    current,
    history,
    cursor,
    answer: answerValue,
    setAnswer: setAnswerValue,
    isFirst,
    isLast,
    submit,
    rewind,
    skip,
    goTo,
    isComplete,
  };
};
