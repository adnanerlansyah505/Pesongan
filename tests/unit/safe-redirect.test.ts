import { describe, expect, it } from 'vitest';
import { safeRedirectPath } from '@/server/http/cookies';

describe('safeRedirectPath', () => {
  it('keeps internal paths', () => {
    expect(safeRedirectPath('/settings')).toBe('/settings');
    expect(safeRedirectPath('/dashboard?tab=map')).toBe('/dashboard?tab=map');
  });

  it('falls back when the value is missing', () => {
    expect(safeRedirectPath(null)).toBe('/dashboard');
    expect(safeRedirectPath(undefined)).toBe('/dashboard');
    expect(safeRedirectPath('')).toBe('/dashboard');
  });

  it('blocks absolute URLs', () => {
    expect(safeRedirectPath('https://evil.example')).toBe('/dashboard');
    expect(safeRedirectPath('//evil.example')).toBe('/dashboard');
    expect(safeRedirectPath('/\\evil.example')).toBe('/dashboard');
  });

  it('honours a custom fallback', () => {
    expect(safeRedirectPath('https://evil.example', '/login')).toBe('/login');
  });
});
