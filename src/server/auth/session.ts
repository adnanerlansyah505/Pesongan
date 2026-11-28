/**
 * Server-side session helpers for layouts and server components.
 *
 * These run in the Node runtime and may read cookies, but they never mutate
 * them — cookie writes belong to route handlers.
 */
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { verifyAccessToken } from '@/server/auth/jwt';
import { findUserById } from '@/server/modules/auth/repository';
import { toPublicUser } from '@/server/modules/auth/presenter';
import { ACCESS_COOKIE } from '@/shared/constants';
import type { PublicUser } from '@/shared/types';

/**
 * Cached per request, so a layout and the page inside it share one lookup.
 */
export const getSessionUser = cache(async (): Promise<PublicUser | null> => {
  const store = await cookies();
  const token = store.get(ACCESS_COOKIE)?.value;
  if (!token) return null;

  const claims = await verifyAccessToken(token);
  if (!claims) return null;

  const row = await findUserById(claims.sub);
  if (!row) return null;

  return toPublicUser(row);
});

export async function requireUser(nextPath = '/dashboard'): Promise<PublicUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}
