import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { StripeMode, stripeModeFor } from './stripe-mode.js';

export const STRIPE_GATEWAY = Symbol('STRIPE_GATEWAY');

export interface CheckoutSessionSummary { id: string; url: string | null; status: string | null; }

/**
 * Lo único que la API necesita de Stripe. Los tests la sustituyen por un doble sin red;
 * la firma de los webhooks se comprueba siempre con la librería oficial.
 */
export interface StripeGateway {
  readonly mode: StripeMode;
  createCheckoutSession(params: Stripe.Checkout.SessionCreateParams, idempotencyKey: string): Promise<CheckoutSessionSummary>;
  retrieveCheckoutSession(sessionId: string): Promise<CheckoutSessionSummary>;
  expireCheckoutSession(sessionId: string): Promise<CheckoutSessionSummary>;
  constructEvent(rawBody: Buffer, signature: string): Stripe.Event;
}

const summary = (session: Stripe.Checkout.Session): CheckoutSessionSummary => ({ id: session.id, url: session.url ?? null, status: session.status ?? null });

@Injectable()
export class StripeSdkGateway implements StripeGateway {
  readonly mode: StripeMode;
  private client: Stripe | null = null;

  constructor(private readonly config: ConfigService) {
    this.mode = stripeModeFor(this.config.get<string>('STRIPE_SECRET_KEY'));
  }

  async createCheckoutSession(params: Stripe.Checkout.SessionCreateParams, idempotencyKey: string) {
    return summary(await this.stripe().checkout.sessions.create(params, { idempotencyKey }));
  }

  async retrieveCheckoutSession(sessionId: string) {
    return summary(await this.stripe().checkout.sessions.retrieve(sessionId));
  }

  async expireCheckoutSession(sessionId: string) {
    return summary(await this.stripe().checkout.sessions.expire(sessionId));
  }

  constructEvent(rawBody: Buffer, signature: string): Stripe.Event {
    const webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) throw new ServiceUnavailableException('El webhook de Stripe no está configurado.');
    return this.stripe().webhooks.constructEvent(rawBody, signature, webhookSecret);
  }

  private stripe(): Stripe {
    if (this.client) return this.client;
    const secretKey = this.config.get<string>('STRIPE_SECRET_KEY');
    if (!secretKey) throw new ServiceUnavailableException('El pago no está configurado todavía.');
    this.client = new Stripe(secretKey, { maxNetworkRetries: 2, appInfo: { name: 'navasur-api' } });
    return this.client;
  }
}
