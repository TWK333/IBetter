/**
 * NextAuth.js v5 — TypeScript type augmentation
 *
 * Extends the default session/JWT types to include user.id
 */

import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
  }
}
