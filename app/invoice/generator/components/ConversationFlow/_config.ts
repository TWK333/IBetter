import type { InvoiceDraft } from '@/types/invoice';

import type { ConversationQuestion } from './type';

const patchCompany = (draft: InvoiceDraft, patch: Record<string, string>): InvoiceDraft => ({
  ...draft,
  company: {
    id: draft.company?.id ?? '',
    name: draft.company?.name ?? '',
    ssmRegistrationNo: draft.company?.ssmRegistrationNo ?? '',
    sstRegistrationNo: draft.company?.sstRegistrationNo ?? null,
    tin: draft.company?.tin ?? null,
    addressLine1: draft.company?.addressLine1 ?? '',
    addressLine2: draft.company?.addressLine2 ?? null,
    city: draft.company?.city ?? '',
    postcode: draft.company?.postcode ?? '',
    state: draft.company?.state ?? '',
    country: draft.company?.country ?? 'Malaysia',
    email: draft.company?.email ?? null,
    phone: draft.company?.phone ?? null,
    bankName: draft.company?.bankName ?? null,
    bankAccountNo: draft.company?.bankAccountNo ?? null,
    bankAccountName: draft.company?.bankAccountName ?? null,
    logoUrl: draft.company?.logoUrl ?? null,
    ...patch,
  },
});

const patchClient = (draft: InvoiceDraft, patch: Record<string, string>): InvoiceDraft => ({
  ...draft,
  client: {
    id: draft.client?.id ?? '',
    name: draft.client?.name ?? '',
    tin: draft.client?.tin ?? null,
    addressLine1: draft.client?.addressLine1 ?? '',
    addressLine2: draft.client?.addressLine2 ?? null,
    city: draft.client?.city ?? '',
    postcode: draft.client?.postcode ?? '',
    state: draft.client?.state ?? '',
    country: draft.client?.country ?? 'Malaysia',
    email: draft.client?.email ?? null,
    phone: draft.client?.phone ?? null,
    note: draft.client?.note ?? null,
    ...patch,
  },
});

export const CONVERSATION_QUESTIONS: readonly ConversationQuestion[] = [
  {
    id: 'seller.name',
    stage: 'seller',
    prompt: 'Who is issuing this invoice?',
    helper: 'The legal company name on your SSM certificate.',
    placeholder: 'Ibetter Studio Sdn Bhd',
    answerOf: (draft) => draft.company?.name ?? null,
    apply: (input, draft) => patchCompany(draft, { name: input.trim() }),
  },
  {
    id: 'seller.ssm',
    stage: 'seller',
    prompt: 'What is your SSM registration number?',
    helper: 'Either legacy (123456-X) or the 12-digit new format.',
    placeholder: '202401001234',
    answerOf: (draft) => draft.company?.ssmRegistrationNo ?? null,
    apply: (input, draft) => patchCompany(draft, { ssmRegistrationNo: input.trim() }),
  },
  {
    id: 'buyer.name',
    stage: 'buyer',
    prompt: 'Who is this invoice for?',
    helper: 'The client name as you want it printed on the document.',
    placeholder: 'Aurora Retail Sdn Bhd',
    answerOf: (draft) => draft.client?.name ?? null,
    apply: (input, draft) => patchClient(draft, { name: input.trim() }),
  },
  {
    id: 'buyer.address',
    stage: 'buyer',
    prompt: 'Where should we deliver this to?',
    helper: 'Client street address — apartment / unit included.',
    placeholder: 'Lot G-05, The Gardens Mall',
    answerOf: (draft) => draft.client?.addressLine1 ?? null,
    apply: (input, draft) => patchClient(draft, { addressLine1: input.trim() }),
  },
  {
    id: 'items.quickAdd',
    stage: 'items',
    prompt: 'What are we billing for this time?',
    helper: 'Describe the first line item; you can refine amounts in the table below.',
    placeholder: 'Product design retainer — April',
    answerOf: (draft) => draft.lineItems?.[0]?.description ?? null,
    apply: (input, draft) => {
      const existing = draft.lineItems ?? [];
      const description = input.trim();
      if (existing.length === 0) {
        return {
          ...draft,
          lineItems: [
            {
              id: `li_${Date.now()}`,
              description,
              quantity: '1',
              unitPrice: '0',
              discount: '0',
              sstRate: 0,
              subtotal: '0.00',
              sstAmount: '0.00',
              total: '0.00',
            },
          ],
        };
      }
      const head = existing[0];
      return {
        ...draft,
        lineItems: [{ ...head, description }, ...existing.slice(1)],
      };
    },
    skippable: true,
  },
];
