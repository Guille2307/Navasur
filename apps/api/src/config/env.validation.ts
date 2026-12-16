import { isIP } from 'node:net';

type Environment = Record<string, unknown>;

function parseBoolean(value: unknown, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return String(value).toLowerCase() === 'true';
}

function parseOrigins(value: unknown, nodeEnv: string): string[] {
  const raw = String(value ?? (nodeEnv === 'development' ? 'http://localhost:4200' : ''));
  return raw.split(',').map((origin) => origin.trim()).filter(Boolean);
}

export function validateEnvironment(config: Environment): Environment {
  const nodeEnv = String(config.NODE_ENV ?? 'development');
  const port = Number(config.PORT ?? 3001);
  const origins = parseOrigins(config.CORS_ORIGINS, nodeEnv);
  const publicWebUrl = String(config.PUBLIC_WEB_URL ?? (nodeEnv === 'development' ? 'http://localhost:4200' : ''));
  const databaseUrl = String(config.DATABASE_URL ?? '');
  const stripeSecretKey = String(config.STRIPE_SECRET_KEY ?? '');
  const stripeWebhookSecret = String(config.STRIPE_WEBHOOK_SECRET ?? '');
  const requireStripeConfig = parseBoolean(config.REQUIRE_STRIPE_CONFIG, false);

  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be a valid TCP port.');
  if (nodeEnv === 'production' && origins.length === 0) throw new Error('CORS_ORIGINS must be configured in production.');
  if (nodeEnv === 'production' && !databaseUrl) throw new Error('DATABASE_URL must be configured in production.');
  if (nodeEnv === 'production' && !/^https:\/\//i.test(publicWebUrl)) throw new Error('PUBLIC_WEB_URL must use HTTPS in production.');
  if (stripeSecretKey && !/^sk_(test|live)_/.test(stripeSecretKey)) throw new Error('STRIPE_SECRET_KEY does not look like a Stripe secret key.');
  if (stripeWebhookSecret && !/^whsec_/.test(stripeWebhookSecret)) throw new Error('STRIPE_WEBHOOK_SECRET does not look like a Stripe webhook secret.');
  if (nodeEnv === 'production' && requireStripeConfig && (!stripeSecretKey || !stripeWebhookSecret)) throw new Error('Stripe secrets are required when REQUIRE_STRIPE_CONFIG=true.');

  if (publicWebUrl) {
    try {
      const url = new URL(publicWebUrl);
      if (url.username || url.password || isIP(url.hostname)) throw new Error('PUBLIC_WEB_URL must be a public origin without credentials.');
    } catch (error) {
      if (error instanceof Error && error.message.includes('PUBLIC_WEB_URL must')) throw error;
      throw new Error('PUBLIC_WEB_URL must be a valid URL.');
    }
  }

  return {
    ...config,
    NODE_ENV: nodeEnv,
    PORT: port,
    CORS_ORIGINS: origins,
    PUBLIC_WEB_URL: publicWebUrl,
    DATABASE_URL: databaseUrl,
    DATABASE_SSL: parseBoolean(config.DATABASE_SSL, nodeEnv === 'production'),
    DATABASE_SSL_CA: String(config.DATABASE_SSL_CA ?? ''),
    STRIPE_SECRET_KEY: stripeSecretKey,
    STRIPE_WEBHOOK_SECRET: stripeWebhookSecret,
    REQUIRE_STRIPE_CONFIG: requireStripeConfig,
  };
}
