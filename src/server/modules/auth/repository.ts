import { and, desc, eq, isNull, sql } from 'drizzle-orm';
import { getDb } from '@/server/db/client';
import {
  passwordResetTokens,
  sessions,
  users,
  verificationTokens,
  type UserRow,
} from '@/server/db/schema';
import type { UserRole } from '@/shared/types';

/* -------------------------------------------------------------------------- */
/* Users                                                                      */
/* -------------------------------------------------------------------------- */

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const [row] = await getDb()
    .select()
    .from(users)
    .where(and(eq(users.email, email), isNull(users.deletedAt)))
    .limit(1);
  return row ?? null;
}

export async function findUserById(id: string): Promise<UserRow | null> {
  const [row] = await getDb()
    .select()
    .from(users)
    .where(and(eq(users.id, id), isNull(users.deletedAt)))
    .limit(1);
  return row ?? null;
}

export async function insertUser(input: {
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
}): Promise<UserRow> {
  const [row] = await getDb().insert(users).values(input).returning();
  return row!;
}

export async function markEmailVerified(userId: string): Promise<UserRow | null> {
  const [row] = await getDb()
    .update(users)
    .set({
      emailVerifiedAt: sql`coalesce(${users.emailVerifiedAt}, now())`,
      updatedAt: sql`now()`,
    })
    .where(eq(users.id, userId))
    .returning();
  return row ?? null;
}

export async function updateUserPassword(userId: string, passwordHash: string): Promise<void> {
  await getDb()
    .update(users)
    .set({ passwordHash, updatedAt: sql`now()` })
    .where(eq(users.id, userId));
}

/* -------------------------------------------------------------------------- */
/* Sessions                                                                   */
/* -------------------------------------------------------------------------- */

export async function insertSession(input: {
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  userAgent?: string | null;
  ip?: string | null;
}): Promise<void> {
  await getDb().insert(sessions).values(input);
}

export async function findSessionWithUser(refreshTokenHash: string) {
  const [row] = await getDb()
    .select({ session: sessions, user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.refreshTokenHash, refreshTokenHash), isNull(sessions.revokedAt)))
    .limit(1);
  return row ?? null;
}

export async function rotateSession(input: {
  sessionId: string;
  refreshTokenHash: string;
  expiresAt: Date;
}): Promise<void> {
  await getDb()
    .update(sessions)
    .set({
      refreshTokenHash: input.refreshTokenHash,
      expiresAt: input.expiresAt,
      lastUsedAt: sql`now()`,
    })
    .where(eq(sessions.id, input.sessionId));
}

export async function revokeSession(sessionId: string): Promise<void> {
  await getDb()
    .update(sessions)
    .set({ revokedAt: sql`now()` })
    .where(and(eq(sessions.id, sessionId), isNull(sessions.revokedAt)));
}

export async function revokeSessionByHash(refreshTokenHash: string): Promise<void> {
  await getDb()
    .update(sessions)
    .set({ revokedAt: sql`now()` })
    .where(and(eq(sessions.refreshTokenHash, refreshTokenHash), isNull(sessions.revokedAt)));
}

export async function revokeAllSessions(userId: string): Promise<void> {
  await getDb()
    .update(sessions)
    .set({ revokedAt: sql`now()` })
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)));
}

/* -------------------------------------------------------------------------- */
/* Verification tokens                                                        */
/* -------------------------------------------------------------------------- */

export async function invalidateVerificationTokens(userId: string): Promise<void> {
  await getDb()
    .update(verificationTokens)
    .set({ consumedAt: sql`now()` })
    .where(and(eq(verificationTokens.userId, userId), isNull(verificationTokens.consumedAt)));
}

export async function insertVerificationToken(input: {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}): Promise<void> {
  await getDb().insert(verificationTokens).values(input);
}

export async function findVerificationToken(tokenHash: string) {
  const [row] = await getDb()
    .select()
    .from(verificationTokens)
    .where(eq(verificationTokens.tokenHash, tokenHash))
    .limit(1);
  return row ?? null;
}

export async function consumeVerificationToken(id: string): Promise<void> {
  await getDb()
    .update(verificationTokens)
    .set({ consumedAt: sql`now()` })
    .where(and(eq(verificationTokens.id, id), isNull(verificationTokens.consumedAt)));
}

export async function latestVerificationTokenAt(userId: string): Promise<Date | null> {
  const [row] = await getDb()
    .select({ createdAt: verificationTokens.createdAt })
    .from(verificationTokens)
    .where(eq(verificationTokens.userId, userId))
    .orderBy(desc(verificationTokens.createdAt))
    .limit(1);
  return row?.createdAt ?? null;
}

/* -------------------------------------------------------------------------- */
/* Password reset tokens                                                      */
/* -------------------------------------------------------------------------- */

export async function invalidatePasswordResetTokens(userId: string): Promise<void> {
  await getDb()
    .update(passwordResetTokens)
    .set({ consumedAt: sql`now()` })
    .where(and(eq(passwordResetTokens.userId, userId), isNull(passwordResetTokens.consumedAt)));
}

export async function insertPasswordResetToken(input: {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}): Promise<void> {
  await getDb().insert(passwordResetTokens).values(input);
}

export async function findPasswordResetToken(tokenHash: string) {
  const [row] = await getDb()
    .select()
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.tokenHash, tokenHash))
    .limit(1);
  return row ?? null;
}

export async function consumePasswordResetToken(id: string): Promise<void> {
  await getDb()
    .update(passwordResetTokens)
    .set({ consumedAt: sql`now()` })
    .where(and(eq(passwordResetTokens.id, id), isNull(passwordResetTokens.consumedAt)));
}

export async function latestPasswordResetTokenAt(userId: string): Promise<Date | null> {
  const [row] = await getDb()
    .select({ createdAt: passwordResetTokens.createdAt })
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.userId, userId))
    .orderBy(desc(passwordResetTokens.createdAt))
    .limit(1);
  return row?.createdAt ?? null;
}
