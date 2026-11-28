import type { NextResponse } from 'next/server';
import {
  ACCESS_COOKIE,
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_COOKIE,
  REFRESH_TOKEN_TTL_SECONDS,
} from '@/shared/constants';

function baseCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}

export function setAuthCookies(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string },
): NextResponse {
  response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
    ...baseCookieOptions(ACCESS_TOKEN_TTL_SECONDS),
  });
  response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
    ...baseCookieOptions(REFRESH_TOKEN_TTL_SECONDS),
  });
  return response;
}

export function setAccessCookie(response: NextResponse, accessToken: string): NextResponse {
  response.cookies.set(ACCESS_COOKIE, accessToken, {
    ...baseCookieOptions(ACCESS_TOKEN_TTL_SECONDS),
  });
  return response;
}

export function clearAuthCookies(response: NextResponse): NextResponse {
  response.cookies.set(ACCESS_COOKIE, '', { ...baseCookieOptions(0) });
  response.cookies.set(REFRESH_COOKIE, '', { ...baseCookieOptions(0) });
  return response;
}

/** Only allow internal, single-slash paths — blocks open redirects. */
export function safeRedirectPath(
  value: string | null | undefined,
  fallback = '/dashboard',
): string {
  if (!value) return fallback;
  if (!value.startsWith('/')) return fallback;
  if (value.startsWith('//')) return fallback;
  if (value.startsWith('/\\')) return fallback;
  return value;
}
