import { CURRENCY_CODE_MYR } from '@/lib/constants/malaysia';
import { toIsoDate, computeDueDate } from '@/lib/formatters/date';
import { recalcInvoice } from '@/lib/invoice/computeTotals';
import type {
  Client,
  Company,
  Invoice,
  InvoiceDraft,
  InvoiceStatus,
  LineItem,
} from '@/types/invoice';

const generateId = (prefix: string): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
};

/** Default empty Company / Client used when the draft omits them. */
const EMPTY_COMPANY: Company = {
  id: '',
  name: '',
  ssmRegistrationNo: '',
  sstRegistrationNo: null,
  tin: null,
  addressLine1: '',
  addressLine2: null,
  city: '',
  postcode: '',
  state: '',
  country: 'Malaysia',
  email: null,
  phone: null,
  bankName: null,
  bankAccountNo: null,
  bankAccountName: null,
  logoUrl: null,
};

const EMPTY_CLIENT: Client = {
  id: '',
  name: '',
  tin: null,
  addressLine1: '',
  addressLine2: null,
  city: '',
  postcode: '',
  state: '',
  country: 'Malaysia',
  email: null,
  phone: null,
  note: null,
};

interface BuildOptions {
  invoiceNoPrefix?: string;
  fallbackCompany?: Company;
  fallbackClient?: Client;
  /** When updating, preserve the existing id & createdAt. */
  existing?: Pick<Invoice, 'id' | 'createdAt' | 'invoiceNo'> | null;
}

/**
 * Convert an `InvoiceDraft` (deep partial) into a well-formed `Invoice`.
 * Missing required fields are filled with empty defaults; callers are expected
 * to have run Zod validation upstream and caught truly invalid payloads.
 */
export const buildInvoiceFromDraft = (draft: InvoiceDraft, options: BuildOptions = {}): Invoice => {
  const { invoiceNoPrefix = 'INV', fallbackCompany, fallbackClient, existing } = options;
  const now = new Date();
  const issueDate = draft.issueDate ?? toIsoDate(now) ?? '1970-01-01';
  const paymentTermDays = draft.paymentTermDays ?? 30;
  const dueDate =
    draft.dueDate ?? toIsoDate(computeDueDate(issueDate, paymentTermDays)) ?? issueDate;

  const id = existing?.id ?? generateId('inv');
  const invoiceNo =
    draft.invoiceNo ?? existing?.invoiceNo ?? formatInvoiceNo(invoiceNoPrefix, now, id);

  const status: InvoiceStatus = draft.status ?? 'draft';
  const company = { ...(draft.company ?? fallbackCompany ?? EMPTY_COMPANY) };
  company.id ||= generateId('cmp');
  const client = { ...(draft.client ?? fallbackClient ?? EMPTY_CLIENT) };
  client.id ||= generateId('clt');

  const rawLineItems: LineItem[] = (draft.lineItems ?? []).map((item, index) => ({
    id: item.id ?? generateId('li'),
    description: item.description ?? '',
    quantity: item.quantity ?? '0',
    unitPrice: item.unitPrice ?? '0',
    discount: item.discount ?? '0',
    sstRate: item.sstRate ?? 0,
    subtotal: item.subtotal ?? '0',
    sstAmount: item.sstAmount ?? '0',
    total: item.total ?? '0',
    // `position` is tracked via array order for now; DB will materialise it.
    ...(typeof item === 'object' ? {} : { position: index }),
  }));

  const { lineItems, totals } = recalcInvoice(rawLineItems);

  return {
    id,
    invoiceNo,
    status,
    issueDate,
    dueDate,
    currency: CURRENCY_CODE_MYR,
    paymentTermDays,
    notes: draft.notes ?? null,
    companyId: company.id,
    company,
    clientId: client.id,
    client,
    lineItems,
    totals,
    createdAt: existing?.createdAt ?? now.toISOString(),
    updatedAt: now.toISOString(),
  };
};

const formatInvoiceNo = (prefix: string, when: Date, id: string): string => {
  const year = toIsoDate(when)?.slice(0, 4) ?? when.getUTCFullYear();
  const suffix = id.slice(-4).toUpperCase();
  return `${prefix}-${year}-${suffix}`;
};
