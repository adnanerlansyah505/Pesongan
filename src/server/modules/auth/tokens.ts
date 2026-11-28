import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * Opaque tokens for email verification, password reset and refresh tokens.
 *
 * Only the hash is persisted. If the database leaks, the links in users' inboxes
 * and the refresh tokens in their cookies are useless to an attacker.
 */

const TOKEN_BYTES = 32;

function pepper(): string {
  const value = process.env.JWT_REFRESH_PEPPER;
  if (!value || value.length < 32) {
    throw new Error('JWT_REFRESH_PEPPER is missing or shorter than 32 characters.');
  }
  return value;
}

export function generateOpaqueToken(): string {
  return randomBytes(TOKEN_BYTES).toString('base64url');
}

export function hashOpaqueToken(token: string): string {
  return createHash('sha256').update(`${token}${pepper()}`).digest('hex');
}

/** Constant-time comparison of two hex digests. */
export function digestsEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, 'hex');
  const bufferB = Buffer.from(b, 'hex');
  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}

export function addSeconds(date: Date, seconds: number): Date {
  return new Date(date.getTime() + seconds * 1000);
}
