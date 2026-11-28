import { describe, expect, it } from 'vitest';
import { distanceMeters, isWithinIndonesia, PILOT_CENTER } from '@/platform/map';

describe('map distance', () => {
  it('measures zero distance for the same point', () => {
    expect(distanceMeters(PILOT_CENTER, PILOT_CENTER)).toBeCloseTo(0, 6);
  });

  it('measures a short walk from the pilot centre', () => {
    const near = { latitude: PILOT_CENTER.latitude + 0.005, longitude: PILOT_CENTER.longitude };
    expect(distanceMeters(PILOT_CENTER, near)).toBeGreaterThan(500);
    expect(distanceMeters(PILOT_CENTER, near)).toBeLessThan(600);
  });
});

describe('Indonesia bounds', () => {
  it('accepts Karanganyar', () => {
    expect(isWithinIndonesia({ latitude: -7.6103, longitude: 110.9038 })).toBe(true);
  });

  it('rejects an IP-based fallback far outside Indonesia', () => {
    expect(isWithinIndonesia({ latitude: 37.7749, longitude: -122.4194 })).toBe(false);
  });
});
