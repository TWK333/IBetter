import { z } from 'zod';

/**
 * Structured output schema for AI invoice extraction.
 * Designed for use with OpenAI structured outputs / function calling.
 * Fields are all optional because freeform text may not contain everything.
 */
export const aiExtractedInvoiceSchema = z.object({
  company: z
    .object({
      name: z.string().optional(),
      ssmRegistrationNo: z.string().optional(),
      sstRegistrationNo: z.string().nullable().optional(),
      addressLine1: z.string().optional(),
      addressLine2: z.string().nullable().optional(),
      city: z.string().optional(),
      postcode: z.string().optional(),
      state: z.string().optional(),
      email: z.string().nullable().optional(),
      phone: z.string().nullable().optional(),
    })
    .optional(),
  client: z
    .object({
      name: z.string().optional(),
      tin: z.string().nullable().optional(),
      addressLine1: z.string().optional(),
      addressLine2: z.string().nullable().optional(),
      city: z.string().optional(),
      postcode: z.string().optional(),
      state: z.string().optional(),
      email: z.string().nullable().optional(),
      phone: z.string().nullable().optional(),
    })
    .optional(),
  invoiceNo: z.string().optional(),
  issueDate: z.string().optional(),
  dueDate: z.string().optional(),
  paymentTermDays: z.number().optional(),
  notes: z.string().nullable().optional(),
  lineItems: z
    .array(
      z.object({
        description: z.string(),
        quantity: z.string().optional().default('1'),
        unitPrice: z.string().optional().default('0'),
        discount: z.string().optional().default('0'),
        sstRate: z.number().optional().default(0),
      }),
    )
    .optional(),
});

export type AiExtractedInvoice = z.infer<typeof aiExtractedInvoiceSchema>;

/**
 * Request schema for the extract-invoice endpoint.
 */
export const extractInvoiceRequestSchema = z.object({
  text: z.string().min(10, 'Input text must be at least 10 characters.').max(8000),
});

export type ExtractInvoiceRequest = z.infer<typeof extractInvoiceRequestSchema>;

/**
 * Request schema for the SST suggestion endpoint.
 */
export const sstSuggestionRequestSchema = z.object({
  description: z.string().min(2).max(240),
});

export type SstSuggestionRequest = z.infer<typeof sstSuggestionRequestSchema>;

/**
 * Response shape for SST suggestion.
 */
export interface SstSuggestionResponse {
  suggestedRate: number;
  confidence: number;
  reasoning: string;
}

/**
 * Response shape for client autocomplete.
 */
export interface ClientSuggestion {
  id: string;
  name: string;
  score: number;
}
