import { randomUUID } from 'node:crypto';
import { Mailer, MailMessage } from './mailer.js';

/**
 * Envío con Resend (API HTTP, sin SDK). La clave vive solo en RESEND_API_KEY de Railway.
 * Nunca se registra el contenido del correo ni la clave.
 */
export class ResendMailer implements Mailer {
  static readonly ENDPOINT = 'https://api.resend.com/emails';

  constructor(
    private readonly apiKey: string,
    private readonly from: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async send(message: MailMessage): Promise<void> {
    const response = await this.fetchImpl(ResendMailer.ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': randomUUID(),
      },
      body: JSON.stringify({ from: this.from, to: [message.to], subject: message.subject, text: message.text, html: message.html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Resend responded with HTTP ${response.status}.`);
  }
}
