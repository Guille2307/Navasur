import { describe, expect, it } from 'vitest';
import { validateEnvironment } from '../config/env.validation.js';
import { assertStripeConfig, stripeModeFor } from './stripe-mode.js';

const base = { nodeEnv: 'development', secretKey: '', webhookSecret: '', requireStripeConfig: false };

describe('Stripe configuration', () => {
  it('detects the mode from standard and restricted keys', () => {
    expect(stripeModeFor('')).toBe('disabled');
    expect(stripeModeFor('sk_test_abc123')).toBe('test');
    expect(stripeModeFor('rk_test_abc123')).toBe('test');
    expect(stripeModeFor('sk_live_abc123')).toBe('live');
    expect(() => stripeModeFor('pk_test_abc123')).toThrow(/does not look like/);
  });

  it('refuses live keys outside production', () => {
    expect(() => assertStripeConfig({ ...base, secretKey: 'sk_live_abc123' })).toThrow(/not allowed outside production/);
    expect(() => assertStripeConfig({ ...base, secretKey: 'rk_live_abc123', nodeEnv: 'test' })).toThrow(/not allowed outside production/);
    expect(() => validateEnvironment({ NODE_ENV: 'development', STRIPE_SECRET_KEY: 'sk_live_abc123' })).toThrow(/not allowed outside production/);
    expect(() => validateEnvironment({ STRIPE_SECRET_KEY: 'sk_live_abc123' })).toThrow(/not allowed outside production/);
  });

  it('accepts test keys in development and validates the webhook secret', () => {
    expect(assertStripeConfig({ ...base, secretKey: 'sk_test_abc123', webhookSecret: 'whsec_abc123' })).toBe('test');
    expect(() => assertStripeConfig({ ...base, secretKey: 'sk_test_abc123', webhookSecret: 'secreto' })).toThrow(/webhook secret/);
  });

  it('requires complete live configuration in production when payments are required', () => {
    const production = { ...base, nodeEnv: 'production', requireStripeConfig: true };
    expect(() => assertStripeConfig(production)).toThrow(/required/);
    expect(() => assertStripeConfig({ ...production, secretKey: 'sk_test_abc123', webhookSecret: 'whsec_abc123' })).toThrow(/live Stripe key/);
    expect(assertStripeConfig({ ...production, secretKey: 'sk_live_abc123', webhookSecret: 'whsec_abc123' })).toBe('live');
  });
});
