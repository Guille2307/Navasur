import { isIP } from 'node:net';
import { assertStripeConfig } from '../payments/stripe-mode.js';

type Environment = Record<string, unknown>;

function parseBoolean(value: unknown, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return String(value).toLowerCase() === 'true';
}

function parseOrigins(value: unknown, nodeEnv: string): string[] {
  const raw = String(value ?? (nodeEnv === 'development' ? 'http://localhost:4200' : ''));
  return raw.split(',').map((origin) => origin.trim()).filter(Boolean);
}

function validateR2Endpoint(value: string): void {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error('R2_ENDPOINT must be an HTTPS origin without credentials or a path.');
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('R2_ENDPOINT must')) throw error;
    throw new Error('R2_ENDPOINT must be a valid HTTPS URL.');
  }
}

function validateR2Bucket(value: string): void {
  if (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(value)) {
    throw new Error('R2_BUCKET must be a valid lowercase bucket name.');
  }
}

export function validateEnvironment(config: Environment): Environment {
  const nodeEnv = String(config.NODE_ENV ?? 'development');
  const port = Number(config.PORT ?? 3001);
  const origins = parseOrigins(config.CORS_ORIGINS, nodeEnv);
  const publicWebUrl = String(config.PUBLIC_WEB_URL ?? (nodeEnv === 'development' ? 'http://localhost:4200' : ''));
  const databaseUrl = String(config.DATABASE_URL ?? '');
  const stripeSecretKey = String(config.STRIPE_SECRET_KEY ?? '').trim();
  const stripeWebhookSecret = String(config.STRIPE_WEBHOOK_SECRET ?? '').trim();
  const requireStripeConfig = parseBoolean(config.REQUIRE_STRIPE_CONFIG, false);
  const r2Endpoint = String(config.R2_ENDPOINT ?? '');
  const r2Bucket = String(config.R2_BUCKET ?? '');
  const r2AccessKeyId = String(config.R2_ACCESS_KEY_ID ?? '');
  const r2SecretAccessKey = String(config.R2_SECRET_ACCESS_KEY ?? '');
  const r2Region = String(config.R2_REGION ?? 'auto');
  const requireStorageConfig = parseBoolean(config.REQUIRE_STORAGE_CONFIG, false);
  const storageAdminApiKey = String(config.STORAGE_ADMIN_API_KEY ?? '');
  const superuserEmail = String(config.SUPERUSER_EMAIL ?? '').trim();
  const superuserPassword = String(config.SUPERUSER_PASSWORD ?? '');
  const resendApiKey = String(config.RESEND_API_KEY ?? '').trim();
  const mailFrom = String(config.MAIL_FROM ?? '').trim();
  const emailVerificationRequired = parseBoolean(config.EMAIL_VERIFICATION_REQUIRED, true);
  const mailProvider = String(config.MAIL_PROVIDER ?? (resendApiKey ? 'resend' : 'log')).trim().toLowerCase();
  const r2Values = [r2Endpoint, r2Bucket, r2AccessKeyId, r2SecretAccessKey];
  const configuredR2Values = r2Values.filter(Boolean).length;

  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be a valid TCP port.');
  if (nodeEnv === 'production' && origins.length === 0) throw new Error('CORS_ORIGINS must be configured in production.');
  if (nodeEnv === 'production' && !databaseUrl) throw new Error('DATABASE_URL must be configured in production.');
  if (nodeEnv === 'production' && !/^https:\/\//i.test(publicWebUrl)) throw new Error('PUBLIC_WEB_URL must use HTTPS in production.');
  // Claves live solo en production; production con REQUIRE_STRIPE_CONFIG=true exige live (stripe-mode.ts).
  assertStripeConfig({ nodeEnv, secretKey: stripeSecretKey, webhookSecret: stripeWebhookSecret, requireStripeConfig });
  if (configuredR2Values > 0 && configuredR2Values < r2Values.length) throw new Error('R2_ENDPOINT, R2_BUCKET, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY must be configured together.');
  if (r2Endpoint) validateR2Endpoint(r2Endpoint);
  if (r2Bucket) validateR2Bucket(r2Bucket);
  if (requireStorageConfig && configuredR2Values !== r2Values.length) throw new Error('R2 storage secrets are required when REQUIRE_STORAGE_CONFIG=true.');
  if (storageAdminApiKey && storageAdminApiKey.length < 32) throw new Error('STORAGE_ADMIN_API_KEY must contain at least 32 characters.');

  if (Boolean(superuserEmail) !== Boolean(superuserPassword)) throw new Error('SUPERUSER_EMAIL and SUPERUSER_PASSWORD must be configured together.');
  if (superuserEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(superuserEmail)) throw new Error('SUPERUSER_EMAIL must be a valid email.');
  if (superuserPassword && superuserPassword.length < 12) throw new Error('SUPERUSER_PASSWORD must contain at least 12 characters.');

  // Parche temporal (auth/email-verification.ts): nunca en production ni con dinero real.
  if (!emailVerificationRequired && nodeEnv === 'production') throw new Error('EMAIL_VERIFICATION_REQUIRED=false is not allowed in production.');
  if (!emailVerificationRequired && /^(sk|rk)_live_/.test(stripeSecretKey)) throw new Error('EMAIL_VERIFICATION_REQUIRED=false is not allowed with live Stripe keys.');

  if (!['log', 'resend'].includes(mailProvider)) throw new Error('MAIL_PROVIDER must be "log" or "resend".');
  if (mailProvider === 'resend' && (!resendApiKey || !mailFrom)) throw new Error('RESEND_API_KEY and MAIL_FROM are required when MAIL_PROVIDER=resend.');
  if (resendApiKey && !/^re_[A-Za-z0-9_]+$/.test(resendApiKey)) throw new Error('RESEND_API_KEY does not look like a Resend API key.');
  if (mailFrom && !/^([^<>@]+<[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>|[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+)$/.test(mailFrom)) throw new Error('MAIL_FROM must be an email or "Name <email>".');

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
    R2_ENDPOINT: r2Endpoint,
    R2_BUCKET: r2Bucket,
    R2_ACCESS_KEY_ID: r2AccessKeyId,
    R2_SECRET_ACCESS_KEY: r2SecretAccessKey,
    R2_REGION: r2Region,
    REQUIRE_STORAGE_CONFIG: requireStorageConfig,
    STORAGE_ADMIN_API_KEY: storageAdminApiKey,
    SUPERUSER_EMAIL: superuserEmail,
    SUPERUSER_PASSWORD: superuserPassword,
    MAIL_PROVIDER: mailProvider,
    RESEND_API_KEY: resendApiKey,
    MAIL_FROM: mailFrom,
    EMAIL_VERIFICATION_REQUIRED: emailVerificationRequired,
  };
}
