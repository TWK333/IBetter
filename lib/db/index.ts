import { auth } from '@/lib/auth';
import { prisma } from './prisma';
import { createClientRepository, type ClientRepository } from './clientRepository';
import { mockDb, type MockDb } from './mock';
import { createInvoiceRepository, type InvoiceRepository } from './repository';

// Resolve the session on every operation. Never retain a user's id in a singleton.
async function currentOwner(): Promise<string> {
  const id = (await auth())?.user?.id;
  if (!id) throw new Error('An authenticated account is required');
  return id;
}

export const db = {
  prisma,
  mock: mockDb,
  invoices: prisma ? createInvoiceRepository(prisma, currentOwner) : null,
  clients: prisma ? createClientRepository(prisma, currentOwner) : null,
  isMocked: !prisma,
} as const;
export type Db = typeof db;
export type { MockDb, InvoiceRepository, ClientRepository };
