/**
 * Domain types for invoice-related entities.
 *
 * These mirror the Prisma schema at a structural level but remain framework-free
 * so that they can be consumed by both client and server without pulling
 * Prisma's runtime in where it is not needed.
 */

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface Company {
  id: string;
  name: string;
  ssmRegistrationNo: string;
  sstRegistrationNo: string | null;
  tin: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  postcode: string;
  state: string;
  country: string;
  email: string | null;
  phone: string | null;
  bankName: string | null;
  bankAccountNo: string | null;
  bankAccountName: string | null;
  logoUrl: string | null;
}

export interface Client {
  id: string;
  name: string;
  tin: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  postcode: string;
  state: string;
  country: string;
  email: string | null;
  phone: string | null;
  /** Optional per-client memo, e.g. default payment term. */
  note: string | null;
}

export interface LineItem {
  id: string;
  description: string;
  /** Decimal-compatible string, always 2 dp. */
  quantity: string;
  unitPrice: string;
  discount: string;
  /** Allowed values enforced by validator — `0 | 6 | 8`. */
  sstRate: number;
  /** Pre-computed subtotal (quantity × unitPrice − discount). */
  subtotal: string;
  /** Pre-computed SST amount. */
  sstAmount: string;
  /** `subtotal + sstAmount`. */
  total: string;
}

export interface InvoiceTotals {
  subtotal: string;
  totalDiscount: string;
  sstAmount: string;
  grandTotal: string;
  /** Amount in English words (Malaysian invoices). */
  amountInWords: string;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  status: InvoiceStatus;
  issueDate: string; // ISO date (YYYY-MM-DD)
  dueDate: string; // ISO date (YYYY-MM-DD)
  currency: 'MYR';
  paymentTermDays: number;
  notes: string | null;

  companyId: string;
  company: Company;

  clientId: string;
  client: Client;

  lineItems: LineItem[];
  totals: InvoiceTotals;

  /** ISO timestamps. */
  createdAt: string;
  updatedAt: string;
}

/** Partial draft shape used by the generator (many fields absent). */
export type InvoiceDraft = Partial<Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>>;

/** List and reporting queries never need bank details, addresses or line items. */
export type InvoiceSummary = Pick<
  Invoice,
  'id' | 'invoiceNo' | 'issueDate' | 'dueDate' | 'status' | 'clientId'
> & {
  client: Pick<Client, 'name'>;
  totals: Pick<InvoiceTotals, 'grandTotal'>;
};
