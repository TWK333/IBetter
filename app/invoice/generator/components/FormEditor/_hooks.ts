'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useMemo } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';

import { computeDueDate, toIsoDate } from '@/lib/formatters/date';
import { useInvoiceDraftStore } from '@/stores/useInvoiceDraftStore';
import type { InvoiceDraft } from '@/types/invoice';

import { formSchema } from './_util';
import type { FormValues } from './type';

/** Map the Zustand draft into RHF form values (always strings / numbers). */
const draftToForm = (draft: InvoiceDraft): FormValues => ({
  companyName: draft.company?.name ?? '',
  companySsm: draft.company?.ssmRegistrationNo ?? '',
  companySst: draft.company?.sstRegistrationNo ?? '',
  companyAddress: draft.company?.addressLine1 ?? '',
  companyCity: draft.company?.city ?? '',
  companyPostcode: draft.company?.postcode ?? '',
  companyState: draft.company?.state ?? '',
  companyEmail: draft.company?.email ?? '',

  clientName: draft.client?.name ?? '',
  clientAddress: draft.client?.addressLine1 ?? '',
  clientCity: draft.client?.city ?? '',
  clientPostcode: draft.client?.postcode ?? '',
  clientState: draft.client?.state ?? '',
  clientEmail: draft.client?.email ?? '',
  clientTin: draft.client?.tin ?? '',

  invoiceNo: draft.invoiceNo ?? '',
  issueDate: draft.issueDate ?? toIsoDate(new Date()) ?? '',
  dueDate:
    draft.dueDate ??
    toIsoDate(computeDueDate(draft.issueDate ?? new Date(), draft.paymentTermDays ?? 30)) ??
    '',
  paymentTermDays: draft.paymentTermDays ?? 30,
  notes: draft.notes ?? '',
});

const formToDraftPatch = (values: FormValues, draft: InvoiceDraft): InvoiceDraft => ({
  invoiceNo: values.invoiceNo || undefined,
  issueDate: values.issueDate,
  dueDate: values.dueDate,
  paymentTermDays: values.paymentTermDays,
  notes: values.notes || null,
  company: {
    id: draft.company?.id ?? '',
    name: values.companyName,
    ssmRegistrationNo: values.companySsm,
    sstRegistrationNo: values.companySst || null,
    tin: draft.company?.tin ?? null,
    addressLine1: values.companyAddress,
    addressLine2: draft.company?.addressLine2 ?? null,
    city: values.companyCity,
    postcode: values.companyPostcode,
    state: values.companyState,
    country: draft.company?.country ?? 'Malaysia',
    email: values.companyEmail || null,
    phone: draft.company?.phone ?? null,
    bankName: draft.company?.bankName ?? null,
    bankAccountNo: draft.company?.bankAccountNo ?? null,
    bankAccountName: draft.company?.bankAccountName ?? null,
    logoUrl: draft.company?.logoUrl ?? null,
  },
  client: {
    id: draft.client?.id ?? '',
    name: values.clientName,
    tin: values.clientTin || null,
    addressLine1: values.clientAddress,
    addressLine2: draft.client?.addressLine2 ?? null,
    city: values.clientCity,
    postcode: values.clientPostcode,
    state: values.clientState,
    country: draft.client?.country ?? 'Malaysia',
    email: values.clientEmail || null,
    phone: draft.client?.phone ?? null,
    note: draft.client?.note ?? null,
  },
});

interface UseFormEditorResult {
  readonly form: UseFormReturn<FormValues>;
  readonly onBlurPersist: () => void;
}

export const useFormEditor = (): UseFormEditorResult => {
  const draft = useInvoiceDraftStore((state) => state.draft);
  const patchDraft = useInvoiceDraftStore((state) => state.patchDraft);
  const defaultValues = useMemo<FormValues>(() => draftToForm(draft), [draft]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
    mode: 'onBlur',
  });

  // Keep the form in sync if the draft is hydrated / rewritten by the
  // conversation mode. We only reset when drafts differ from current form
  // values to avoid cursor jumps while the user is typing.
  useEffect(() => {
    const next = draftToForm(draft);
    const current = form.getValues();
    const differs = JSON.stringify(next) !== JSON.stringify(current);
    if (differs) {
      form.reset(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.company, draft.client, draft.invoiceNo, draft.issueDate, draft.dueDate]);

  const onBlurPersist = useCallback((): void => {
    const values = form.getValues();
    const previousIssue = draft.issueDate ?? toIsoDate(new Date());
    const previousDue = toIsoDate(computeDueDate(previousIssue, draft.paymentTermDays ?? 30));
    if (values.dueDate === previousDue) {
      values.dueDate =
        toIsoDate(computeDueDate(values.issueDate, values.paymentTermDays)) ?? values.dueDate;
      form.setValue('dueDate', values.dueDate);
    }
    patchDraft(formToDraftPatch(values, draft));
  }, [draft, form, patchDraft]);

  return { form, onBlurPersist };
};
