import { describe, expect, it } from 'vitest';
import { passwordSchema, registerSchema } from '@/shared/schemas/auth';

const validRegistration = {
  name: 'Rina',
  email: 'Rina@Example.com',
  password: 'Password123',
  confirmPassword: 'Password123',
  role: 'customer' as const,
  acceptTerms: true,
};

describe('passwordSchema', () => {
  it('accepts a password with a letter and a digit of sufficient length', () => {
    expect(passwordSchema.safeParse('Password123').success).toBe(true);
  });

  it('rejects short passwords', () => {
    const result = passwordSchema.safeParse('Pw123');
    expect(result.success).toBe(false);
  });

  it('rejects passwords without a digit', () => {
    expect(passwordSchema.safeParse('onlyletters').success).toBe(false);
  });

  it('rejects passwords without a letter', () => {
    expect(passwordSchema.safeParse('12345678').success).toBe(false);
  });

  it('rejects passwords longer than the bcrypt limit', () => {
    expect(passwordSchema.safeParse(`${'a'.repeat(72)}1`).success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('lowercases and trims the email', () => {
    const result = registerSchema.safeParse({ ...validRegistration, email: '  Rina@Example.COM ' });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe('rina@example.com');
  });

  it('rejects mismatched password confirmation', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      confirmPassword: 'Password124',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('confirmPassword'))).toBe(
        true,
      );
    }
  });

  it('requires accepting the terms', () => {
    const result = registerSchema.safeParse({ ...validRegistration, acceptTerms: false });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid email address', () => {
    expect(registerSchema.safeParse({ ...validRegistration, email: 'not-an-email' }).success).toBe(
      false,
    );
  });
});
