import { describe, expect, it } from 'vitest';
import { canTransition, ORDER_STATUSES, orderReference, statusForCheckoutEvent } from './order-status.js';

describe('order status', () => {
  it('maps Stripe Checkout events to order states', () => {
    expect(statusForCheckoutEvent('checkout.session.completed', 'paid')).toBe('paid');
    expect(statusForCheckoutEvent('checkout.session.completed', 'unpaid')).toBe('processing');
    expect(statusForCheckoutEvent('checkout.session.async_payment_succeeded', 'paid')).toBe('paid');
    expect(statusForCheckoutEvent('checkout.session.async_payment_failed', 'unpaid')).toBe('failed');
    expect(statusForCheckoutEvent('checkout.session.expired', 'unpaid')).toBe('cancelled');
    expect(statusForCheckoutEvent('payment_intent.created', null)).toBeNull();
  });

  it('never moves a paid order backwards', () => {
    for (const status of ORDER_STATUSES) expect(canTransition('paid', status)).toBe(false);
  });

  it('allows the normal paths', () => {
    expect(canTransition('pending', 'paid')).toBe(true);
    expect(canTransition('pending', 'processing')).toBe(true);
    expect(canTransition('processing', 'paid')).toBe(true);
    expect(canTransition('processing', 'failed')).toBe(true);
    expect(canTransition('pending', 'cancelled')).toBe(true);
    expect(canTransition('processing', 'cancelled')).toBe(false);
  });

  it('builds a short public reference', () => {
    expect(orderReference('3f2a9c1e-0000-4000-8000-000000000000')).toBe('NS-3F2A9C1E');
  });
});
