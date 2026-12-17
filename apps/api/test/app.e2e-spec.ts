import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configureApp } from '../src/app.setup.js';
import { DatabaseService } from '../src/database.service.js';
import { LogMailer, MAILER } from '../src/mail/mailer.js';

/**
 * Prueba de extremo a extremo contra un PostgreSQL desechable. Solo se ejecuta si existe
 * TEST_DATABASE_URL (nunca apuntes a la base de datos de development ni de production).
 */
const databaseUrl = process.env.TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)('auth and account (e2e)', () => {
  let app: INestApplication;
  const web = { 'x-navasur-client': 'web' };
  const email = `ana.${Date.now()}@example.com`;
  const password = 'aceite-de-oliva-2026';
  let cookie = '';
  let otherSession = '';
  let mailer: LogMailer;
  /** Último enlace enviado a ese email (el LogMailer de tests guarda los correos en memoria). */
  const lastToken = (to: string, subject: RegExp) => {
    const message = [...mailer.sent].reverse().find((m) => m.to === to && subject.test(m.subject));
    return message?.text.match(/#token=([A-Za-z0-9_-]{43})/)?.[1] ?? '';
  };
  const flush = () => new Promise((resolve) => setTimeout(resolve, 50));

  beforeAll(async () => {
    process.env.DATABASE_URL = databaseUrl;
    process.env.PUBLIC_WEB_URL = 'http://localhost:4200';
    process.env.SUPERUSER_EMAIL = `admin.${Date.now()}@example.com`;
    process.env.SUPERUSER_PASSWORD = 'superusuario-de-prueba';
    // ConfigModule lee el entorno al importar AppModule: se importa después de fijarlo.
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    mailer = app.get<LogMailer>(MAILER);
  });

  afterAll(async () => {
    const database = app?.get(DatabaseService);
    await database?.query('DELETE FROM users WHERE email IN ($1, $2)', [email, process.env.SUPERUSER_EMAIL]);
    await app?.close();
  });

  it('reports no session for anonymous visitors', async () => {
    const response = await request(app.getHttpServer()).get('/api/auth/me').expect(200);
    expect(response.body).toEqual({ user: null, emailVerificationRequired: true });
  });

  it('rejects writes without the web client header', async () => {
    await request(app.getHttpServer()).post('/api/auth/register').send({ name: 'Ana', email, password }).expect(403);
  });

  it('validates registration data', async () => {
    await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: 'Ana', email, password: 'corta' }).expect(400);
  });

  it('registers with a neutral answer, no session, and sends a verification link', async () => {
    const response = await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: ' Ana  López ', email: email.toUpperCase(), password }).expect(202);
    expect(response.body).toEqual({ status: 'check-email' });
    expect(response.headers['set-cookie']).toBeUndefined();
    await flush();
    expect(lastToken(email, /Confirma tu correo/)).toHaveLength(43);
    const { rows } = await app.get(DatabaseService).query<{ token_hash: string }>('SELECT token_hash FROM user_tokens t JOIN users u ON u.id = t.user_id WHERE u.email = $1', [email]);
    expect(rows).toHaveLength(1);
    expect(rows[0].token_hash).not.toBe(lastToken(email, /Confirma tu correo/));
  });

  it('answers the same for an existing email and warns its owner instead', async () => {
    const response = await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: 'Otra', email, password: 'otra-clave-distinta' }).expect(202);
    expect(response.body).toEqual({ status: 'check-email' });
    await flush();
    expect(mailer.sent.some((m) => m.to === email && /Ya tienes una cuenta/.test(m.subject))).toBe(true);
    await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: 'X', email: `x${email}`, password, role: 'superuser' }).expect(400);
  });

  it('lets an unverified user sign in but not check out', async () => {
    const login = await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password }).expect(200);
    expect(login.body.user).toMatchObject({ email, name: 'Ana López', role: 'user', emailVerified: false });
    expect(JSON.stringify(login.body)).not.toContain('scrypt');
    const setCookie = String(login.headers['set-cookie']);
    expect(setCookie).toMatch(/HttpOnly/);
    expect(setCookie).toMatch(/SameSite=Lax/);
    cookie = setCookie.split(';')[0];
    const checkout = await request(app.getHttpServer()).post('/api/checkout/session').set(web).set('Cookie', cookie).send({ items: [{ productSlug: 'acero', optionId: 'acero-500', quantity: 1 }] }).expect(403);
    expect(checkout.body.message).toMatch(/Confirma tu correo/);
  });

  it('resends the link, invalidating the previous one', async () => {
    const first = lastToken(email, /Confirma tu correo/);
    await request(app.getHttpServer()).post('/api/auth/email/resend').set(web).expect(401);
    await request(app.getHttpServer()).post('/api/auth/email/resend').set(web).set('Cookie', cookie).expect(202);
    await flush();
    const second = lastToken(email, /Confirma tu correo/);
    expect(second).not.toBe(first);
    await request(app.getHttpServer()).post('/api/auth/email/verify').set(web).send({ token: first }).expect(400);
  });

  it('verifies the email once with a valid link', async () => {
    const token = lastToken(email, /Confirma tu correo/);
    await request(app.getHttpServer()).post('/api/auth/email/verify').set(web).send({ token: 'corto' }).expect(400);
    await request(app.getHttpServer()).post('/api/auth/email/verify').set(web).send({ token }).expect(200);
    await request(app.getHttpServer()).post('/api/auth/email/verify').set(web).send({ token }).expect(400);
    const me = await request(app.getHttpServer()).get('/api/auth/me').set('Cookie', cookie).expect(200);
    expect(me.body.user.emailVerified).toBe(true);
  });

  it('rejects expired links', async () => {
    const database = app.get(DatabaseService);
    await request(app.getHttpServer()).post('/api/auth/password/forgot').set(web).send({ email }).expect(202);
    await flush();
    const token = lastToken(email, /contraseña/);
    await database.query(`UPDATE user_tokens SET expires_at = NOW() - INTERVAL '1 minute' WHERE purpose = 'reset_password'`);
    await request(app.getHttpServer()).post('/api/auth/password/reset').set(web).send({ token, password: 'nueva-clave-caducada' }).expect(400);
  });

  it('uses the same error for a wrong password and an unknown email', async () => {
    const wrong = await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password: 'incorrecta-123' }).expect(401);
    const unknown = await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email: `nadie.${email}`, password }).expect(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it('logs in and reads the session', async () => {
    const login = await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password }).expect(200);
    cookie = String(login.headers['set-cookie']).split(';')[0];
    const me = await request(app.getHttpServer()).get('/api/auth/me').set('Cookie', cookie).expect(200);
    expect(me.body.user).toMatchObject({ email, name: 'Ana López' });
  });

  it('updates the profile but keeps the email fixed', async () => {
    await request(app.getHttpServer()).patch('/api/account/profile').set(web).set('Cookie', cookie).send({ name: 'Ana', phone: '+34 600 000 000', email: 'otro@example.com' }).expect(400);
    const response = await request(app.getHttpServer()).patch('/api/account/profile').set(web).set('Cookie', cookie).send({ name: 'Ana', phone: '+34 600 000 000' }).expect(200);
    expect(response.body.user).toMatchObject({ email, name: 'Ana', phone: '+34 600 000 000' });
  });

  it('saves separate billing and shipping addresses', async () => {
    const address = { fullName: 'Ana López', line1: 'Calle Olivo 1', postalCode: '23001', city: 'Jaén', province: 'Jaén' };
    await request(app.getHttpServer()).put('/api/account/addresses/shipping').set(web).set('Cookie', cookie).send(address).expect(200);
    await request(app.getHttpServer()).put('/api/account/addresses/billing').set(web).set('Cookie', cookie).send({ ...address, taxId: '12345678Z' }).expect(200);
    await request(app.getHttpServer()).put('/api/account/addresses/shipping').set(web).set('Cookie', cookie).send({ ...address, line1: 'Calle Olivo 2' }).expect(200);
    await request(app.getHttpServer()).put('/api/account/addresses/otra').set(web).set('Cookie', cookie).send(address).expect(400);
    const response = await request(app.getHttpServer()).get('/api/account/addresses').set('Cookie', cookie).expect(200);
    expect(response.body.addresses).toHaveLength(2);
    expect(response.body.addresses.find((a: { kind: string }) => a.kind === 'shipping').line1).toBe('Calle Olivo 2');
    expect(response.body.addresses.find((a: { kind: string }) => a.kind === 'billing').taxId).toBe('12345678Z');
  });

  it('stores favourite recipes', async () => {
    await request(app.getHttpServer()).put('/api/account/favorites/recipes/tostada-de-tomate').set(web).set('Cookie', cookie).expect(204);
    await request(app.getHttpServer()).put('/api/account/favorites/recipes/tostada-de-tomate').set(web).set('Cookie', cookie).expect(204);
    let response = await request(app.getHttpServer()).get('/api/account/favorites/recipes').set('Cookie', cookie).expect(200);
    expect(response.body.recipes).toEqual(['tostada-de-tomate']);
    await request(app.getHttpServer()).delete('/api/account/favorites/recipes/tostada-de-tomate').set(web).set('Cookie', cookie).expect(204);
    response = await request(app.getHttpServer()).get('/api/account/favorites/recipes').set('Cookie', cookie).expect(200);
    expect(response.body.recipes).toEqual([]);
  });

  it('lists an empty order history', async () => {
    const response = await request(app.getHttpServer()).get('/api/account/orders').set('Cookie', cookie).expect(200);
    expect(response.body.orders).toEqual([]);
  });

  it('keeps the admin area for superusers only', async () => {
    await request(app.getHttpServer()).get('/api/admin/status').expect(401);
    await request(app.getHttpServer()).get('/api/admin/status').set('Cookie', cookie).expect(403);
    const admin = await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email: process.env.SUPERUSER_EMAIL, password: process.env.SUPERUSER_PASSWORD }).expect(200);
    expect(admin.body.user.role).toBe('superuser');
    const adminCookie = String(admin.headers['set-cookie']).split(';')[0];
    await request(app.getHttpServer()).get('/api/admin/status').set('Cookie', adminCookie).expect(200);
  });

  it('requires a session to start checkout', async () => {
    await request(app.getHttpServer()).post('/api/checkout/session').set(web).send({ items: [{ productSlug: 'acero', optionId: 'acero-500', quantity: 1 }] }).expect(401);
  });

  it('opens a second session (another device)', async () => {
    const login = await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password }).expect(200);
    otherSession = String(login.headers['set-cookie']).split(';')[0];
  });

  it('locks login after repeated failures for that email', async () => {
    for (let i = 0; i < 5; i += 1) {
      await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password: 'mala-clave-123' }).expect(401);
    }
    await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password }).expect(429);
  });

  it('marks the initial superuser as verified', async () => {
    const admin = await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email: process.env.SUPERUSER_EMAIL, password: process.env.SUPERUSER_PASSWORD }).expect(200);
    expect(admin.body.user.emailVerified).toBe(true);
  });

  it('answers password recovery the same whether or not the email exists', async () => {
    const known = await request(app.getHttpServer()).post('/api/auth/password/forgot').set(web).send({ email }).expect(202);
    const unknown = await request(app.getHttpServer()).post('/api/auth/password/forgot').set(web).send({ email: `nadie.${email}` }).expect(202);
    expect(known.body).toEqual(unknown.body);
    await flush();
    expect(mailer.sent.some((m) => m.to === `nadie.${email}`)).toBe(false);
  });

  it('resets the password once, closes every session and unlocks the login', async () => {
    const older = lastToken(email, /contraseña/);
    await request(app.getHttpServer()).post('/api/auth/password/forgot').set(web).send({ email }).expect(202);
    await flush();
    const token = lastToken(email, /contraseña/);
    expect(token).not.toBe(older);
    await request(app.getHttpServer()).post('/api/auth/password/reset').set(web).send({ token: older, password: 'nueva-clave-segura' }).expect(400);
    await request(app.getHttpServer()).post('/api/auth/password/reset').set(web).send({ token, password: 'corta' }).expect(400);
    await request(app.getHttpServer()).post('/api/auth/password/reset').set(web).send({ token, password: 'nueva-clave-segura' }).expect(200);
    await request(app.getHttpServer()).post('/api/auth/password/reset').set(web).send({ token, password: 'otra-clave-segura' }).expect(400);
    await request(app.getHttpServer()).get('/api/account/profile').set('Cookie', otherSession).expect(401);
    await request(app.getHttpServer()).get('/api/account/profile').set('Cookie', cookie).expect(401);
    await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password }).expect(401);
    const login = await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password: 'nueva-clave-segura' }).expect(200);
    cookie = String(login.headers['set-cookie']).split(';')[0];
  });

  it('stops sending recovery emails after three per hour', async () => {
    const target = `limite.${email}`;
    await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: 'Límite', email: target, password }).expect(202);
    for (let i = 0; i < 5; i += 1) await request(app.getHttpServer()).post('/api/auth/password/forgot').set(web).send({ email: target }).expect(202);
    await flush();
    expect(mailer.sent.filter((m) => m.to === target && /contraseña/.test(m.subject))).toHaveLength(3);
    await app.get(DatabaseService).query('DELETE FROM users WHERE email = $1', [target]);
  });

  it('logs out and invalidates the session server-side', async () => {
    await request(app.getHttpServer()).post('/api/auth/logout').set(web).set('Cookie', cookie).expect(204);
    const me = await request(app.getHttpServer()).get('/api/auth/me').set('Cookie', cookie).expect(200);
    expect(me.body.user).toBeNull();
    await request(app.getHttpServer()).get('/api/account/profile').set('Cookie', cookie).expect(401);
  });
});
