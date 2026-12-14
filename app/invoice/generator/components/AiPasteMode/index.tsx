'use client';

import { useRef, useState } from 'react';
import { Camera, Loader2, Sparkles, Upload, X } from 'lucide-react';

import Button from '@/components/Button';
import { cn } from '@/lib/cn';

import { AI_MAX_FILE_SIZE_MB, AI_OCR_HINT, AI_PASTE_MODE_PLACEHOLDER } from './_config';
import { useAiExtract } from './_hooks';
import type { AiPasteModeProps } from './type';

const AiPasteMode = ({ className, onDismiss }: AiPasteModeProps): JSX.Element => {
  const { status, error, extractFromText, extractFromImage, reset } = useAiExtract();
  const [text, setText] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLoading = status === 'loading';

  const handleSubmitText = (): void => {
    if (!text.trim() || isLoading) return;
    void extractFromText(text.trim());
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > AI_MAX_FILE_SIZE_MB * 1024 * 1024) {
      // Reset and show inline error
      reset();
      return;
    }

    void extractFromImage(file);
    // Reset file input so the same file can be re-selected
    event.target.value = '';
  };

  return (
    <section
      className={cn(
        'ibi-ai-paste rounded-[20px] border border-ibi-line bg-ibi-bg-white p-5 shadow-ibi-card sm:rounded-[28px] sm:p-8',
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ibi-bg-tint text-ibi-primary">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-eyebrow uppercase text-ibi-ink-muted">AI-assisted</p>
            <h3 className="font-serif text-lg font-semibold text-ibi-ink-black sm:text-xl">
              Paste or photograph
            </h3>
          </div>
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close AI mode"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ibi-ink-muted transition-colors hover:bg-ibi-bg-soft hover:text-ibi-ink-black"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </header>

      <p className="mt-3 text-sm leading-relaxed text-ibi-ink-gray">
        Paste an email, WhatsApp thread or brief below and let AI auto-fill your invoice fields.
        Alternatively, upload a photo of a paper invoice.
      </p>

      {/* Text area */}
      <textarea
        value={text}
        onChange={(event): void => setText(event.target.value)}
        placeholder={AI_PASTE_MODE_PLACEHOLDER}
        disabled={isLoading}
        rows={8}
        className={cn(
          'mt-5 w-full resize-none rounded-xl border border-ibi-line bg-ibi-bg-soft p-4 text-sm leading-relaxed text-ibi-ink-black placeholder:text-ibi-ink-muted',
          'outline-none transition-all duration-300',
          'focus:border-ibi-primary focus:shadow-[0_0_0_4px_rgba(37,99,235,0.10)]',
          'disabled:opacity-60',
        )}
      />

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          size="md"
          onClick={handleSubmitText}
          disabled={!text.trim() || isLoading}
          loading={isLoading && !fileInputRef.current?.files?.length}
          iconLeft={<Sparkles className="h-4 w-4" />}
          className="min-h-[44px]"
        >
          Extract with AI
        </Button>

        <div className="relative">
          <Button
            variant="ghost"
            size="md"
            onClick={(): void => fileInputRef.current?.click()}
            disabled={isLoading}
            iconLeft={<Camera className="h-4 w-4" />}
            className="min-h-[44px]"
          >
            Upload photo
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload invoice image"
          />
        </div>

        {isLoading ? (
          <span className="flex items-center gap-2 text-xs text-ibi-ink-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Analyzing…
          </span>
        ) : null}
      </div>

      {/* OCR hint */}
      <p className="mt-3 flex items-center gap-2 text-[11px] text-ibi-ink-muted">
        <Upload className="h-3 w-3" aria-hidden="true" />
        {AI_OCR_HINT}
      </p>

      {/* Error */}
      {error ? (
        <div className="mt-4 rounded-xl border border-ibi-func-overdue/20 bg-ibi-func-overdue/5 px-4 py-3 text-sm text-ibi-func-overdue">
          {error}
        </div>
      ) : null}

      {/* Success */}
      {status === 'success' ? (
        <div className="mt-4 rounded-xl border border-ibi-func-paid/20 bg-ibi-func-paid/5 px-4 py-3 text-sm text-ibi-func-paid">
          Fields extracted successfully — review them in the form above.
        </div>
      ) : null}
    </section>
  );
};

export default AiPasteMode;
