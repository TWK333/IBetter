import { z } from 'zod';

import { SSM_REGISTRATION_REGEX, TIN_REGEX } from '@/lib/constants/malaysia';

export const formSchema = z.object({
  companyName: z.string().trim().min(1, 'Company name is required'),
  companySsm: z.string().trim().regex(SSM_REGISTRATION_REGEX, 'Invalid SSM format'),
  companySst: z.string().trim().optional().default(''),
  companyAddress: z.string().trim().min(1, 'Company address is required'),
  companyCity: z.string().trim().min(1, 'City is required'),
  companyPostcode: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, 'Postcode must be 4–6 digits'),
  companyState: z.string().trim().min(1, 'State is required'),
  companyEmail: z.string().trim().email('Invalid email').or(z.literal('')).default(''),

  clientName: z.string().trim().min(1, 'Client name is required'),
  clientAddress: z.string().trim().min(1, 'Client address is required'),
  clientCity: z.string().trim().min(1, 'City is required'),
  clientPostcode: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, 'Postcode must be 4–6 digits'),
  clientState: z.string().trim().min(1, 'State is required'),
  clientEmail: z.string().trim().email('Invalid email').or(z.literal('')).default(''),
  clientTin: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((value) => value === '' || TIN_REGEX.test(value), 'Invalid LHDN TIN'),

  invoiceNo: z.string().trim().max(40).optional().default(''),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  paymentTermDays: z.coerce.number().int().min(0).max(365),
  notes: z.string().trim().max(1000).optional().default(''),
});

export type FormSchema = typeof formSchema;
