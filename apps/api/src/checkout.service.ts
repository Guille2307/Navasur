import { BadRequestException, ForbiddenException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import Stripe from 'stripe';
import { CreateCheckoutSessionDto } from './dto/create-checkout-session.dto.js';
import { DatabaseService } from './database.service.js';
import { ProductService } from './product.service.js';
import { AccountService } from './account/account.service.js';
import { AuthenticatedUser } from './auth/auth.constants.js';

export const EMAIL_NOT_VERIFIED = 'Confirma tu correo electrónico antes de tramitar un pedido.';

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);
  private stripeClient: Stripe | null = null;

  constructor(private readonly config: ConfigService, private readonly database: DatabaseService, private readonly products: ProductService, private readonly account: AccountService) {}

  async createSession(dto: CreateCheckoutSessionDto, user: AuthenticatedUser, idempotencyKey?: string) {
    if (!this.database.isConfigured) throw new ServiceUnavailableException('El checkout no está disponible todavía.');
    if (!user.emailVerified) throw new ForbiddenException(EMAIL_NOT_VERIFIED);
    const shippingAddress = await this.account.getDefaultAddress(user.id, 'shipping');
    if (!shippingAddress) throw new BadRequestException('Añade una dirección de envío antes de pagar.');
    const billingAddress = (await this.account.getDefaultAddress(user.id, 'billing')) ?? shippingAddress;
    const customerEmail = user.email;
    const stripe = this.getStripe();

    const key = idempotencyKey?.trim() || `navasur-${randomUUID()}`;
    if (!/^[A-Za-z0-9._-]{8,255}$/.test(key)) throw new BadRequestException('Idempotency-Key no válido.');
    const existing = await this.database.query<{ stripe_session_id: string | null; order_id: string; user_id: string | null }>('SELECT id AS order_id, stripe_session_id, user_id FROM orders WHERE idempotency_key = $1', [key]);
    if (existing.rows[0] && existing.rows[0].user_id !== user.id) throw new BadRequestException('Idempotency-Key no válido.');
    if (existing.rows[0]?.stripe_session_id) return { orderId: existing.rows[0].order_id, url: await this.getExistingSessionUrl(stripe, existing.rows[0].stripe_session_id) };

    const lines = await this.products.resolveCheckoutLines(dto.items);
    const total = lines.reduce((sum, line) => sum + line.amountCents * line.quantity, 0);
    const orderId = existing.rows[0]?.order_id ?? randomUUID();
    if (existing.rows[0]) {
      await this.database.query(
        `UPDATE orders SET status = 'pending', customer_email = $1, amount_total_cents = $2, line_items = $3::jsonb,
           shipping_address = $4::jsonb, billing_address = $5::jsonb, updated_at = NOW()
         WHERE id = $6`,
        [customerEmail, total, JSON.stringify(lines), JSON.stringify(shippingAddress), JSON.stringify(billingAddress), orderId],
      );
    } else {
      await this.database.query(
        `INSERT INTO orders (id, idempotency_key, status, customer_email, amount_total_cents, line_items, user_id, shipping_address, billing_address)
         VALUES ($1, $2, 'pending', $3, $4, $5::jsonb, $6, $7::jsonb, $8::jsonb)`,
        [orderId, key, customerEmail, total, JSON.stringify(lines), user.id, JSON.stringify(shippingAddress), JSON.stringify(billingAddress)],
      );
    }

    try {
      const session = await stripe.checkout.sessions.create(
        {
          mode: 'payment',
          line_items: lines.map((line) => ({
            quantity: line.quantity,
            price_data: { currency: line.currency, unit_amount: line.amountCents, product_data: { name: `${line.productName} · ${line.optionLabel}` } },
          })),
          customer_email: customerEmail,
          billing_address_collection: 'auto',
          shipping_address_collection: { allowed_countries: ['ES'] },
          shipping_options: [{ shipping_rate_data: {
            type: 'fixed_amount', display_name: 'Envío estándar', fixed_amount: { amount: 0, currency: 'eur' },
            delivery_estimate: { minimum: { unit: 'business_day', value: 2 }, maximum: { unit: 'business_day', value: 3 } },
          } }],
          metadata: { orderId },
          success_url: `${this.webUrl()}/confirmacion?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${this.webUrl()}/cesta`,
        },
        { idempotencyKey: key },
      );
      if (!session.url) throw new Error('Stripe did not return a checkout URL.');
      await this.database.query('UPDATE orders SET stripe_session_id = $1, updated_at = NOW() WHERE id = $2', [session.id, orderId]);
      return { orderId, url: session.url };
    } catch {
      await this.database.query("UPDATE orders SET status = 'payment_session_failed', updated_at = NOW() WHERE id = $1", [orderId]);
      this.logger.error('Stripe checkout session creation failed');
      throw new ServiceUnavailableException('No se pudo iniciar el pago.');
    }
  }

  async handleWebhook(rawBody: Buffer | undefined, signature: string | undefined) {
    const stripe = this.getStripe();
    const webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) throw new ServiceUnavailableException('El webhook de Stripe no está configurado.');
    if (!rawBody || !signature) throw new BadRequestException('Firma de webhook ausente.');

    let event: Stripe.Event;
    try { event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret); }
    catch { throw new BadRequestException('Firma de webhook no válida.'); }

    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (!orderId) return { received: true };
    const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? null;
    const status = event.type === 'checkout.session.completed'
      ? session.payment_status === 'paid' ? 'paid' : 'processing'
      : event.type === 'checkout.session.async_payment_succeeded' ? 'paid'
        : event.type === 'checkout.session.expired' ? 'expired'
          : event.type === 'checkout.session.async_payment_failed' ? 'failed' : null;
    if (status) await this.database.query(
      `UPDATE orders SET status = $1, stripe_session_id = COALESCE(stripe_session_id, $2),
       stripe_payment_intent_id = COALESCE(stripe_payment_intent_id, $3), updated_at = NOW() WHERE id = $4`,
      [status, session.id, paymentIntentId, orderId],
    );
    return { received: true };
  }

  private getStripe(): Stripe {
    if (this.stripeClient) return this.stripeClient;
    const secretKey = this.config.get<string>('STRIPE_SECRET_KEY');
    if (!secretKey) throw new ServiceUnavailableException('El pago no está configurado todavía.');
    this.stripeClient = new Stripe(secretKey);
    return this.stripeClient;
  }

  private webUrl(): string { return (this.config.get<string>('PUBLIC_WEB_URL') ?? 'http://localhost:4200').replace(/\/$/, ''); }

  private async getExistingSessionUrl(stripe: Stripe, sessionId: string): Promise<string> {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!session.url) throw new ServiceUnavailableException('La sesión de pago ya no está disponible.');
    return session.url;
  }
}
