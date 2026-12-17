import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { describe, expect, it, vi } from 'vitest';
import { CheckoutService, EMAIL_NOT_VERIFIED } from '../checkout.service.js';
import { validateEnvironment } from '../config/env.validation.js';
import type { AuthenticatedUser } from './auth.constants.js';
import { EMAIL_VERIFICATION_DISABLED_WARNING, isEmailVerificationRequired } from './email-verification.js';

const unverified: AuthenticatedUser = { id: 'u1', email: 'ana@example.com', name: 'Ana', phone: '', role: 'user', emailVerified: false };

function checkoutFor(env: Record<string, unknown>) {
  const config = new ConfigService(validateEnvironment(env));
  const account = { getDefaultAddress: vi.fn().mockResolvedValue(null) };
  const service = new CheckoutService(
    config,
    { isConfigured: true } as never,
    {} as never,
    account as never,
    { mode: 'test' } as never,
  );
  return { service, account };
}

describe('EMAIL_VERIFICATION_REQUIRED (parche temporal)', () => {
  it('requires verified email by default', () => {
    expect(validateEnvironment({}).EMAIL_VERIFICATION_REQUIRED).toBe(true);
    expect(isEmailVerificationRequired(new ConfigService(validateEnvironment({})))).toBe(true);
    expect(isEmailVerificationRequired(new ConfigService(validateEnvironment({ EMAIL_VERIFICATION_REQUIRED: 'true' })))).toBe(true);
  });

  it('can only be disabled outside production and without live Stripe keys', () => {
    expect(validateEnvironment({ EMAIL_VERIFICATION_REQUIRED: 'false' }).EMAIL_VERIFICATION_REQUIRED).toBe(false);
    expect(validateEnvironment({ EMAIL_VERIFICATION_REQUIRED: 'false', STRIPE_SECRET_KEY: 'sk_test_abc123' }).EMAIL_VERIFICATION_REQUIRED).toBe(false);
    expect(() => validateEnvironment({
      NODE_ENV: 'production', EMAIL_VERIFICATION_REQUIRED: 'false', CORS_ORIGINS: 'https://navasur.netlify.app',
      DATABASE_URL: 'postgres://u:p@db/navasur', PUBLIC_WEB_URL: 'https://navasur.netlify.app',
    })).toThrow(/not allowed in production/);
  });

  it('blocks checkout for unverified accounts when required', async () => {
    const { service, account } = checkoutFor({});
    await expect(service.createSession({ items: [] } as never, unverified)).rejects.toThrow(new ForbiddenException(EMAIL_NOT_VERIFIED));
    expect(account.getDefaultAddress).not.toHaveBeenCalled();
  });

  it('lets unverified accounts continue to checkout when disabled, and warns at startup', async () => {
    const warn = vi.spyOn((await import('@nestjs/common')).Logger.prototype, 'warn').mockImplementation(() => undefined);
    const { service, account } = checkoutFor({ EMAIL_VERIFICATION_REQUIRED: 'false' });
    expect(warn).toHaveBeenCalledWith(EMAIL_VERIFICATION_DISABLED_WARNING);
    warn.mockRestore();
    // Pasa el control de email y llega al siguiente: la dirección de envío.
    await expect(service.createSession({ items: [] } as never, unverified)).rejects.toBeInstanceOf(BadRequestException);
    expect(account.getDefaultAddress).toHaveBeenCalledWith('u1', 'shipping');
  });
});
