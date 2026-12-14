/**
 * Server-side auth helpers.
 *
 * Use `getCurrentUser()` in Server Components and API routes
 * to get the authenticated user's ID and basic info.
 */

import { auth } from '@/lib/auth';

export interface CurrentUser {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
}

/**
 * Get the current authenticated user.
 * Returns null if not authenticated (shouldn't happen behind middleware).
 */
export const getCurrentUser = async (): Promise<CurrentUser | null> => {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email!,
    name: session.user.name,
    image: session.user.image,
  };
};

/**
 * Get the current user or throw — use in protected pages/routes
 * where middleware guarantees authentication.
 */
export const requireUser = async (): Promise<CurrentUser> => {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
};
