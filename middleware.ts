/**
 * NextAuth.js v5 Middleware — Route protection
 *
 * All routes require authentication except:
 * - /login, /register (auth pages)
 * - /api/auth/* (NextAuth handlers)
 * - /_next/*, /favicon.ico, static assets
 */

export { auth as middleware } from '@/lib/auth';

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - api/auth (NextAuth handlers)
     * - _next/static, _next/image (Next.js internals)
     * - favicon.ico, public assets
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
