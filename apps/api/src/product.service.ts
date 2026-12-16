import { BadRequestException, Injectable } from '@nestjs/common';
import { DatabaseService } from './database.service.js';
import { SEED_PRODUCTS, SeedProduct } from './catalog.seed.js';

export interface CheckoutLine {
  productSlug: string;
  optionId: string;
  productName: string;
  optionLabel: string;
  amountCents: number;
  currency: string;
  quantity: number;
}

interface ProductRow { slug: string; name: string; eyebrow: string; short_title: string; tagline: string; description: string; image_path: string; details: string[]; ideal_for: string; }
interface OptionRow { product_slug: string; product_name: string; option_id: string; option_label: string; amount_cents: number; currency: string; unit_price: string; }

@Injectable()
export class ProductService {
  constructor(private readonly database: DatabaseService) {}

  async getProducts(): Promise<unknown[]> {
    if (!this.database.isConfigured) return this.publicProducts(SEED_PRODUCTS);
    const { rows } = await this.database.query<ProductRow>('SELECT slug, name, eyebrow, short_title, tagline, description, image_path, details, ideal_for FROM products WHERE active = TRUE ORDER BY slug');
    if (rows.length === 0) return [];
    const options = await this.database.query<OptionRow>(`SELECT product_slug, p.name AS product_name, id AS option_id, label AS option_label, amount_cents, currency, unit_price FROM product_options po JOIN products p ON p.slug = po.product_slug WHERE po.active = TRUE AND p.active = TRUE ORDER BY po.product_slug, po.id`);
    return rows.map((product) => ({
      slug: product.slug, name: product.name, eyebrow: product.eyebrow, shortTitle: product.short_title,
      tagline: product.tagline, description: product.description, image: product.image_path,
      details: product.details, idealFor: product.ideal_for,
      options: options.rows.filter((option) => option.product_slug === product.slug).map((option) => ({ id: option.option_id, label: option.option_label, price: option.amount_cents / 100, unitPrice: option.unit_price })),
    }));
  }

  async resolveCheckoutLines(items: Array<{ productSlug: string; optionId: string; quantity: number }>): Promise<CheckoutLine[]> {
    const lines: CheckoutLine[] = [];
    for (const item of items) {
      const rows = this.database.isConfigured
        ? (await this.database.query<OptionRow>(`SELECT product_slug, p.name AS product_name, po.id AS option_id, po.label AS option_label, po.amount_cents, po.currency, po.unit_price FROM product_options po JOIN products p ON p.slug = po.product_slug WHERE po.product_slug = $1 AND po.id = $2 AND po.active = TRUE AND p.active = TRUE`, [item.productSlug, item.optionId])).rows
        : this.seedOption(item.productSlug, item.optionId);
      if (rows.length !== 1) throw new BadRequestException('Uno de los productos ya no está disponible.');
      const row = rows[0];
      lines.push({ productSlug: row.product_slug, optionId: row.option_id, productName: row.product_name, optionLabel: row.option_label, amountCents: Number(row.amount_cents), currency: row.currency.toLowerCase(), quantity: item.quantity });
    }
    return lines;
  }

  private publicProducts(products: SeedProduct[]): unknown[] {
    return products.map((product) => ({
      slug: product.slug, name: product.name, eyebrow: product.eyebrow, shortTitle: product.shortTitle,
      tagline: product.tagline, description: product.description, image: product.imagePath,
      details: product.details, idealFor: product.idealFor,
      options: product.options.map((option) => ({ id: option.id, label: option.label, price: option.amountCents / 100, unitPrice: option.unitPrice })),
    }));
  }

  private seedOption(productSlug: string, optionId: string): OptionRow[] {
    const product = SEED_PRODUCTS.find((candidate) => candidate.slug === productSlug);
    const option = product?.options.find((candidate) => candidate.id === optionId);
    return option && product ? [{ product_slug: product.slug, product_name: product.name, option_id: option.id, option_label: option.label, amount_cents: option.amountCents, currency: 'eur', unit_price: option.unitPrice }] : [];
  }
}
