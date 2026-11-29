import test from 'node:test';
import assert from 'node:assert/strict';
import { LoginRateLimiter } from './rateLimit.ts';

test('LoginRateLimiter allows attempts below threshold and blocks at limit', () => {
  const limiter = new LoginRateLimiter(3, 60_000);
  const key = '127.0.0.1:alice';
  const t0 = 1_000_000;

  assert.equal(limiter.check(key, t0).allowed, true);
  assert.equal(limiter.recordFailure(key, t0 + 100).remaining, 2);
  assert.equal(limiter.recordFailure(key, t0 + 200).remaining, 1);

  const atLimit = limiter.recordFailure(key, t0 + 300);
  assert.equal(atLimit.allowed, false);
  assert.equal(atLimit.remaining, 0);
  assert.ok(atLimit.retryAfterSeconds >= 59);
});

test('LoginRateLimiter resets after window expires', () => {
  const limiter = new LoginRateLimiter(2, 10_000);
  const key = '127.0.0.1:bob';
  const t0 = 5_000_000;

  limiter.recordFailure(key, t0);
  limiter.recordFailure(key, t0 + 500);
  assert.equal(limiter.check(key, t0 + 1000).allowed, false);

  const afterFirstExpires = limiter.check(key, t0 + 10_001);
  assert.equal(afterFirstExpires.allowed, true);
  assert.equal(afterFirstExpires.remaining, 1);

  const afterAllExpire = limiter.check(key, t0 + 10_501);
  assert.equal(afterAllExpire.allowed, true);
  assert.equal(afterAllExpire.remaining, 2);
});

test('LoginRateLimiter isolates keys and clears on reset', () => {
  const limiter = new LoginRateLimiter(2, 60_000);
  const t0 = 2_000_000;

  limiter.recordFailure('ip1:user1', t0);
  limiter.recordFailure('ip1:user1', t0 + 10);

  assert.equal(limiter.check('ip1:user1', t0 + 20).allowed, false);
  assert.equal(limiter.check('ip1:user2', t0 + 20).allowed, true);

  limiter.reset('ip1:user1');
  assert.equal(limiter.check('ip1:user1', t0 + 30).allowed, true);
});
