import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configureApp } from '../src/app.setup.js';
import { DatabaseService } from '../src/database.service.js';
import { LogMailer, MAILER } from '../src/mail/mailer.js';
import { STRIPE_GATEWAY, StripeGateway } from '../src/payments/stripe-gateway.js';

/**
 * Camino de compra completo contra un PostgreSQL desechable (TEST_DATABASE_URL) y un doble de
 * Stripe sin red. La firma del webhook se genera y comprueba con la librería oficial de Stripe.
 */
const databaseUrl = process.env.TEST_DATABASE_URL;
const WEBHOOK_SECRET = 'whsec_e2etestsecret';
const stripeLib = new Stripe('sk_test_e2e_not_a_real_key');

class FakeStripeGateway implements StripeGateway {
  readonly mode = 'test' as const;
  readonly created: Stripe.Checkout.SessionCreateParams[] = [];
  readonly sessions = new Map<string, { status: string }>();

  async createCheckoutSession(params: Stripe.Checkout.SessionCreateParams) {
    const id = `cs_test_${this.created.length + 1}`;
    this.created.push(params);
    this.sessions.set(id, { status: 'open' });
    return { id, url: `https://checkout.stripe.com/c/pay/${id}`, status: 'open' };
  }

  async retrieveCheckoutSession(id: string) {
    return { id, url: `https://checkout.stripe.com/c/pay/${id}`, status: this.sessions.get(id)?.status ?? null };
  }

  async expireCheckoutSession(id: string) {
    const session = this.sessions.get(id);
    if (!session || session.status !== 'open') throw new Error('Only open sessions can be expired.');
    session.status = 'expired';
    return { id, url: null, status: 'expired' };
  }

  constructEvent(rawBody: Buffer, signature: string) {
    return stripeLib.webhooks.constructEvent(rawBody, signature, WEBHOOK_SECRET);
  }
}

