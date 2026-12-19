import { z } from 'zod';

import { MAX_LINE_ITEMS } from '@/lib/constants/app';
import {
  SSM_REGISTRATION_REGEX,
  SST_REGISTRATION_REGEX,
  SST_RATE_VALUES,
  TIN_REGEX,
} from '@/lib/constants/malaysia';

/* -------------------------------------------------------------------------- */
/* Primitives                                                                  */
/* -------------------------------------------------------------------------- */

/** Any numeric string with 2 dp (API payload format for Decimal). */
const decimalString = z.string().regex(/^-?\d+(\.\d{1,4})?$/, 'Must be a decimal with up to 4 dp');

const isoDateString = z.string().date('Enter a valid date (YYYY-MM-DD)');

/* -------------------------------------------------------------------------- */
/* Entities                                                                    */
/* -------------------------------------------------------------------------- */

export const companySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, 'Company name is required').max(160),
  ssmRegistrationNo: z
    .string()
    .trim()
    .regex(SSM_REGISTRATION_REGEX, 'Invalid SSM registration number'),
  sstRegistrationNo: z
    .string()
    .trim()
    .regex(SST_REGISTRATION_REGEX, 'Invalid SST registration number')
    .nullable(),
  tin: z.string().trim().regex(TIN_REGEX, 'Invalid LHDN TIN').nullable(),
  addressLine1: z.string().trim().min(1).max(160),
  addressLine2: z.string().trim().max(160).nullable(),
  city: z.string().trim().min(1).max(80),
  postcode: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, 'Invalid postcode'),
  state: z.string().trim().min(1).max(80),
  country: z.string().trim().min(2).max(80).default('Malaysia'),
  email: z.string().email().nullable(),
  phone: z.string().trim().max(40).nullable(),
  bankName: z.string().trim().max(120).nullable(),
  bankAccountNo: z.string().trim().max(40).nullable(),
  bankAccountName: z.string().trim().max(120).nullable(),
  logoUrl: z.string().url().nullable(),
});

export const clientSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, 'Client name is required').max(160),
  tin: z.string().trim().regex(TIN_REGEX, 'Invalid LHDN TIN').nullable(),
  addressLine1: z.string().trim().min(1).max(160),
  addressLine2: z.string().trim().max(160).nullable(),
  city: z.string().trim().min(1).max(80),
  postcode: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, 'Invalid postcode'),
  state: z.string().trim().min(1).max(80),
  country: z.string().trim().min(2).max(80).default('Malaysia'),
  email: z.string().email().nullable(),
  phone: z.string().trim().max(40).nullable(),
  note: z.string().trim().max(400).nullable(),
});

export const lineItemSchema = z.object({
  id: z.string().min(1),
  description: z.string().trim().min(1, 'Description is required').max(240),
  quantity: decimalString,
  unitPrice: decimalString,
  discount: decimalString,
  sstRate: z.number().refine((value) => (SST_RATE_VALUES as readonly number[]).includes(value), {
    message: 'Invalid SST rate',
  }),
  subtotal: decimalString,
  sstAmount: decimalString,
  total: decimalString,
});

export const invoiceTotalsSchema = z.object({
  subtotal: decimalString,
  totalDiscount: decimalString,
  sstAmount: decimalString,
  grandTotal: decimalString,
  amountInWords: z.string().trim().min(1),
});

export const invoiceStatusSchema = z.enum(['draft', 'sent', 'paid', 'overdue', 'cancelled']);

export const invoiceSchema = z.object({
  id: z.string().min(1),
  invoiceNo: z.string().trim().min(1).max(40),
  status: invoiceStatusSchema,
  issueDate: isoDateString,
  dueDate: isoDateString,
  currency: z.literal('MYR'),
  paymentTermDays: z.number().int().min(0).max(365),
  notes: z.string().trim().max(1000).nullable(),

  companyId: z.string().min(1),
  company: companySchema,
  clientId: z.string().min(1),
  client: clientSchema,

  lineItems: z
    .array(lineItemSchema)
    .min(1, 'At least one line item is required')
    .max(MAX_LINE_ITEMS, `A single invoice may not exceed ${MAX_LINE_ITEMS} line items`),
  totals: invoiceTotalsSchema,

  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

/* -------------------------------------------------------------------------- */
/* Draft — deep partial for the generator                                      */
/* -------------------------------------------------------------------------- */

export const invoiceDraftSchema = invoiceSchema
  .extend({
    company: companySchema.extend({ id: z.string().default('') }),
    client: clientSchema.extend({ id: z.string().default('') }),
  })
  .partial();

/** Payload validators used by API routes. */
export const createInvoicePayloadSchema = z.object({
  draft: invoiceDraftSchema,
});

export const updateInvoicePayloadSchema = z.object({
  draft: invoiceDraftSchema,
});

export const listInvoicesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
  /** Cursor-based pagination — mutually exclusive with page/pageSize. */
  cursor: z.string().min(1).optional(),
  take: z.coerce.number().int().min(1).max(100).optional(),
  status: invoiceStatusSchema.optional(),
  search: z.string().trim().max(120).optional(),
  sort: z.enum(['issueDate', 'grandTotal', 'invoiceNo']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

export const exportInvoiceQuerySchema = z.object({
  format: z.enum(['pdf', 'word', 'excel']),
});

export type CompanyInput = z.infer<typeof companySchema>;
export type ClientInput = z.infer<typeof clientSchema>;
export type LineItemInput = z.infer<typeof lineItemSchema>;
export type InvoiceTotalsInput = z.infer<typeof invoiceTotalsSchema>;
export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type InvoiceDraftInput = z.infer<typeof invoiceDraftSchema>;
export type CreateInvoicePayloadInput = z.infer<typeof createInvoicePayloadSchema>;
export type UpdateInvoicePayloadInput = z.infer<typeof updateInvoicePayloadSchema>;
export type ListInvoicesQueryInput = z.infer<typeof listInvoicesQuerySchema>;
export type ExportInvoiceQueryInput = z.infer<typeof exportInvoiceQuerySchema>;
