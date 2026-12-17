import { orderReference } from '../payments/order-status.js';
import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database.service.js';
import { AuthenticatedUser } from '../auth/auth.constants.js';
import { toPublicUser } from '../auth/auth.service.js';
import { AddressDto, AddressKind, UpdateProfileDto } from './dto/account.dto.js';

export interface Address {
  id: string; kind: AddressKind; isDefault: boolean; fullName: string; taxId: string; line1: string; line2: string;
  postalCode: string; city: string; province: string; country: string; phone: string;
}

interface AddressRow {
  id: string; kind: AddressKind; is_default: boolean; full_name: string; tax_id: string; line1: string; line2: string;
  postal_code: string; city: string; province: string; country: string; phone: string;
}

const ADDRESS_COLUMNS = 'id, kind, is_default, full_name, tax_id, line1, line2, postal_code, city, province, country, phone';

function toAddress(row: AddressRow): Address {
  return {
    id: row.id, kind: row.kind, isDefault: row.is_default, fullName: row.full_name, taxId: row.tax_id, line1: row.line1,
    line2: row.line2, postalCode: row.postal_code, city: row.city, province: row.province, country: row.country.trim(), phone: row.phone,
  };
}

@Injectable()
export class AccountService {
  constructor(private readonly database: DatabaseService) {}

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<AuthenticatedUser> {
    const { rows } = await this.database.query(
      `UPDATE users SET name = $1, phone = $2, updated_at = NOW() WHERE id = $3 RETURNING id, email, name, phone, role, email_verified_at`,
      [dto.name, dto.phone ?? '', userId],
    );
    return toPublicUser(rows[0] as Parameters<typeof toPublicUser>[0]);
  }

  async listAddresses(userId: string): Promise<Address[]> {
    const { rows } = await this.database.query<AddressRow>(
      `SELECT ${ADDRESS_COLUMNS} FROM user_addresses WHERE user_id = $1 ORDER BY kind, is_default DESC, created_at`,
      [userId],
    );
    return rows.map(toAddress);
  }

  async getDefaultAddress(userId: string, kind: AddressKind): Promise<Address | null> {
    const { rows } = await this.database.query<AddressRow>(
      `SELECT ${ADDRESS_COLUMNS} FROM user_addresses WHERE user_id = $1 AND kind = $2 AND is_default`,
      [userId, kind],
    );
    return rows[0] ? toAddress(rows[0]) : null;
  }

  /** Crea o actualiza la dirección predeterminada de un tipo (facturación o envío). */
  async saveDefaultAddress(userId: string, kind: AddressKind, dto: AddressDto): Promise<Address> {
    const values = [dto.fullName, dto.taxId ?? '', dto.line1, dto.line2 ?? '', dto.postalCode, dto.city, dto.province, dto.country ?? 'ES', dto.phone ?? ''];
    const { rows } = await this.database.query<AddressRow>(
      `INSERT INTO user_addresses (id, user_id, kind, is_default, full_name, tax_id, line1, line2, postal_code, city, province, country, phone)
       VALUES ($1, $2, $3, TRUE, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       ON CONFLICT (user_id, kind) WHERE is_default DO UPDATE SET
         full_name = EXCLUDED.full_name, tax_id = EXCLUDED.tax_id, line1 = EXCLUDED.line1, line2 = EXCLUDED.line2,
         postal_code = EXCLUDED.postal_code, city = EXCLUDED.city, province = EXCLUDED.province,
         country = EXCLUDED.country, phone = EXCLUDED.phone, updated_at = NOW()
       RETURNING ${ADDRESS_COLUMNS}`,
      [randomUUID(), userId, kind, ...values],
    );
    return toAddress(rows[0]);
  }

  async listFavoriteRecipes(userId: string): Promise<string[]> {
    const { rows } = await this.database.query<{ recipe_slug: string }>(
      'SELECT recipe_slug FROM user_favorite_recipes WHERE user_id = $1 ORDER BY created_at DESC',
      [userId],
    );
    return rows.map((row) => row.recipe_slug);
  }

  async addFavoriteRecipe(userId: string, slug: string): Promise<void> {
    const count = await this.database.query<{ total: string }>('SELECT COUNT(*) AS total FROM user_favorite_recipes WHERE user_id = $1', [userId]);
    if (Number(count.rows[0]?.total ?? 0) >= 200) return;
    await this.database.query(
      'INSERT INTO user_favorite_recipes (user_id, recipe_slug) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [userId, slug],
    );
  }

  async removeFavoriteRecipe(userId: string, slug: string): Promise<void> {
    await this.database.query('DELETE FROM user_favorite_recipes WHERE user_id = $1 AND recipe_slug = $2', [userId, slug]);
  }

  async listOrders(userId: string) {
    const { rows } = await this.database.query<{ id: string; status: string; currency: string; amount_total_cents: number; created_at: Date; items: string }>(
      `SELECT id, status, currency, amount_total_cents, created_at,
              COALESCE((SELECT SUM((line->>'quantity')::int) FROM jsonb_array_elements(line_items) AS line), 0) AS items
       FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [userId],
    );
    return rows.map((row) => ({
      id: row.id, reference: orderReference(row.id), status: row.status, currency: row.currency.trim(),
      totalCents: Number(row.amount_total_cents), itemCount: Number(row.items), createdAt: row.created_at.toISOString(),
    }));
  }
}