describe.skipIf(!databaseUrl)('checkout with Stripe test mode (e2e)', () => {
  let app: INestApplication;
  let database: DatabaseService;
  const stripe = new FakeStripeGateway();
  const web = { 'x-navasur-client': 'web' };
  const email = `compra.${Date.now()}@example.com`;
  const password = 'aceite-de-oliva-2026';
  let cookie = '';
  let eventCount = 0;
  const flush = () => new Promise((resolve) => setTimeout(resolve, 50));

  /** Envía un evento firmado como lo haría Stripe. */
  const sendEvent = (type: string, session: Record<string, unknown>, id = `evt_test_${++eventCount}_${Date.now()}`, secret = WEBHOOK_SECRET) => {
    const payload = JSON.stringify({ id, object: 'event', type, data: { object: { object: 'checkout.session', ...session } } });
    const signature = stripeLib.webhooks.generateTestHeaderString({ payload, secret });
    return request(app.getHttpServer()).post('/api/stripe/webhook').set('Content-Type', 'application/json').set('Stripe-Signature', signature).send(payload);
  };
  const orderStatus = async (orderId: string) => (await request(app.getHttpServer()).get(`/api/checkout/orders/${orderId}`).set('Cookie', cookie).expect(200)).body.order.status;
  const startCheckout = async (items = [{ productSlug: 'acero', optionId: 'acero-500', quantity: 2 }]) => {
    const response = await request(app.getHttpServer()).post('/api/checkout/session').set(web).set('Cookie', cookie).send({ items }).expect(201);
    return { orderId: response.body.orderId as string, sessionId: `cs_test_${stripe.created.length}`, url: response.body.url as string };
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = databaseUrl;
    process.env.PUBLIC_WEB_URL = 'http://localhost:4200';
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(STRIPE_GATEWAY).useValue(stripe).compile();
    app = moduleRef.createNestApplication({ rawBody: true });
    configureApp(app);
    await app.init();
    database = app.get(DatabaseService);

    const mailer = app.get<LogMailer>(MAILER);
    await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: 'Carmen', email, password }).expect(202);
    await flush();
    const token = [...mailer.sent].reverse().find((m) => m.to === email)?.text.match(/#token=([A-Za-z0-9_-]{43})/)?.[1];
    await request(app.getHttpServer()).post('/api/auth/email/verify').set(web).send({ token }).expect(200);
    const login = await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password }).expect(200);
    cookie = String(login.headers['set-cookie']).split(';')[0];
    await request(app.getHttpServer()).put('/api/account/addresses/shipping').set(web).set('Cookie', cookie)
      .send({ fullName: 'Carmen Ruiz', line1: 'Calle Olivo 1', postalCode: '23001', city: 'Jaén', province: 'Jaén' }).expect(200);
  });

  afterAll(async () => {
    await database?.query('DELETE FROM stripe_events WHERE order_id IN (SELECT id FROM orders WHERE customer_email = $1)', [email]);
    await database?.query('DELETE FROM orders WHERE customer_email = $1', [email]);
    await database?.query('DELETE FROM users WHERE email = $1', [email]);
    await app?.close();
  });

  it('quotes prices from the catalogue, ignoring anything the browser sends', async () => {
    const response = await request(app.getHttpServer()).post('/api/checkout/quote').set(web)
      .send({ items: [{ productSlug: 'acero', optionId: 'acero-500', quantity: 2 }] }).expect(200);
    expect(response.body).toMatchObject({ currency: 'eur', totalCents: 19600, payments: { enabled: true, mode: 'test' } });
    await request(app.getHttpServer()).post('/api/checkout/quote').set(web)
      .send({ items: [{ productSlug: 'acero', optionId: 'acero-500', quantity: 1, amountCents: 1 }] }).expect(400);
  });

  it('requires a session to pay', async () => {
    await request(app.getHttpServer()).post('/api/checkout/session').set(web).send({ items: [{ productSlug: 'acero', optionId: 'acero-500', quantity: 1 }] }).expect(401);
  });

  it('creates a pending order and a Stripe session with server-side amounts in EUR', async () => {
    const { orderId, url } = await startCheckout();
    expect(url).toMatch(/^https:\/\/checkout\.stripe\.com\//);
    const params = stripe.created.at(-1)!;
    expect(params.line_items).toEqual([expect.objectContaining({ quantity: 2, price_data: expect.objectContaining({ currency: 'eur', unit_amount: 9800 }) })]);
    expect(params.metadata).toEqual({ app: 'navasur', orderId });
    expect(params.success_url).toBe(`http://localhost:4200/confirmacion?pedido=${orderId}`);
    expect(params.cancel_url).toBe(`http://localhost:4200/pago-cancelado?pedido=${orderId}`);
    expect(await orderStatus(orderId)).toBe('pending');
  });

  it('rejects webhooks without a valid signature', async () => {
    await request(app.getHttpServer()).post('/api/stripe/webhook').set('Content-Type', 'application/json').send('{}').expect(400);
    const forged = await sendEvent('checkout.session.completed', { id: 'cs_x', metadata: { app: 'navasur', orderId: 'x' } }, 'evt_forged', 'whsec_otrosecreto');
    expect(forged.status).toBe(400);
  });

  it('marks the order paid only from a signed webhook, once, even if Stripe repeats it', async () => {
    const { orderId, sessionId } = await startCheckout();
    const session = { id: sessionId, payment_status: 'paid', amount_total: 19600, currency: 'eur', payment_intent: 'pi_test_1', metadata: { app: 'navasur', orderId } };
    const first = await sendEvent('checkout.session.completed', session, 'evt_paid_once');
    expect(first.status).toBe(200);
    expect(await orderStatus(orderId)).toBe('paid');
    const again = await sendEvent('checkout.session.completed', session, 'evt_paid_once');
    expect(again.body).toEqual({ received: true, duplicate: true });
    // Un evento tardío de caducidad no deshace un pago.
    await sendEvent('checkout.session.expired', { ...session, payment_status: 'unpaid' }).expect(200);
    expect(await orderStatus(orderId)).toBe('paid');
    const { rows } = await database.query<{ paid_at: Date | null; stripe_payment_intent_id: string }>('SELECT paid_at, stripe_payment_intent_id FROM orders WHERE id = $1', [orderId]);
    expect(rows[0].paid_at).not.toBeNull();
    expect(rows[0].stripe_payment_intent_id).toBe('pi_test_1');
  });

  it('does not mark as paid when the amount does not match the order', async () => {
    const { orderId, sessionId } = await startCheckout();
    await sendEvent('checkout.session.completed', { id: sessionId, payment_status: 'paid', amount_total: 1, currency: 'eur', metadata: { app: 'navasur', orderId } }).expect(200);
    expect(await orderStatus(orderId)).toBe('processing');
  });

  it('tracks asynchronous failures', async () => {
    const { orderId, sessionId } = await startCheckout();
    const session = { id: sessionId, amount_total: 19600, currency: 'eur', metadata: { app: 'navasur', orderId } };
    await sendEvent('checkout.session.completed', { ...session, payment_status: 'unpaid' }).expect(200);
    expect(await orderStatus(orderId)).toBe('processing');
    await sendEvent('checkout.session.async_payment_failed', { ...session, payment_status: 'unpaid' }).expect(200);
    expect(await orderStatus(orderId)).toBe('failed');
  });

  it('ignores events from other projects that share the Stripe account', async () => {
    const { orderId, sessionId } = await startCheckout();
    const response = await sendEvent('checkout.session.completed', { id: sessionId, payment_status: 'paid', amount_total: 19600, currency: 'eur', metadata: { app: 'otro-proyecto', orderId } });
    expect(response.body).toEqual({ received: true, ignored: true });
    expect(await orderStatus(orderId)).toBe('pending');
  });

  it('cancels an unpaid order only after Stripe expires the session', async () => {
    const { orderId, sessionId } = await startCheckout();
    const response = await request(app.getHttpServer()).post(`/api/checkout/orders/${orderId}/cancel`).set(web).set('Cookie', cookie).expect(200);
    expect(response.body.order.status).toBe('cancelled');
    expect(stripe.sessions.get(sessionId)?.status).toBe('expired');
    // Volver a pulsar no cambia nada.
    await request(app.getHttpServer()).post(`/api/checkout/orders/${orderId}/cancel`).set(web).set('Cookie', cookie).expect(200);
    expect(await orderStatus(orderId)).toBe('cancelled');
  });

  it('only shows an order to its owner and lists real orders in Mi cuenta', async () => {
    await request(app.getHttpServer()).get('/api/checkout/orders/00000000-0000-4000-8000-000000000000').set('Cookie', cookie).expect(404);
    await request(app.getHttpServer()).get('/api/checkout/orders/no-es-un-id').set('Cookie', cookie).expect(404);
    const list = await request(app.getHttpServer()).get('/api/account/orders').set('Cookie', cookie).expect(200);
    const statuses = list.body.orders.map((order: { status: string }) => order.status);
    expect(statuses).toEqual(expect.arrayContaining(['paid', 'processing', 'failed', 'pending', 'cancelled']));
    expect(list.body.orders[0].reference).toMatch(/^NS-[0-9A-F]{8}$/);
  });
});
