import NextAuth from 'next-auth';

// JWT route checks run at the edge, without Prisma or password hashing.
export const { auth: middleware } = NextAuth({
  providers: [],
  session: { strategy: 'jwt' },
  callbacks: {
    async authorized({ auth: session, request: { nextUrl } }) {
      const isLoggedIn = !!session?.user;
      const isAuthPage = nextUrl.pathname === '/login' || nextUrl.pathname === '/register';

      if (isAuthPage) {
        // Logged-in users trying to visit login/register → redirect to home
        if (isLoggedIn) return Response.redirect(new URL('/', nextUrl));
        return true;
      }

      // All other pages require authentication
      if (!isLoggedIn) {
        if (nextUrl.pathname.startsWith('/api/'))
          return Response.json(
            { ok: false, error: { code: 'UNAUTHORIZED', message: 'Sign in to continue.' } },
            { status: 401 },
          );
        return Response.redirect(new URL('/login', nextUrl));
      }

      return true;
    },
  },
});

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
