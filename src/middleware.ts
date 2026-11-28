import { NextResponse, type NextRequest } from 'next/server';
import { verifyAccessToken } from '@/server/auth/jwt';
import {
  ACCESS_COOKIE,
  PUBLIC_ROUTE_PREFIXES,
  PUBLIC_ROUTES,
  REFRESH_COOKIE,
} from '@/shared/constants';

/**
 * Coarse route protection.
 *
 * - A valid access token → continue.
 * - No/expired access token but a refresh token → bounce through
 *   `/api/auth/refresh`, which rotates the session and redirects back.
 * - Neither → send to /login with a return path.
 *
 * Fine-grained authorisation (role, ownership, email verification) lives in the
 * BFF, never here.
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  const accessToken = req.cookies.get(ACCESS_COOKIE)?.value;

  if (accessToken) {
    const claims = await verifyAccessToken(accessToken);
    if (claims) return NextResponse.next();
  }

  if (req.cookies.get(REFRESH_COOKIE)?.value) {
    const url = new URL('/api/auth/refresh', req.url);
    url.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  const loginUrl = new URL('/login', req.url);
  loginUrl.searchParams.set('next', `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

function isPublicRoute(pathname: string): boolean {
  if ((PUBLIC_ROUTES as readonly string[]).includes(pathname)) return true;
  return PUBLIC_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export const config = {
  matcher: [
    /*
     * Run on everything except:
     * - API routes (they do their own auth)
     * - Next.js internals and static files (any path with a file extension)
     * - PWA files
     */
    '/((?!api|_next/static|_next/image|icons/|sw.js|manifest.webmanifest|robots.txt|.*\\..*).*)',
  ],
};
