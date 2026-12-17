import { describe, expect, it } from 'vitest';
import { ActionThrottleService } from './action-throttle.service.js';

describe('ActionThrottleService', () => {
  it('allows three actions per hour and key', () => {
    let now = 1_000_000;
    const throttle = new ActionThrottleService();
    throttle.now = () => now;
    expect([1, 2, 3].map(() => throttle.consume('reset:ana@example.com'))).toEqual([true, true, true]);
    expect(throttle.consume('reset:ana@example.com')).toBe(false);
    expect(throttle.consume('reset:otra@example.com')).toBe(true);
    now += ActionThrottleService.WINDOW_MS + 1;
    expect(throttle.consume('reset:ana@example.com')).toBe(true);
  });
});
