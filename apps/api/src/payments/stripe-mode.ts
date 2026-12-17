/**
 * Modo de Stripe según la clave secreta. Se admiten claves estándar (sk_) y restringidas (rk_),
 * que son las recomendadas cuando una misma cuenta o sandbox de Stripe se comparte entre proyectos.
 */
export type StripeMode = 'test' | 'live' | 'disabled';

const STRIPE_SECRET = /^(sk|rk)_(test|live)_[A-Za-z0-9]+$/;

export function stripeModeFor(secretKey: string | undefined | null): StripeMode {
  const key = (secretKey ?? '').trim();
  if (!key) return 'disabled';
  const match = STRIPE_SECRET.exec(key);
  if (!match) throw new Error('STRIPE_SECRET_KEY does not look like a Stripe secret or restricted key.');
  return match[2] === 'live' ? 'live' : 'test';
}

/**
 * Reglas de arranque: fuera de production nunca se aceptan claves live, y production con
 * REQUIRE_STRIPE_CONFIG=true exige claves live completas.
 */
export function assertStripeConfig(options: { nodeEnv: string; secretKey: string; webhookSecret: string; requireStripeConfig: boolean }): StripeMode {
  const mode = stripeModeFor(options.secretKey);
  if (options.webhookSecret && !/^whsec_[A-Za-z0-9]+$/.test(options.webhookSecret)) throw new Error('STRIPE_WEBHOOK_SECRET does not look like a Stripe webhook secret.');
  if (mode === 'live' && options.nodeEnv !== 'production') throw new Error('Live Stripe keys are not allowed outside production. Use a test key (sk_test_ or rk_test_).');
  if (options.nodeEnv === 'production' && options.requireStripeConfig) {
    if (mode === 'disabled' || !options.webhookSecret) throw new Error('Stripe secrets are required when REQUIRE_STRIPE_CONFIG=true.');
    if (mode !== 'live') throw new Error('Production with REQUIRE_STRIPE_CONFIG=true needs a live Stripe key.');
  }
  return mode;
}
