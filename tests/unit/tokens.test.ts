import { beforeAll, describe, expect, it } from 'vitest';
import { generateOpaqueToken, hashOpaqueToken } from '@/server/modules/auth/tokens';

beforeAll(() => {
  process.env.JWT_REFRESH_PEPPER = 'test-pepper-that-is-long-enough-for-validation-1234';
});

describe('opaque tokens', () => {
  it('generates unique, URL-safe tokens', () => {
    const first = generateOpaqueToken();
    const second = generateOpaqueToken();

    expect(first).not.toBe(second);
    expect(first).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(first.length).toBeGreaterThanOrEqual(40);
  });

  it('hashes deterministically', () => {
    const token = generateOpaqueToken();
    expect(hashOpaqueToken(token)).toBe(hashOpaqueToken(token));
  });

  it('produces a hex sha-256 digest', () => {
    expect(hashOpaqueToken('sample')).toMatch(/^[0-9a-f]{64}$/);
  });

  it('never returns the raw token as the stored value', () => {
    const token = generateOpaqueToken();
    expect(hashOpaqueToken(token)).not.toContain(token);
  });

  it('changes the digest when the pepper changes', () => {
    const token = generateOpaqueToken();
    const before = hashOpaqueToken(token);

    process.env.JWT_REFRESH_PEPPER = 'a-different-pepper-that-is-also-long-enough-5678';
    const after = hashOpaqueToken(token);

    process.env.JWT_REFRESH_PEPPER = 'test-pepper-that-is-long-enough-for-validation-1234';

    expect(before).not.toBe(after);
  });
});
