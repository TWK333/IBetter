import ExcelJS from 'exceljs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeAgeingBuckets,
  computeAnalytics,
  computeMonthlyRevenue,
} from '@/lib/analytics-metrics';
import { mockDb } from '@/lib/db/mock';
import { recalcInvoice } from '@/lib/invoice/computeTotals';
import { buildInvoiceFromDraft } from '@/lib/invoice/seedFromDraft';
import { invoiceDraftSchema } from '@/lib/validators/invoice';
import { safeJson } from '@/lib/api/response';

const [sample] = mockDb.invoices.list();
test('rounds each displayed component to sen before adding tax', () => {
  const item = {
    ...sample.lineItems[0],
    quantity: '1',
    unitPrice: '0.014',
    discount: '0',
    sstRate: 8,
  };
  const { lineItems, totals } = recalcInvoice([item, { ...item, unitPrice: '1.005' }]);
  assert.equal(lineItems[0].total, '0.01');
  assert.equal(totals.subtotal, '1.02');
  assert.equal(totals.sstAmount, '0.08');
  assert.equal(totals.grandTotal, '1.10');
  assert.deepEqual(recalcInvoice(lineItems).totals, totals);
});
test('a new form can omit database IDs and cannot override calculated totals', () => {
  const draft = invoiceDraftSchema.parse({
    ...sample,
    company: { ...sample.company, id: '' },
    client: { ...sample.client, id: '' },
    totals: { ...sample.totals, grandTotal: '9' },
  });
  const invoice = buildInvoiceFromDraft(draft);
  assert.ok(invoice.company.id && invoice.client.id);
  assert.equal(invoice.companyId, invoice.company.id);
  assert.equal(invoice.clientId, invoice.client.id);
  assert.equal(invoice.totals.grandTotal, sample.totals.grandTotal);
});
test('all issued metrics exclude cancelled invoices and unissued drafts', () => {
  const invoices = (['paid', 'draft', 'cancelled', 'sent', 'overdue'] as const).map((status) => ({
    ...sample,
    issueDate: '2026-01-10',
    status,
    totals: { grandTotal: '1.10' },
  }));
  const data = computeAnalytics(invoices);
  assert.deepEqual(data.summary, {
    invoiceCount: 3,
    paidCount: 1,
    overdueCount: 1,
    totalRevenue: '3.30',
    totalPaid: '1.10',
    totalOutstanding: '2.20',
    averageInvoiceValue: '1.10',
  });
  assert.equal(data.topClients[0].totalRevenue, '3.30');
  assert.equal(computeMonthlyRevenue(invoices, 1, new Date(2026, 0, 15))[0].issued, '3.30');
  assert.equal(
    data.ageing.reduce((count, b) => count + b.count, 0),
    2,
  );
});
test('malformed JSON becomes a bad request', async () => {
  assert.equal(
    await safeJson(
      new Request('http://localhost/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"draft":',
      }),
    ),
    null,
  );
});

test('Excel formulas apply each discount once and retain the exported totals', async () => {
  const { ExcelInvoiceExporter } = await import('@/lib/exporters/excelExporter');
  const { body } = await new ExcelInvoiceExporter().export(sample);
  assert.ok(Buffer.isBuffer(body));
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(body);
  const sheet = book.worksheets[0];
  const rows = sheet.getRows(1, sheet.rowCount) ?? [];
  const discounted = rows.find((row) => row.getCell(4).value === 200);
  assert.ok(discounted);
  assert.match(discounted.getCell(6).formula, /ROUND\(MAX\(0,B\d+\*C\d+-ROUND\(D\d+,2\)\),2\)/);
  assert.equal(discounted.getCell(6).result, 168);
  assert.equal(discounted.getCell(7).result, 2268);
  const total = rows.find((row) => row.getCell(6).value === 'GRAND TOTAL');
  assert.equal(total?.getCell(7).result, 7452);
  assert.match(total?.getCell(7).formula ?? '', /^SUM\(G\d+:G\d+\)$/);
});

test('monthly reporting and ageing use the Malaysian business day at midnight', () => {
  const now = new Date('2026-04-30T16:01:00Z');
  const invoice = {
    ...sample,
    status: 'sent' as const,
    issueDate: '2026-05-01',
    dueDate: '2026-03-31',
  };
  assert.equal(computeMonthlyRevenue([invoice], 1, now)[0].issuedCount, 1);
  assert.equal(computeAgeingBuckets([invoice], now)[1].count, 1);
});
