import { devEmailPreviewEnabled, env } from '@/server/env';
import { absoluteUrl, sendEmail } from '@/server/email';
import { passwordResetEmail, verificationEmail } from '@/server/email/templates';
import { ApiError } from '@/server/http/errors';
import { signAccessToken } from '@/server/auth/jwt';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  PASSWORD_RESET_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
  RESEND_COOLDOWN_SECONDS,
  VERIFICATION_TOKEN_TTL_SECONDS,
} from '@/shared/constants';
import type { PublicUser, UserRole } from '@/shared/types';
import { burnPasswordComparison, hashPassword, verifyPassword } from './password';
import { toPublicUser } from './presenter';
import * as repo from './repository';
import { addSeconds, generateOpaqueToken, hashOpaqueToken } from './tokens';

export interface RequestMeta {
  userAgent?: string | null;
  ip?: string | null;
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: PublicUser;
  tokens: SessionTokens;
}

export interface RegisterResult {
  user: PublicUser;
  verificationSent: boolean;
  /** Only present in development with ALLOW_DEV_EMAIL_PREVIEW=true. */
  devVerificationUrl: string | null;
}

export interface EmailDispatchResult {
  sent: boolean;
  devUrl: string | null;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function devUrl(url: string): string | null {
  return devEmailPreviewEnabled() ? url : null;
}

function cooldownError(seconds: number): ApiError {
  return new ApiError('RATE_LIMITED', `Tunggu ${seconds} detik sebelum meminta email baru.`, {
    retryAfter: seconds,
  });
}

function enforceCooldown(lastSentAt: Date | null): void {
  if (!lastSentAt) return;
  const elapsed = Date.now() - lastSentAt.getTime();
  const remaining = Math.ceil((RESEND_COOLDOWN_SECONDS * 1000 - elapsed) / 1000);
  if (remaining > 0) throw cooldownError(remaining);
}

async function createSession(
  user: { id: string; role: UserRole; emailVerifiedAt: Date | null },
  meta: RequestMeta,
): Promise<SessionTokens> {
  const refreshToken = generateOpaqueToken();
  const expiresAt = addSeconds(new Date(), REFRESH_TOKEN_TTL_SECONDS);

  await repo.insertSession({
    userId: user.id,
    refreshTokenHash: hashOpaqueToken(refreshToken),
    expiresAt,
    userAgent: meta.userAgent ?? null,
    ip: meta.ip ?? null,
  });

  const accessToken = await signAccessToken(
    { sub: user.id, role: user.role, verified: user.emailVerifiedAt !== null },
    ACCESS_TOKEN_TTL_SECONDS,
  );

  return { accessToken, refreshToken };
}

async function issueVerification(user: {
  id: string;
  email: string;
  name: string;
}): Promise<string> {
  await repo.invalidateVerificationTokens(user.id);

  const token = generateOpaqueToken();
  await repo.insertVerificationToken({
    userId: user.id,
    tokenHash: hashOpaqueToken(token),
    expiresAt: addSeconds(new Date(), VERIFICATION_TOKEN_TTL_SECONDS),
  });

  const url = absoluteUrl(`/verify-email/${token}`);
  const email = verificationEmail({ name: user.name, url });

  try {
    await sendEmail({ to: user.email, ...email });
  } catch (error) {
    // Do not fail registration because the mail provider is down — the user can
    // request a new link from the resend page.
    console.error('[auth] failed to send verification email:', error);
  }

  return url;
}

/* -------------------------------------------------------------------------- */
/* Registration                                                               */
/* -------------------------------------------------------------------------- */

export async function register(
  input: { name: string; email: string; password: string; role: 'customer' | 'vendor' },
  meta: RequestMeta,
): Promise<RegisterResult> {
  void meta;

  const existing = await repo.findUserByEmail(input.email);

  if (existing) {
    if (existing.emailVerifiedAt) {
      throw new ApiError('EMAIL_ALREADY_REGISTERED');
    }

    // Unverified account: resend instead of creating a duplicate. This avoids
    // leaking whether an unverified account exists.
    const url = await issueVerification(existing);
    return {
      user: toPublicUser(existing),
      verificationSent: true,
      devVerificationUrl: devUrl(url),
    };
  }

  const passwordHash = await hashPassword(input.password);
  const user = await repo.insertUser({
    email: input.email,
    passwordHash,
    name: input.name,
    role: input.role,
  });

  const url = await issueVerification(user);

  return {
    user: toPublicUser(user),
    verificationSent: true,
    devVerificationUrl: devUrl(url),
  };
}

/* -------------------------------------------------------------------------- */
/* Login / session                                                            */
/* -------------------------------------------------------------------------- */

export async function login(
  input: { email: string; password: string },
  meta: RequestMeta,
): Promise<AuthResult> {
  const user = await repo.findUserByEmail(input.email);

  if (!user) {
    await burnPasswordComparison(input.password);
    throw new ApiError('INVALID_CREDENTIALS');
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) throw new ApiError('INVALID_CREDENTIALS');

  if (env().REQUIRE_EMAIL_VERIFICATION && !user.emailVerifiedAt) {
    throw new ApiError('EMAIL_NOT_VERIFIED', undefined, { email: user.email });
  }

  const tokens = await createSession(user, meta);
  return { user: toPublicUser(user), tokens };
}

export async function refresh(rawRefreshToken: string): Promise<AuthResult> {
  const found = await repo.findSessionWithUser(hashOpaqueToken(rawRefreshToken));

  if (!found) {
    throw new ApiError('UNAUTHORIZED', 'Sesi tidak valid. Silakan masuk kembali.');
  }

  if (found.session.expiresAt.getTime() <= Date.now()) {
    await repo.revokeSession(found.session.id);
    throw new ApiError('UNAUTHORIZED', 'Sesi sudah kedaluwarsa. Silakan masuk kembali.');
  }

  if (found.user.deletedAt) {
    await repo.revokeSession(found.session.id);
    throw new ApiError('UNAUTHORIZED');
  }

  // Rotation: the old refresh token stops working immediately.
  const nextRefreshToken = generateOpaqueToken();
  await repo.rotateSession({
    sessionId: found.session.id,
    refreshTokenHash: hashOpaqueToken(nextRefreshToken),
    expiresAt: addSeconds(new Date(), REFRESH_TOKEN_TTL_SECONDS),
  });

  const accessToken = await signAccessToken(
    {
      sub: found.user.id,
      role: found.user.role,
      verified: found.user.emailVerifiedAt !== null,
    },
    ACCESS_TOKEN_TTL_SECONDS,
  );

  return {
    user: toPublicUser(found.user),
    tokens: { accessToken, refreshToken: nextRefreshToken },
  };
}

export async function logout(rawRefreshToken: string | undefined): Promise<void> {
  if (!rawRefreshToken) return;
  await repo.revokeSessionByHash(hashOpaqueToken(rawRefreshToken));
}

export async function getMe(userId: string): Promise<PublicUser> {
  const user = await repo.findUserById(userId);
  if (!user) throw new ApiError('UNAUTHORIZED');
  return toPublicUser(user);
}

/* -------------------------------------------------------------------------- */
/* Email verification                                                         */
/* -------------------------------------------------------------------------- */

export async function verifyEmail(rawToken: string): Promise<{ user: PublicUser }> {
  const row = await repo.findVerificationToken(hashOpaqueToken(rawToken));

  if (!row) throw new ApiError('INVALID_TOKEN');
  if (row.consumedAt) {
    throw new ApiError('INVALID_TOKEN', 'Tautan ini sudah pernah dipakai.');
  }
  if (row.expiresAt.getTime() <= Date.now()) {
    throw new ApiError('TOKEN_EXPIRED');
  }

  const user = await repo.findUserById(row.userId);
  if (!user) throw new ApiError('INVALID_TOKEN');

  await repo.consumeVerificationToken(row.id);
  const updated = await repo.markEmailVerified(user.id);

  return { user: toPublicUser(updated ?? user) };
}

export async function resendVerification(email: string): Promise<EmailDispatchResult> {
  const user = await repo.findUserByEmail(email);

  // Generic response: never reveal whether the address exists or is verified.
  if (!user || user.emailVerifiedAt) {
    return { sent: true, devUrl: null };
  }

  enforceCooldown(await repo.latestVerificationTokenAt(user.id));

  const url = await issueVerification(user);
  return { sent: true, devUrl: devUrl(url) };
}

/* -------------------------------------------------------------------------- */
/* Password reset                                                             */
/* -------------------------------------------------------------------------- */

export async function requestPasswordReset(email: string): Promise<EmailDispatchResult> {
  const user = await repo.findUserByEmail(email);

  if (!user) {
    return { sent: true, devUrl: null };
  }

  enforceCooldown(await repo.latestPasswordResetTokenAt(user.id));

  await repo.invalidatePasswordResetTokens(user.id);

  const token = generateOpaqueToken();
  await repo.insertPasswordResetToken({
    userId: user.id,
    tokenHash: hashOpaqueToken(token),
    expiresAt: addSeconds(new Date(), PASSWORD_RESET_TOKEN_TTL_SECONDS),
  });

  const url = absoluteUrl(`/reset-password/${token}`);
  const emailMessage = passwordResetEmail({ name: user.name, url });

  try {
    await sendEmail({ to: user.email, ...emailMessage });
  } catch (error) {
    console.error('[auth] failed to send password reset email:', error);
  }

  return { sent: true, devUrl: devUrl(url) };
}

export async function resetPassword(input: {
  token: string;
  password: string;
}): Promise<{ success: true }> {
  const row = await repo.findPasswordResetToken(hashOpaqueToken(input.token));

  if (!row) throw new ApiError('INVALID_TOKEN');
  if (row.consumedAt) {
    throw new ApiError('INVALID_TOKEN', 'Tautan ini sudah pernah dipakai.');
  }
  if (row.expiresAt.getTime() <= Date.now()) {
    throw new ApiError('TOKEN_EXPIRED');
  }

  const passwordHash = await hashPassword(input.password);

  await repo.consumePasswordResetToken(row.id);
  await repo.updateUserPassword(row.userId, passwordHash);

  // A reset must invalidate every existing session, on every device.
  await repo.revokeAllSessions(row.userId);

  return { success: true };
}

export async function changePassword(
  userId: string,
  input: { currentPassword: string; password: string },
  meta: RequestMeta,
): Promise<AuthResult> {
  const user = await repo.findUserById(userId);
  if (!user) throw new ApiError('UNAUTHORIZED');

  const valid = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!valid) throw new ApiError('INVALID_CREDENTIALS', 'Password saat ini salah.');

  const passwordHash = await hashPassword(input.password);
  await repo.updateUserPassword(userId, passwordHash);
  await repo.revokeAllSessions(userId);

  // Keep the current device signed in with a brand new session.
  const tokens = await createSession(user, meta);
  return { user: toPublicUser(user), tokens };
}
