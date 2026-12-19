/**
 * In-memory mock database — active whenever `DATABASE_URL` is empty.
 *
 * Keeps just enough shape to unblock the UI layer. Only use with synthetic data in local development.
 */

import type { Invoice } from '@/types/invoice';

/* -------------------------------------------------------------------------- */
/* Seed data                                                                  */
/* -------------------------------------------------------------------------- */

const SEED_COMPANY = {
  id: 'cmp_seed_ibetter',
  name: 'Ibetter Studio Sdn Bhd',
  ssmRegistrationNo: '202401001234',
  sstRegistrationNo: 'W10-1808-22223334',
  tin: 'C12345678901',
  addressLine1: 'Level 18, Menara Equatorial',
  addressLine2: 'Jalan Sultan Ismail',
  city: 'Kuala Lumpur',
  postcode: '50250',
  state: 'Wilayah Persekutuan',
  country: 'Malaysia',
  email: 'hello@ibetter.studio',
  phone: '+60 3-2145 6789',
  bankName: 'Maybank',
  bankAccountNo: '512345678901',
  bankAccountName: 'IBETTER STUDIO SDN BHD',
  logoUrl: null,
} as const;

const SEED_CLIENT_ALPHA = {
  id: 'clt_seed_aurora',
  name: 'Aurora Retail Sdn Bhd',
  tin: 'C87654321098',
  addressLine1: 'Lot G-05, The Gardens Mall',
  addressLine2: null,
  city: 'Kuala Lumpur',
  postcode: '59200',
  state: 'Wilayah Persekutuan',
  country: 'Malaysia',
  email: 'ap@aurora.my',
  phone: '+60 3-2288 1122',
  note: 'Net 30 · PO required for > RM 5,000.',
} as const;

const SEED_CLIENT_BETA = {
  id: 'clt_seed_merak',
  name: 'Merak Coffee Roasters',
  tin: null,
  addressLine1: '12, Jalan Pandan Perdana 3/2',
  addressLine2: 'Pandan Indah',
  city: 'Kuala Lumpur',
  postcode: '55300',
  state: 'Wilayah Persekutuan',
  country: 'Malaysia',
  email: 'finance@merakcoffee.co',
  phone: '+60 12-345 6789',
  note: null,
} as const;

const seed: Invoice[] = [
  {
    id: 'inv_seed_001',
    invoiceNo: 'INV-2026-0001',
    status: 'paid',
    issueDate: '2026-04-14',
    dueDate: '2026-05-14',
    currency: 'MYR',
    paymentTermDays: 30,
    notes: 'Retainer — April 2026.',
    companyId: SEED_COMPANY.id,
    company: SEED_COMPANY,
    clientId: SEED_CLIENT_ALPHA.id,
    client: SEED_CLIENT_ALPHA,
    lineItems: [
      {
        id: 'li_seed_001_1',
        description: 'Product design retainer — 40 hours',
        quantity: '40.0000',
        unitPrice: '280.0000',
        discount: '0.00',
        sstRate: 8,
        subtotal: '11200.00',
        sstAmount: '896.00',
        total: '12096.00',
      },
    ],
    totals: {
      subtotal: '11200.00',
      totalDiscount: '0.00',
      sstAmount: '896.00',
      grandTotal: '12096.00',
      amountInWords: 'Twelve Thousand Ninety Six Ringgit Only',
    },
    createdAt: '2026-04-14T09:00:00.000Z',
    updatedAt: '2026-04-20T06:12:00.000Z',
  },
  {
    id: 'inv_seed_002',
    invoiceNo: 'INV-2026-0002',
    status: 'sent',
    issueDate: '2026-04-26',
    dueDate: '2026-05-26',
    currency: 'MYR',
    paymentTermDays: 30,
    notes: 'Packaging refresh deliverables, batch 1 of 2.',
    companyId: SEED_COMPANY.id,
    company: SEED_COMPANY,
    clientId: SEED_CLIENT_BETA.id,
    client: SEED_CLIENT_BETA,
    lineItems: [
      {
        id: 'li_seed_002_1',
        description: 'Packaging visual system — discovery & concepts',
        quantity: '1.0000',
        unitPrice: '4800.0000',
        discount: '0.00',
        sstRate: 8,
        subtotal: '4800.00',
        sstAmount: '384.00',
        total: '5184.00',
      },
      {
        id: 'li_seed_002_2',
        description: 'Label die-line production files (5 SKUs)',
        quantity: '5.0000',
        unitPrice: '460.0000',
        discount: '200.00',
        sstRate: 8,
        subtotal: '2100.00',
        sstAmount: '168.00',
        total: '2268.00',
      },
    ],
    totals: {
      subtotal: '6900.00',
      totalDiscount: '200.00',
      sstAmount: '552.00',
      grandTotal: '7452.00',
      amountInWords: 'Seven Thousand Four Hundred Fifty Two Ringgit Only',
    },
    createdAt: '2026-04-26T03:45:00.000Z',
    updatedAt: '2026-04-26T03:45:00.000Z',
  },
];

/* -------------------------------------------------------------------------- */
/* Very small in-memory store                                                  */
/* -------------------------------------------------------------------------- */

// Development routes may be compiled into separate modules within one process.
const local = globalThis as typeof globalThis & { ibiDemoInvoices?: Map<string, Invoice> };
const invoices = (local.ibiDemoInvoices ??= new Map(seed.map((invoice) => [invoice.id, invoice])));

export const mockDb = {
  invoices: {
    list(): Invoice[] {
      return Array.from(invoices.values()).sort((a, b) => b.issueDate.localeCompare(a.issueDate));
    },
    get(id: string): Invoice | null {
      return invoices.get(id) ?? null;
    },
    upsert(invoice: Invoice): Invoice {
      invoices.set(invoice.id, invoice);
      return invoice;
    },
    remove(id: string): boolean {
      return invoices.delete(id);
    },
  },
} as const;

export type MockDb = typeof mockDb;
