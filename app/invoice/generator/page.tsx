'use client';

import PreviewDrawer from '@/components/PreviewDrawer';

import AiPasteMode from './components/AiPasteMode';
import ExportToolbar from './components/ExportToolbar';
import ConversationFlow from './components/ConversationFlow';
import FormEditor from './components/FormEditor';
import InvoicePreview from './components/InvoicePreview';
import LineItemsEditor from './components/LineItemsEditor';
import ModeSwitcher from './components/ModeSwitcher';
import ProgressRail from './components/ProgressRail';

import {
  selectHydrated,
  selectMode,
  selectStage,
  useInvoiceDraftStore,
} from '@/stores/useInvoiceDraftStore';

const GeneratorPage = (): JSX.Element => {
  const mode = useInvoiceDraftStore(selectMode);
  const stage = useInvoiceDraftStore(selectStage);
  const hydrated = useInvoiceDraftStore(selectHydrated);
  const setStage = useInvoiceDraftStore((state) => state.setStage);
  const conversationStep = useInvoiceDraftStore((state) => state.conversationStep);

  /** Show the AI paste panel only when conversation hasn't started yet. */
  const showAiPaste = mode === 'conversation' && conversationStep === 0 && hydrated;

  return (
    <main className="invoice-generator-container relative pb-24 pt-6 sm:pt-10">
      <section className="container">
        <header className="ibi-generator__header flex flex-col gap-4 sm:gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-eyebrow uppercase text-ibi-ink-muted">Generator</p>
            <h1 className="mt-2 font-serif text-display-md font-semibold text-ibi-ink-black sm:mt-3">
              New invoice, <span className="ibi-text-gradient">built with you.</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ibi-ink-gray sm:mt-3">
              Pick the pace that fits — step through the conversation or jump straight into the
              form. Changes sync to the preview instantly.
            </p>
          </div>
          <ModeSwitcher />
        </header>

        <div className="ibi-generator__rail mt-6 overflow-x-auto rounded-[20px] border border-ibi-line bg-ibi-bg-white p-4 shadow-ibi-card sm:mt-10 sm:rounded-[28px] sm:p-6">
          <ProgressRail current={stage} onSelect={setStage} />
        </div>
      </section>

      <section className="container mt-6 flex flex-col gap-8 sm:mt-10 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="ibi-generator__work flex flex-col gap-6">
          {/* AI paste mode — shown at the start of conversation mode */}
          {showAiPaste ? <AiPasteMode /> : null}

          {hydrated ? (
            mode === 'conversation' ? (
              <ConversationFlow />
            ) : (
              <FormEditor />
            )
          ) : (
            <div className="h-[320px] animate-ibi-fade-in rounded-[20px] border border-ibi-line bg-ibi-bg-white p-6 shadow-ibi-card sm:h-[520px] sm:rounded-[28px] sm:p-8">
              <p className="font-serif text-xl text-ibi-ink-black">Loading your draft…</p>
              <p className="mt-2 text-sm text-ibi-ink-muted">
                Restoring your last draft from local storage.
              </p>
            </div>
          )}

          <LineItemsEditor />
        </div>

        <PreviewDrawer>
          <InvoicePreview sticky />
        </PreviewDrawer>
      </section>

      <section className="container mt-6 sm:mt-10">
        <ExportToolbar />
      </section>
    </main>
  );
};

export default GeneratorPage;
