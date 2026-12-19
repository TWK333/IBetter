import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { createInvoiceRepository } from '@/lib/db/repository';
import { createClientRepository } from '@/lib/db/clientRepository';
import { mockDb } from '@/lib/db/mock';
import { buildInvoiceFromDraft } from '@/lib/invoice/seedFromDraft';

test('two accounts can reuse business identifiers without sharing records', async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.ok(url, 'Set TEST_DATABASE_URL to a disposable, migrated PostgreSQL database');
  const db = new PrismaClient({ datasourceUrl: url });
  const ids = [randomUUID(), randomUUID()];
  const [sample] = mockDb.invoices.list();
  function invoice(number: string) {
    return buildInvoiceFromDraft({
      ...sample,
      invoiceNo: number,
      company: { ...sample.company, id: '' },
      client: { ...sample.client, id: '' },
      lineItems: sample.lineItems.map((item) => ({ ...item, id: randomUUID() })),
    });
  }
  try {
    await db.user.createMany({ data: ids.map((id) => ({ id, email: id + '@example.invalid' })) });
    const [a, b] = ids.map((id) => createInvoiceRepository(db, async () => id));
    const first = await a.create(invoice('001'));
    await a.create(invoice('002'));
    assert.equal(await b.get(first.id), null);
    assert.equal(await b.remove(first.id), false);
    await assert.rejects(b.update(first));
    await assert.rejects(
      b.create({ ...invoice('003'), client: first.client, clientId: first.clientId }),
    );
    assert.deepEqual(
      await createClientRepository(db, async () => ids[1]).search(sample.client.name, 5),
      [],
    );
    const other = await b.create(invoice('001'));
    assert.notEqual(first.companyId, other.companyId);
    assert.deepEqual(
      (await b.getMany([first.id, other.id])).map((item) => item.id),
      [other.id],
    );
    assert.equal((await b.summaries()).total, 1);
    assert.equal((await a.update({ ...first, notes: 'Updated' })).notes, 'Updated');
    const page = await a.list({ pagination: { take: 1 } });
    assert.equal(page.total, 2);
    assert.ok(page.nextCursor);
    const last = await a.list({ pagination: { take: 1, cursor: page.nextCursor } });
    assert.notEqual(last.items[0].id, page.items[0].id);
    assert.equal(last.nextCursor, null);
    await db.invoice.createMany({
      data: Array.from({ length: 1001 }, (_, index) => ({
        userId: ids[0],
        companyId: first.companyId,
        clientId: first.clientId,
        invoiceNo: 'batch-' + index,
        issueDate: new Date('2026-01-01'),
        dueDate: new Date('2026-02-01'),
        grandTotal: '1.50',
      })),
    });
    const filtered = await a.summaries('draft', 'batch-', 51);
    assert.equal(filtered.items.length, 1);
    assert.equal(filtered.matches, 1001);
    assert.equal(filtered.value, '1501.50');
    assert.equal(filtered.total, 1003);
    assert.equal((await a.summaries()).items.length, 1003);
    assert.equal(await a.remove(first.id), true);
  } finally {
    await db.user.deleteMany({ where: { id: { in: ids } } });
    await db.$disconnect();
  }
});
