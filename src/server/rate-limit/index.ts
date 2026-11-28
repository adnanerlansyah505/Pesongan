/**
 * Rate limiting.
 *
 * The default implementation is in-memory, which is enough for local
 * development and single-instance deployments. In a multi-instance deployment
 * swap `limiter` for the Upstash adapter — the interface is the only contract
 * the rest of the app depends on.
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  /** Unix epoch milliseconds at which the window resets. */
  resetAt: number;
}

export interface RateLimiter {
  hit(key: string, limit: number, windowMs: number): Promise<RateLimitResult>;
  reset(key: string): Promise<void>;
}

class MemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, number[]>();
  private readonly maxKeys = 10_000;

  async hit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - windowMs;

    const timestamps = (this.buckets.get(key) ?? []).filter((ts) => ts > windowStart);

    if (timestamps.length >= limit) {
      this.buckets.set(key, timestamps);
      const oldest = timestamps[0] ?? now;
      return { allowed: false, remaining: 0, resetAt: oldest + windowMs };
    }

    timestamps.push(now);
    this.buckets.set(key, timestamps);

    if (this.buckets.size > this.maxKeys) this.sweep(now);

    return {
      allowed: true,
      remaining: Math.max(0, limit - timestamps.length),
      resetAt: now + windowMs,
    };
  }

  async reset(key: string): Promise<void> {
    this.buckets.delete(key);
  }

  private sweep(now: number): void {
    for (const [key, timestamps] of this.buckets) {
      if (timestamps.length === 0 || timestamps[timestamps.length - 1] < now - 60 * 60 * 1000) {
        this.buckets.delete(key);
      }
    }
  }
}

export const limiter: RateLimiter = new MemoryRateLimiter();
