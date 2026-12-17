import { ConfigService } from '@nestjs/config';
import { describe, expect, it, vi } from 'vitest';
import { validateEnvironment } from '../config/env.validation.js';
import { createMailer } from './mail.module.js';
import { LogMailer } from './mailer.js';
import { ResendMailer } from './resend-mailer.js';
import { passwordResetEmail, verificationEmail } from './templates.js';

const message = { to: 'ana@example.com', subject: 'Asunto', text: 'Enlace: https://x/#token=abc', html: '<p>hola</p>' };

describe('createMailer', () => {
  it('uses the log mailer by default and Resend when configured', () => {
    expect(createMailer(new ConfigService(validateEnvironment({})))).toBeInstanceOf(LogMailer);
    const config = new ConfigService(validateEnvironment({ RESEND_API_KEY: 're_test_123', MAIL_FROM: 'Navasur <hola@example.com>' }));
    expect(createMailer(config)).toBeInstanceOf(ResendMailer);
  });

  it('refuses incomplete or malformed mail settings', () => {
    expect(() => validateEnvironment({ MAIL_PROVIDER: 'resend' })).toThrow(/RESEND_API_KEY and MAIL_FROM/);
    expect(() => validateEnvironment({ RESEND_API_KEY: 'clave', MAIL_FROM: 'hola@example.com' })).toThrow(/Resend API key/);
    expect(() => validateEnvironment({ RESEND_API_KEY: 're_x', MAIL_FROM: 'no es un email' })).toThrow(/MAIL_FROM/);
    expect(() => validateEnvironment({ MAIL_PROVIDER: 'smtp' })).toThrow(/MAIL_PROVIDER/);
  });
});

describe('LogMailer', () => {
  it('logs the link outside production but never in production', async () => {
    const dev = new LogMailer(true);
    const devLog = vi.spyOn((dev as unknown as { logger: { log: (m: string) => void } }).logger, 'log').mockImplementation(() => undefined);
    await dev.send(message);
    expect(devLog.mock.calls[0][0]).toContain('#token=abc');

    const prod = new LogMailer(false);
    const prodWarn = vi.spyOn((prod as unknown as { logger: { warn: (m: string) => void } }).logger, 'warn').mockImplementation(() => undefined);
    await prod.send(message);
    expect(prodWarn.mock.calls[0][0]).not.toContain('token');
  });
});

describe('ResendMailer', () => {
  it('posts the message with the key as a bearer token', async () => {
    const fetchMock = vi.fn(async () => new Response('{"id":"1"}', { status: 200 }));
    await new ResendMailer('re_test', 'Navasur <hola@example.com>', fetchMock as unknown as typeof fetch).send(message);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.resend.com/emails');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer re_test');
    expect(JSON.parse(String(init.body))).toMatchObject({ from: 'Navasur <hola@example.com>', to: ['ana@example.com'], subject: 'Asunto' });
  });

  it('fails without echoing the response body', async () => {
    const fetchMock = vi.fn(async () => new Response('secreto', { status: 422 }));
    await expect(new ResendMailer('re_test', 'hola@example.com', fetchMock as unknown as typeof fetch).send(message)).rejects.toThrow('HTTP 422');
  });
});

describe('templates', () => {
  it('escape names in HTML and include the link', () => {
    const email = verificationEmail('ana@example.com', '<b>Ana</b>', 'https://web/verificar-email#token=abc', 24);
    expect(email.html).toContain('&lt;b&gt;Ana&lt;/b&gt;');
    expect(email.text).toContain('https://web/verificar-email#token=abc');
    expect(passwordResetEmail('ana@example.com', 'https://web/r#token=x', 30).text).toContain('30 minutos');
  });
});
