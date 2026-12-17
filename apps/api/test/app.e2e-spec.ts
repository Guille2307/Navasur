import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configureApp } from '../src/app.setup.js';
import { DatabaseService } from '../src/database.service.js';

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
  });

  afterAll(async () => {
    const database = app?.get(DatabaseService);
    await database?.query('DELETE FROM users WHERE email IN ($1, $2)', [email, process.env.SUPERUSER_EMAIL]);
    await app?.close();
  });

  it('reports no session for anonymous visitors', async () => {
    const response = await request(app.getHttpServer()).get('/api/auth/me').expect(200);
    expect(response.body).toEqual({ user: null });
  });

  it('rejects writes without the web client header', async () => {
    await request(app.getHttpServer()).post('/api/auth/register').send({ name: 'Ana', email, password }).expect(403);
  });

  it('validates registration data', async () => {
    await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: 'Ana', email, password: 'corta' }).expect(400);
  });

  it('registers a user with an httpOnly session cookie and never returns the hash', async () => {
    const response = await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: ' Ana  López ', email: email.toUpperCase(), password }).expect(201);
    expect(response.body.user).toMatchObject({ email, name: 'Ana López', role: 'user' });
    expect(JSON.stringify(response.body)).not.toContain('scrypt');
    const setCookie = String(response.headers['set-cookie']);
    expect(setCookie).toMatch(/HttpOnly/);
    expect(setCookie).toMatch(/SameSite=Lax/);
    cookie = setCookie.split(';')[0];
  });

  it('does not allow the same email twice and does not grant extra fields like role', async () => {
    await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: 'Otra', email, password }).expect(409);
    await request(app.getHttpServer()).post('/api/auth/register').set(web).send({ name: 'X', email: `x${email}`, password, role: 'superuser' }).expect(400);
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

  it('locks login after repeated failures for that email', async () => {
    for (let i = 0; i < 5; i += 1) {
      await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password: 'mala-clave-123' }).expect(401);
    }
    await request(app.getHttpServer()).post('/api/auth/login').set(web).send({ email, password }).expect(429);
  });

  it('logs out and invalidates the session server-side', async () => {
    await request(app.getHttpServer()).post('/api/auth/logout').set(web).set('Cookie', cookie).expect(204);
    const me = await request(app.getHttpServer()).get('/api/auth/me').set('Cookie', cookie).expect(200);
    expect(me.body.user).toBeNull();
    await request(app.getHttpServer()).get('/api/account/profile').set('Cookie', cookie).expect(401);
  });
});
