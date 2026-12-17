import { describe, expect, it } from 'vitest';
import { LoginThrottleService } from './login-throttle.service.js';

describe('LoginThrottleService', () => {
  it('locks an email after five failures and unlocks after the lock period', () => {
    let now = 1_000_000;
    const throttle = new LoginThrottleService();
    throttle.now = () => now;
    for (let i = 0; i < 4; i += 1) throttle.registerFailure('ana@example.com');
    expect(throttle.isLocked('ana@example.com')).toBe(false);
    throttle.registerFailure('ana@example.com');
    expect(throttle.isLocked('ana@example.com')).toBe(true);
    expect(throttle.isLocked('otra@example.com')).toBe(false);
    now += LoginThrottleService.LOCK_MS + 1;
    expect(throttle.isLocked('ana@example.com')).toBe(false);
  });

  it('forgets failures after a successful login', () => {
    const throttle = new LoginThrottleService();
    for (let i = 0; i < 4; i += 1) throttle.registerFailure('ana@example.com');
    throttle.reset('ana@example.com');
    throttle.registerFailure('ana@example.com');
    expect(throttle.isLocked('ana@example.com')).toBe(false);
  });
});
