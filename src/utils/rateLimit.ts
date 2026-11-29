export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface BucketRecord {
  timestamps: number[];
}

export class LoginRateLimiter {
  private readonly maxAttempts: number;
  private readonly windowMs: number;
  private readonly buckets: Map<string, BucketRecord>;

  constructor(maxAttempts = 5, windowMs = 15 * 60 * 1000) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
    this.buckets = new Map();
  }

  private prune(key: string, now: number): number[] {
    const existing = this.buckets.get(key);
    if (!existing) {
      return [];
    }
    const cutoff = now - this.windowMs;
    const valid = existing.timestamps.filter((ts) => ts > cutoff);
    if (valid.length === 0) {
      this.buckets.delete(key);
    } else {
      existing.timestamps = valid;
    }
    return valid;
  }

  check(key: string, now = Date.now()): RateLimitDecision {
    const valid = this.prune(key, now);
    if (valid.length >= this.maxAttempts) {
      const oldest = valid[0];
      const retryAfterMs = Math.max(1000, oldest + this.windowMs - now);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
      };
    }

    return {
      allowed: true,
      remaining: this.maxAttempts - valid.length,
      retryAfterSeconds: 0,
    };
  }

  recordFailure(key: string, now = Date.now()): RateLimitDecision {
    const valid = this.prune(key, now);
    valid.push(now);
    this.buckets.set(key, { timestamps: valid });
    return this.check(key, now);
  }

  reset(key: string): void {
    this.buckets.delete(key);
  }
}
