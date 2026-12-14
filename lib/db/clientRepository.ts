import type { PrismaClient } from '@prisma/client';

import type { Client } from '@/types/invoice';

/* -------------------------------------------------------------------------- */
/* Client Repository — search for autocomplete                                 */
/* -------------------------------------------------------------------------- */

export interface ClientRepository {
  search(query: string, limit: number): Promise<Client[]>;
}

export const createClientRepository = (prisma: PrismaClient): ClientRepository => ({
  async search(query: string, limit: number): Promise<Client[]> {
    const rows = await prisma.client.findMany({
      where: {
        name: {
          contains: query,
          mode: 'insensitive',
        },
      },
      take: limit,
      orderBy: { name: 'asc' },
    });

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      tin: row.tin,
      addressLine1: row.addressLine1,
      addressLine2: row.addressLine2,
      city: row.city,
      postcode: row.postcode,
      state: row.state,
      country: row.country,
      email: row.email,
      phone: row.phone,
      note: row.note,
    }));
  },
});
