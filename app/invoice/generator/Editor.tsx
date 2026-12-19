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
  openDraft,
  selectMode,
  selectStage,
  useInvoiceDraftStore,
} from '@/stores/useInvoiceDraftStore';

import { useState, useEffect } from 'react';

import type { Invoice } from '@/types/invoice';
import { CONVERSATION_QUESTIONS } from './components/ConversationFlow/_config';

export default function Editor({ userId, invoice }: { userId: string; invoice: Invoice | null }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const unsubscribe = openDraft(userId, invoice);
    setReady(true);
    return unsubscribe;
  }, [userId, invoice]);
  const mode = useInvoiceDraftStore(selectMode);
  const stage = useInvoiceDraftStore(selectStage);

  const setStage = useInvoiceDraftStore((state) => state.setStage);
  const conversationStep = useInvoiceDraftStore((state) => state.conversationStep);

  if (!ready)
    return (
      <main role="status" className="container py-10">
        Loading invoice…
      </main>
    );
  /** Show the AI paste panel only when conversation hasn't started yet. */
  const showAiPaste = mode === 'conversation' && conversationStep === 0;

  return (
    <main className="invoice-generator-container relative pb-24 pt-6 sm:pt-10">
      <section className="container">
        <header className="ibi-generator__header flex flex-col gap-4 sm:gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="break-words font-serif text-display-md font-extrabold">
              {invoice ? invoice.invoiceNo : 'New invoice'}
            </h1>
          </div>
          <ModeSwitcher />
        </header>

        <div className="ibi-generator__rail mt-6 rounded-2xl border border-ibi-line bg-white p-2 shadow-ibi-card sm:p-3">
          <ProgressRail
            current={stage}
            onSelect={(next) => {
              setStage(next);
              const index = CONVERSATION_QUESTIONS.findIndex((q) => q.stage === next);
              if (mode === 'conversation' && index >= 0)
                useInvoiceDraftStore.getState().setConversationStep(index);
              const target = mode === 'conversation' && index >= 0 ? 'seller' : next;
              document.getElementById(target)?.scrollIntoView({ block: 'start' });
            }}
          />
        </div>
      </section>

      <section className="container mt-6 flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="ibi-generator__work flex flex-col gap-6">
          {mode === 'conversation' ? (
            <div id="seller" className="scroll-mt-32 space-y-4">
              <div id="buyer" className="scroll-mt-32">
                <ConversationFlow />
              </div>
              {showAiPaste && (
                <details className="rounded-2xl border border-ibi-line bg-white">
                  <summary className="cursor-pointer p-5 text-sm font-semibold text-ibi-primary">
                    Import from text or a photo
                  </summary>
                  <AiPasteMode />
                </details>
              )}
            </div>
          ) : (
            <FormEditor />
          )}
          <div id="items" className="scroll-mt-32">
            <LineItemsEditor />
          </div>
        </div>

        <PreviewDrawer>
          <InvoicePreview sticky />
        </PreviewDrawer>
      </section>

      <section className="container mt-6">
        <div id="review" className="scroll-mt-32">
          <ExportToolbar invoiceId={invoice?.id} userId={userId} />
        </div>
      </section>
    </main>
  );
}
