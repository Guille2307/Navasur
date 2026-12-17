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
];
