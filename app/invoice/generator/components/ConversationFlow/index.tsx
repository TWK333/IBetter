'use client';

import { ArrowRight, CheckCheck, RotateCcw, SkipForward } from 'lucide-react';

import Button from '@/components/Button';
import Input from '@/components/Input';
import { cn } from '@/lib/cn';

import { useConversationFlow } from './_hooks';
import type { ConversationFlowProps } from './type';

const ConversationFlow = ({ className }: ConversationFlowProps): JSX.Element => {
  const { current, history, answer, setAnswer, submit, rewind, skip, goTo, isFirst, isComplete } =
    useConversationFlow();

  return (
    <section
      className={cn(
        'ibi-conversation flex min-h-[360px] flex-col rounded-[20px] border border-ibi-line bg-ibi-bg-white p-5 shadow-ibi-card sm:min-h-[520px] sm:rounded-[28px] sm:p-8',
        className,
      )}
      aria-live="polite"
    >
      <header className="ibi-conversation__header flex items-center justify-between">
        <div>
          <p className="text-eyebrow uppercase text-ibi-ink-muted">Conversation</p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-ibi-ink-black">
            {isComplete ? 'All set — review on the right.' : 'Let us gather the essentials.'}
          </h2>
        </div>
        {!isComplete ? (
          <span className="ibi-tabular text-xs text-ibi-ink-muted">
            {String(history.length + 1).padStart(2, '0')} / 05
          </span>
        ) : null}
      </header>

      {/* History stream */}
      {history.length > 0 ? (
        <ol className="ibi-conversation__history mt-8 space-y-3" role="list">
          {history.map((question, index) => (
            <li
              key={question.id}
              className="ibi-conversation__bubble animate-ibi-fade-up"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <button
                type="button"
                onClick={(): void => goTo(index)}
                className="ibi-conversation__bubble-button hover:bg-ibi-bg-tint/70 group flex w-full flex-col gap-1 rounded-2xl bg-ibi-bg-tint px-5 py-3 text-left transition-colors duration-300"
                aria-label={`Revisit: ${question.prompt}`}
              >
                <span className="text-[11px] uppercase tracking-[0.24em] text-ibi-ink-muted">
                  {question.stage}
                </span>
                <span className="font-serif text-sm font-semibold text-ibi-ink-black">
                  {question.prompt}
                </span>
                <span className="ibi-tabular text-xs text-ibi-primary-deep">
                  {question.answerOf({}) || '—'}
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}

      {/* Current question */}
      {current ? (
        <div className="ibi-conversation__current mt-10 flex-1">
          <p className="text-eyebrow uppercase text-ibi-primary-deep">{current.stage}</p>
          <h3 className="mt-3 font-serif text-display-md font-semibold leading-[1.15] text-ibi-ink-black">
            {current.prompt}
          </h3>
          {current.helper ? (
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ibi-ink-gray">
              {current.helper}
            </p>
          ) : null}

          <form
            className="ibi-conversation__form mt-8 grid gap-4"
            onSubmit={(event): void => {
              event.preventDefault();
              submit();
            }}
          >
            <Input
              inputSize="lg"
              autoFocus
              value={answer}
              placeholder={current.placeholder}
              onChange={(event): void => setAnswer(event.target.value)}
              label="Your answer"
            />

            <div className="ibi-conversation__controls flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                variant="primary"
                size="md"
                iconRight={<ArrowRight className="h-4 w-4" />}
                disabled={!answer.trim()}
                className="min-h-[44px]"
              >
                Next
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={rewind}
                disabled={isFirst}
                iconLeft={<RotateCcw className="h-4 w-4" />}
                className="min-h-[44px]"
              >
                Back
              </Button>
              {current.skippable ? (
                <Button
                  type="button"
                  variant="link"
                  size="md"
                  onClick={skip}
                  iconRight={<SkipForward className="h-4 w-4" />}
                  className="min-h-[44px]"
                >
                  Skip for now
                </Button>
              ) : null}
            </div>
          </form>
        </div>
      ) : null}

      {isComplete ? (
        <div className="ibi-conversation__done bg-ibi-bg-tint/70 mt-10 flex-1 rounded-2xl p-8">
          <div className="flex items-center gap-3 text-ibi-primary-deep">
            <CheckCheck className="h-5 w-5" aria-hidden="true" />
            <span className="text-eyebrow uppercase">Review &amp; export</span>
          </div>
          <p className="mt-3 font-serif text-2xl font-semibold text-ibi-ink-black">
            Every question answered.
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ibi-ink-gray">
            Switch to the form view above to fine-tune amounts, then download the PDF from the
            export bar below.
          </p>
        </div>
      ) : null}
    </section>
  );
};

export default ConversationFlow;
