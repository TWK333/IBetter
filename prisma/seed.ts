/**
 * Prisma seed script — populates a fresh database with the same data as
 * `lib/db/mock.ts` so that local dev against a real Postgres instance starts
 * with a meaningful dataset.
 *
 * Run with: `npx prisma db seed`
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const main = async (): Promise<void> => {
  console.log('[seed] Seeding database…');

  const userId = 'user_seed_ibetter';
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId, name: 'IBetter Studio', email: 'studio@example.invalid' },
  });

  // ---------- Company -------------------------------------------------------
  const company = await prisma.company.upsert({
    where: { userId_ssmRegistrationNo: { userId, ssmRegistrationNo: '202401001234' } },
    update: {},
    create: {
      userId,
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
    },
  });

  // ---------- Clients -------------------------------------------------------
  const clientAlpha = await prisma.client.upsert({
    where: { userId, id: 'clt_seed_aurora' },
    update: {},
    create: {
      userId,
      id: 'clt_seed_aurora',
      name: 'Aurora Retail Sdn Bhd',
      tin: 'C87654321098',
      addressLine1: 'Lot G-05, The Gardens Mall',
      city: 'Kuala Lumpur',
      postcode: '59200',
      state: 'Wilayah Persekutuan',
      country: 'Malaysia',
      email: 'ap@aurora.my',
      phone: '+60 3-2288 1122',
      note: 'Net 30 · PO required for > RM 5,000.',
    },
  });

  const clientBeta = await prisma.client.upsert({
    where: { userId, id: 'clt_seed_merak' },
    update: {},
    create: {
      userId,
      id: 'clt_seed_merak',
      name: 'Merak Coffee Roasters',
      addressLine1: '12, Jalan Pandan Perdana 3/2',
      addressLine2: 'Pandan Indah',
      city: 'Kuala Lumpur',
      postcode: '55300',
      state: 'Wilayah Persekutuan',
      country: 'Malaysia',
      email: 'finance@merakcoffee.co',
      phone: '+60 12-345 6789',
    },
  });

  // ---------- Invoices ------------------------------------------------------
  await prisma.invoice.upsert({
    where: { userId_invoiceNo: { userId, invoiceNo: 'INV-2026-0001' } },
    update: {},
    create: {
      userId,
      id: 'inv_seed_001',
      invoiceNo: 'INV-2026-0001',
      status: 'PAID',
      issueDate: new Date('2026-04-14'),
      dueDate: new Date('2026-05-14'),
      currency: 'MYR',
      paymentTermDays: 30,
      notes: 'Retainer — April 2026.',
      subtotal: 11200.0,
      totalDiscount: 0.0,
      sstAmount: 896.0,
      grandTotal: 12096.0,
      amountInWords: 'Twelve Thousand Ninety Six Ringgit Only',
      companyId: company.id,
      clientId: clientAlpha.id,
      lineItems: {
        create: [
          {
            id: 'li_seed_001_1',
            description: 'Product design retainer — 40 hours',
            quantity: 40.0,
            unitPrice: 280.0,
            discount: 0.0,
            sstRate: 8,
            subtotal: 11200.0,
            sstAmount: 896.0,
            total: 12096.0,
            position: 0,
          },
        ],
      },
    },
  });

  await prisma.invoice.upsert({
    where: { userId_invoiceNo: { userId, invoiceNo: 'INV-2026-0002' } },
    update: {},
    create: {
      userId,
      id: 'inv_seed_002',
      invoiceNo: 'INV-2026-0002',
      status: 'SENT',
      issueDate: new Date('2026-04-26'),
      dueDate: new Date('2026-05-26'),
      currency: 'MYR',
      paymentTermDays: 30,
      notes: 'Packaging refresh deliverables, batch 1 of 2.',
      subtotal: 6900.0,
      totalDiscount: 200.0,
      sstAmount: 552.0,
      grandTotal: 7452.0,
      amountInWords: 'Seven Thousand Four Hundred Fifty Two Ringgit Only',
      companyId: company.id,
      clientId: clientBeta.id,
      lineItems: {
        create: [
          {
            id: 'li_seed_002_1',
            description: 'Packaging visual system — discovery & concepts',
            quantity: 1.0,
            unitPrice: 4800.0,
            discount: 0.0,
            sstRate: 8,
            subtotal: 4800.0,
            sstAmount: 384.0,
            total: 5184.0,
            position: 0,
          },
          {
            id: 'li_seed_002_2',
            description: 'Label die-line production files (5 SKUs)',
            quantity: 5.0,
            unitPrice: 460.0,
            discount: 200.0,
            sstRate: 8,
            subtotal: 2100.0,
            sstAmount: 168.0,
            total: 2268.0,
            position: 1,
          },
        ],
      },
    },
  });

  console.log('[seed] Database seeded successfully.');
};

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error('[seed] Seeding failed:', error);
    await prisma.$disconnect();
    process.exit(1);
  });
