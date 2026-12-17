import { BadRequestException, ForbiddenException, Inject, Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import type Stripe from 'stripe';
import { CreateCheckoutSessionDto, CheckoutItemDto } from './dto/create-checkout-session.dto.js';
import { DatabaseService } from './database.service.js';
import { CheckoutLine, ProductService } from './product.service.js';
import { AccountService } from './account/account.service.js';
import { AuthenticatedUser } from './auth/auth.constants.js';
import { EMAIL_VERIFICATION_DISABLED_WARNING, isEmailVerificationRequired } from './auth/email-verification.js';
import { ALLOWED_FROM, OrderStatus, orderReference, statusForCheckoutEvent } from './payments/order-status.js';
import { STRIPE_GATEWAY } from './payments/stripe-gateway.js';
import type { StripeGateway } from './payments/stripe-gateway.js';

export const EMAIL_NOT_VERIFIED = 'Confirma tu correo electrónico antes de tramitar un pedido.';

/**
 * Marca de la aplicación en los metadatos de Stripe. Una misma cuenta o sandbox de Stripe puede
 * servir a varios proyectos: el webhook ignora (con 200) las sesiones que no lleven esta marca.
 */
export const STRIPE_APP_TAG = 'navasur';
export const CHECKOUT_CURRENCY = 'eur';
/** Las sesiones de Stripe Checkout caducan a la hora (mínimo permitido: 30 minutos). */
const SESSION_TTL_SECONDS = 60 * 60;

export interface OrderView {
  id: string;
  reference: string;
  status: OrderStatus;
  currency: string;
  totalCents: number;
  createdAt: string;
  lines: Array<{ productName: string; optionLabel: string; quantity: number; unitAmountCents: number }>;
}

interface OrderRow {
  id: string; status: OrderStatus; currency: string; amount_total_cents: number; created_at: Date;
  line_items: CheckoutLine[]; stripe_session_id: string | null; user_id: string | null;
}

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);
  private readonly emailVerificationRequired: boolean;

  constructor(
    private readonly config: ConfigService,
    private readonly database: DatabaseService,
    private readonly products: ProductService,
    private readonly account: AccountService,
    @Inject(STRIPE_GATEWAY) private readonly stripe: StripeGateway,
  ) {
    this.emailVerificationRequired = isEmailVerificationRequired(config);
    if (!this.emailVerificationRequired) this.logger.warn(EMAIL_VERIFICATION_DISABLED_WARNING);
  }

  /** Lo que la web puede mostrar del pago: si está activo y si es de prueba. Nunca claves. */
  paymentsInfo() {
    return { enabled: this.stripe.mode !== 'disabled', mode: this.stripe.mode };
  }

  /** Resumen calculado en la API a partir del catálogo; la web nunca envía precios. */
  async quote(items: CheckoutItemDto[]) {
    const lines = this.assertCurrency(await this.products.resolveCheckoutLines(items));
    return {
      currency: CHECKOUT_CURRENCY,
      totalCents: this.total(lines),
      lines: lines.map((line) => ({ productSlug: line.productSlug, optionId: line.optionId, productName: line.productName, optionLabel: line.optionLabel, quantity: line.quantity, unitAmountCents: line.amountCents })),
      payments: this.paymentsInfo(),
    };
  }

  async createSession(dto: CreateCheckoutSessionDto, user: AuthenticatedUser, idempotencyKey?: string) {
    if (!this.database.isConfigured) throw new ServiceUnavailableException('El checkout no está disponible todavía.');
    if (this.emailVerificationRequired && !user.emailVerified) throw new ForbiddenException(EMAIL_NOT_VERIFIED);
    if (this.stripe.mode === 'disabled') throw new ServiceUnavailableException('El pago no está configurado todavía.');
    const shippingAddress = await this.account.getDefaultAddress(user.id, 'shipping');
    if (!shippingAddress) throw new BadRequestException('Añade una dirección de envío antes de pagar.');
    const billingAddress = (await this.account.getDefaultAddress(user.id, 'billing')) ?? shippingAddress;

    const key = idempotencyKey?.trim() || `navasur-${randomUUID()}`;
    if (!/^[A-Za-z0-9._-]{8,255}$/.test(key)) throw new BadRequestException('Idempotency-Key no válido.');
    const existing = await this.database.query<{ order_id: string; stripe_session_id: string | null; user_id: string | null }>(
      'SELECT id AS order_id, stripe_session_id, user_id FROM orders WHERE idempotency_key = $1', [key],
    );
    if (existing.rows[0] && existing.rows[0].user_id !== user.id) throw new BadRequestException('Idempotency-Key no válido.');
    if (existing.rows[0]?.stripe_session_id) {
      const session = await this.stripe.retrieveCheckoutSession(existing.rows[0].stripe_session_id);
      if (!session.url || session.status !== 'open') throw new ServiceUnavailableException('La sesión de pago ya no está disponible.');
      return { orderId: existing.rows[0].order_id, url: session.url };
    }

    const lines = this.assertCurrency(await this.products.resolveCheckoutLines(dto.items));
    const total = this.total(lines);
    const orderId = existing.rows[0]?.order_id ?? randomUUID();
    if (existing.rows[0]) {
      await this.database.query(
        `UPDATE orders SET status = 'pending', customer_email = $1, amount_total_cents = $2, line_items = $3::jsonb,
           shipping_address = $4::jsonb, billing_address = $5::jsonb, currency = $6, updated_at = NOW()
         WHERE id = $7`,
        [user.email, total, JSON.stringify(lines), JSON.stringify(shippingAddress), JSON.stringify(billingAddress), CHECKOUT_CURRENCY, orderId],
      );
    } else {
      await this.database.query(
        `INSERT INTO orders (id, idempotency_key, status, customer_email, amount_total_cents, line_items, user_id, shipping_address, billing_address, currency)
         VALUES ($1, $2, 'pending', $3, $4, $5::jsonb, $6, $7::jsonb, $8::jsonb, $9)`,
        [orderId, key, user.email, total, JSON.stringify(lines), user.id, JSON.stringify(shippingAddress), JSON.stringify(billingAddress), CHECKOUT_CURRENCY],
      );
    }

    const metadata = { app: STRIPE_APP_TAG, orderId };
    try {
      const session = await this.stripe.createCheckoutSession(
        {
          mode: 'payment',
          locale: 'es',
          client_reference_id: orderId,
          customer_email: user.email,
          line_items: lines.map((line) => ({
            quantity: line.quantity,
            price_data: { currency: CHECKOUT_CURRENCY, unit_amount: line.amountCents, product_data: { name: `${line.productName} · ${line.optionLabel}` } },
          })),
          // La dirección de envío ya está guardada en la cuenta y en el pedido; Stripe solo cobra.
          billing_address_collection: 'auto',
          shipping_options: [{ shipping_rate_data: {
            type: 'fixed_amount', display_name: 'Envío estándar', fixed_amount: { amount: 0, currency: CHECKOUT_CURRENCY },
            delivery_estimate: { minimum: { unit: 'business_day', value: 2 }, maximum: { unit: 'business_day', value: 3 } },
          } }],
          metadata,
          payment_intent_data: { metadata },
          expires_at: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
          success_url: `${this.webUrl()}/confirmacion?pedido=${orderId}`,
          cancel_url: `${this.webUrl()}/pago-cancelado?pedido=${orderId}`,
        },
        key,
      );
      if (!session.url) throw new Error('Stripe did not return a checkout URL.');
      await this.database.query('UPDATE orders SET stripe_session_id = $1, updated_at = NOW() WHERE id = $2', [session.id, orderId]);
      return { orderId, url: session.url };
    } catch (error) {
      await this.database.query("UPDATE orders SET status = 'payment_session_failed', updated_at = NOW() WHERE id = $1 AND status = 'pending'", [orderId]);
      this.logger.error(`Stripe checkout session creation failed: ${error instanceof Error ? error.message : 'unknown error'}`);
      throw new ServiceUnavailableException('No se pudo iniciar el pago.');
    }
  }

  /** Estado del pedido para la página de confirmación: solo lo ve su dueño y sale de la base de datos. */
  async getOrder(orderId: string, user: AuthenticatedUser): Promise<OrderView> {
    return this.toView(await this.findOwnedOrder(orderId, user));
  }

  /**
   * El cliente vuelve de Stripe sin pagar. No basta con su palabra: se pide a Stripe que caduque
   * la sesión y solo si Stripe lo confirma el pedido pasa a cancelado. Si ya se pagó, no cambia.
   */
  async cancelOrder(orderId: string, user: AuthenticatedUser): Promise<OrderView> {
    const order = await this.findOwnedOrder(orderId, user);
    if (order.status !== 'pending' || !order.stripe_session_id) return this.toView(order);
    let session;
    try { session = await this.stripe.expireCheckoutSession(order.stripe_session_id); }
    catch { session = await this.stripe.retrieveCheckoutSession(order.stripe_session_id).catch(() => null); }
    if (session?.status === 'expired') await this.transition(order.id, 'cancelled');
    return this.toView(await this.findOwnedOrder(orderId, user));
  }

  async handleWebhook(rawBody: Buffer | undefined, signature: string | undefined) {
    if (!rawBody || !signature) throw new BadRequestException('Firma de webhook ausente.');
    let event: Stripe.Event;
    try { event = this.stripe.constructEvent(rawBody, signature); }
    catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      throw new BadRequestException('Firma de webhook no válida.');
    }
    if (!event.type.startsWith('checkout.session.')) return { received: true };

    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    // Eventos de otros proyectos que comparten la cuenta de Stripe: se confirman y se ignoran.
    if (session.metadata?.app !== STRIPE_APP_TAG || !orderId) return { received: true, ignored: true };
    const target = statusForCheckoutEvent(event.type, session.payment_status);
    if (!target) return { received: true };

    const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? null;
    const duplicate = await this.database.transaction(async (query) => {
      // Idempotencia: cada evento de Stripe se procesa una sola vez aunque llegue repetido.
      const inserted = await query('INSERT INTO stripe_events (id, type, order_id) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING', [event.id, event.type, orderId]);
      if (inserted.rowCount === 0) return true;
      const { rows } = await query<{ amount_total_cents: number; currency: string; status: OrderStatus }>('SELECT amount_total_cents, currency, status FROM orders WHERE id = $1 FOR UPDATE', [orderId]);
      const order = rows[0];
      if (!order) { this.logger.warn(`Stripe event ${event.id} for unknown order`); return false; }
      let status: OrderStatus = target;
      if (status === 'paid' && (session.amount_total !== Number(order.amount_total_cents) || session.currency !== order.currency.trim())) {
        // No debería pasar (el importe lo fija la API), pero si pasa no se da por pagado sin revisar.
        this.logger.error(`Stripe amount mismatch for order ${orderId}: review it in the Stripe dashboard`);
        status = 'processing';
      }
      if (!ALLOWED_FROM[status].includes(order.status)) return false;
      await query(
        `UPDATE orders SET status = $1, stripe_session_id = COALESCE(stripe_session_id, $2),
           stripe_payment_intent_id = COALESCE(stripe_payment_intent_id, $3),
           paid_at = CASE WHEN $1 = 'paid' THEN COALESCE(paid_at, NOW()) ELSE paid_at END, updated_at = NOW()
         WHERE id = $4`,
        [status, session.id, paymentIntentId, orderId],
      );
      return false;
    });
    return duplicate ? { received: true, duplicate: true } : { received: true };
  }

  private async transition(orderId: string, status: OrderStatus) {
    await this.database.query('UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 AND status = ANY($3::text[])', [status, orderId, ALLOWED_FROM[status]]);
  }

  private async findOwnedOrder(orderId: string, user: AuthenticatedUser): Promise<OrderRow> {
    if (!this.database.isConfigured) throw new NotFoundException('Pedido no encontrado.');
    if (!/^[0-9a-f-]{36}$/i.test(orderId)) throw new NotFoundException('Pedido no encontrado.');
    const { rows } = await this.database.query<OrderRow>(
      'SELECT id, status, currency, amount_total_cents, created_at, line_items, stripe_session_id, user_id FROM orders WHERE id = $1 AND user_id = $2',
      [orderId, user.id],
    );
    if (!rows[0]) throw new NotFoundException('Pedido no encontrado.');
    return rows[0];
  }

  private toView(order: OrderRow): OrderView {
    return {
      id: order.id, reference: orderReference(order.id), status: order.status, currency: order.currency.trim(),
      totalCents: Number(order.amount_total_cents), createdAt: order.created_at.toISOString(),
      lines: (order.line_items ?? []).map((line) => ({ productName: line.productName, optionLabel: line.optionLabel, quantity: line.quantity, unitAmountCents: line.amountCents })),
    };
  }

  private assertCurrency(lines: CheckoutLine[]): CheckoutLine[] {
    if (lines.some((line) => line.currency !== CHECKOUT_CURRENCY)) throw new BadRequestException('Moneda no admitida.');
    return lines;
  }

  private total(lines: CheckoutLine[]): number { return lines.reduce((sum, line) => sum + line.amountCents * line.quantity, 0); }

  private webUrl(): string { return (this.config.get<string>('PUBLIC_WEB_URL') ?? 'http://localhost:4200').replace(/\/$/, ''); }
}
