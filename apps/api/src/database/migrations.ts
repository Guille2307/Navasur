/**
 * Migraciones versionadas. Se aplican en orden al arrancar la API, dentro de una
 * transacción y con un advisory lock, y se registran en schema_migrations.
 * Nunca edites una migración ya publicada: añade una nueva.
 */
export interface Migration { id: string; sql: string; }

export const MIGRATIONS: Migration[] = [
  {
    id: '2026-12-17-001-users-and-sessions',
    sql: `
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        email TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'superuser')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email));

      CREATE TABLE IF NOT EXISTS user_sessions (
        token_hash TEXT PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS user_sessions_user_idx ON user_sessions(user_id);
      CREATE INDEX IF NOT EXISTS user_sessions_expires_idx ON user_sessions(expires_at);
    `,
  },
  {
    id: '2026-12-17-002-account-addresses-favorites-orders',
    sql: `
      CREATE TABLE IF NOT EXISTS user_addresses (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        kind TEXT NOT NULL CHECK (kind IN ('billing', 'shipping')),
        is_default BOOLEAN NOT NULL DEFAULT TRUE,
        full_name TEXT NOT NULL,
        tax_id TEXT NOT NULL DEFAULT '',
        line1 TEXT NOT NULL,
        line2 TEXT NOT NULL DEFAULT '',
        postal_code TEXT NOT NULL,
        city TEXT NOT NULL,
        province TEXT NOT NULL,
        country CHAR(2) NOT NULL DEFAULT 'ES',
        phone TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS user_addresses_user_idx ON user_addresses(user_id);
      -- Varias direcciones por tipo permitidas; solo una predeterminada por tipo.
      CREATE UNIQUE INDEX IF NOT EXISTS user_addresses_default_idx ON user_addresses(user_id, kind) WHERE is_default;

      CREATE TABLE IF NOT EXISTS user_favorite_recipes (
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipe_slug TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, recipe_slug)
      );

      ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE SET NULL;
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address JSONB;
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS billing_address JSONB;
      CREATE INDEX IF NOT EXISTS orders_user_idx ON orders(user_id, created_at DESC);
    `,
  },
  {
    id: '2026-12-17-003-email-verification-and-password-reset',
    sql: `
      -- NULL = email sin verificar. Las cuentas existentes quedan sin verificar a propósito.
      ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;

      -- Tokens de un solo uso enviados por correo. Solo se guarda el SHA-256 del token.
      CREATE TABLE IF NOT EXISTS user_tokens (
        token_hash TEXT PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        purpose TEXT NOT NULL CHECK (purpose IN ('verify_email', 'reset_password')),
        expires_at TIMESTAMPTZ NOT NULL,
        used_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS user_tokens_user_idx ON user_tokens(user_id, purpose);
      CREATE INDEX IF NOT EXISTS user_tokens_expires_idx ON user_tokens(expires_at);
    `,
  },
  {
    // Limpieza autorizada por el responsable (2026-12-17): borra el usuario de prueba que quedó
    // en la base de development (prueba.dev.<algo>@example.com) con sus datos. Solo actúa si hay
    // exactamente una coincidencia con rol user; si no, no toca nada y lo deja en el log.
    // example.com es un dominio reservado: en production no hay cuentas así y no hace nada.
    id: '2026-12-17-004-remove-development-test-user',
    sql: `
      DO $$
      DECLARE
        matches INTEGER;
        target RECORD;
      BEGIN
        SELECT COUNT(*) INTO matches FROM users WHERE email ~* '^prueba\\.dev\\.[^@]+@example\\.com$';
        IF matches <> 1 THEN
          RAISE NOTICE 'Limpieza usuario de prueba: % coincidencias, no se borra nada.', matches;
          RETURN;
        END IF;
        SELECT id, email, role INTO target FROM users WHERE email ~* '^prueba\\.dev\\.[^@]+@example\\.com$';
        IF target.role <> 'user' THEN
          RAISE NOTICE 'Limpieza usuario de prueba: % no tiene rol user, no se borra.', target.email;
          RETURN;
        END IF;
        DELETE FROM orders WHERE user_id = target.id;
        DELETE FROM users WHERE id = target.id;
        RAISE NOTICE 'Limpieza usuario de prueba: borrado % con sus sesiones, direcciones, favoritos, enlaces y pedidos.', target.email;
      END $$;
    `,
  },
  {
    // Stripe de prueba (ADR-0009): estado «cancelled», fecha de pago y registro de eventos
    // de Stripe ya procesados para que los reenvíos del webhook sean inocuos.
    id: '2026-12-17-005-stripe-orders',
    sql: `
      ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
      ALTER TABLE orders ADD CONSTRAINT orders_status_check
        CHECK (status IN ('pending', 'processing', 'paid', 'failed', 'cancelled', 'expired', 'payment_session_failed'));
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;

      CREATE TABLE IF NOT EXISTS stripe_events (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        order_id TEXT,
        received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS stripe_events_order_idx ON stripe_events(order_id);
    `,
  },
];
