import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, QueryResult, QueryResultRow } from 'pg';
import { SEED_PRODUCTS } from './catalog.seed.js';
import { MIGRATIONS, type Migration } from './database/migrations.js';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private pool: Pool | null = null;

  constructor(private readonly config: ConfigService) {}

  get isConfigured(): boolean { return this.pool !== null; }

  async onModuleInit(): Promise<void> {
    const connectionString = this.config.get<string>('DATABASE_URL');
    if (!connectionString) {
      if (this.config.get('NODE_ENV') === 'production') throw new Error('DATABASE_URL is required in production.');
      this.logger.warn('DATABASE_URL is not configured; development uses seed data without persistence.');
      return;
    }

    const sslEnabled = this.config.get<boolean>('DATABASE_SSL') ?? false;
    const sslCa = this.config.get<string>('DATABASE_SSL_CA');
    this.pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: sslEnabled ? { rejectUnauthorized: Boolean(sslCa), ...(sslCa ? { ca: sslCa } : {}) } : undefined,
    });
    this.pool.on('error', (error) => this.logger.error('Unexpected PostgreSQL pool error', error.message));
    await this.ensureSchema();
    await this.runMigrations(MIGRATIONS);
  }

  async onModuleDestroy(): Promise<void> { await this.pool?.end(); }

  async query<T extends QueryResultRow = QueryResultRow>(text: string, values: unknown[] = []): Promise<QueryResult<T>> {
    if (!this.pool) throw new Error('Database is not configured.');
    return this.pool.query<T>(text, values);
  }

  async health(): Promise<'up' | 'not-configured' | 'down'> {
    if (!this.pool) return 'not-configured';
    try { await this.pool.query('SELECT 1'); return 'up'; }
    catch (error) {
      this.logger.error('Database health check failed', error instanceof Error ? error.message : 'unknown error');
      return 'down';
    }
  }

  /** Ejecuta una función dentro de una transacción con un cliente dedicado. */
  async transaction<T>(work: (query: <R extends QueryResultRow = QueryResultRow>(text: string, values?: unknown[]) => Promise<QueryResult<R>>) => Promise<T>): Promise<T> {
    if (!this.pool) throw new Error('Database is not configured.');
    const client = await this.pool.connect();
    // Los RAISE NOTICE de las migraciones (p. ej. limpiezas de datos) quedan en los logs.
    const onNotice = (notice: { message?: string }) => this.logger.log(`PostgreSQL: ${notice.message ?? ''}`);
    client.on('notice', onNotice);
    try {
      await client.query('BEGIN');
      const result = await work((text, values = []) => client.query(text, values));
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.off('notice', onNotice);
      client.release();
    }
  }

  async runMigrations(migrations: Migration[]): Promise<string[]> {
    await this.query('CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())');
    return this.transaction(async (query) => {
      // Evita que dos réplicas apliquen migraciones a la vez.
      await query('SELECT pg_advisory_xact_lock(7461220151)');
      const { rows } = await query<{ id: string }>('SELECT id FROM schema_migrations');
      const applied = new Set(rows.map((row) => row.id));
      const newlyApplied: string[] = [];
      for (const migration of migrations) {
        if (applied.has(migration.id)) continue;
        await query(migration.sql);
        await query('INSERT INTO schema_migrations (id) VALUES ($1)', [migration.id]);
        newlyApplied.push(migration.id);
        this.logger.log(`Migration applied: ${migration.id}`);
      }
      return newlyApplied;
    });
  }

  private async ensureSchema(): Promise<void> {
    await this.query(`
      CREATE TABLE IF NOT EXISTS products (
        slug TEXT PRIMARY KEY, name TEXT NOT NULL, eyebrow TEXT NOT NULL, short_title TEXT NOT NULL,
        tagline TEXT NOT NULL, description TEXT NOT NULL, image_path TEXT NOT NULL,
        details JSONB NOT NULL DEFAULT '[]'::jsonb, ideal_for TEXT NOT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS product_options (
        id TEXT PRIMARY KEY, product_slug TEXT NOT NULL REFERENCES products(slug) ON DELETE CASCADE,
        label TEXT NOT NULL, amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
        currency CHAR(3) NOT NULL DEFAULT 'eur', unit_price TEXT NOT NULL, active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY, idempotency_key TEXT NOT NULL UNIQUE, stripe_session_id TEXT UNIQUE,
        status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'processing', 'failed', 'expired', 'payment_session_failed')),
        customer_email TEXT, currency CHAR(3) NOT NULL DEFAULT 'eur', amount_total_cents INTEGER NOT NULL CHECK (amount_total_cents > 0),
        line_items JSONB NOT NULL, stripe_payment_intent_id TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS product_options_product_slug_idx ON product_options(product_slug);
      CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
    `);

    for (const product of SEED_PRODUCTS) {
      await this.query(
        `INSERT INTO products (slug, name, eyebrow, short_title, tagline, description, image_path, details, ideal_for)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, eyebrow = EXCLUDED.eyebrow,
           short_title = EXCLUDED.short_title, tagline = EXCLUDED.tagline, description = EXCLUDED.description,
           image_path = EXCLUDED.image_path, details = EXCLUDED.details, ideal_for = EXCLUDED.ideal_for, updated_at = NOW()`,
        [product.slug, product.name, product.eyebrow, product.shortTitle, product.tagline, product.description, product.imagePath, JSON.stringify(product.details), product.idealFor],
      );
      for (const option of product.options) {
        await this.query(
          `INSERT INTO product_options (id, product_slug, label, amount_cents, unit_price)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (id) DO UPDATE SET product_slug = EXCLUDED.product_slug, label = EXCLUDED.label,
             amount_cents = EXCLUDED.amount_cents, unit_price = EXCLUDED.unit_price, updated_at = NOW()`,
          [option.id, product.slug, option.label, option.amountCents, option.unitPrice],
        );
      }
    }
  }
}
