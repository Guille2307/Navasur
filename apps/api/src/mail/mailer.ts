import { Logger } from '@nestjs/common';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** Interfaz de envío. Cada proveedor (Resend, SMTP…) la implementa; la lógica de cuentas no los conoce. */
export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export const MAILER = Symbol('MAILER');

/**
 * Modo de desarrollo: no envía nada y escribe el correo en los logs. Solo incluye el
 * cuerpo (con el enlace de un solo uso) cuando includeBody es true, es decir, fuera de
 * producción. En producción solo deja constancia de que el correo no se ha enviado.
 */
export class LogMailer implements Mailer {
  private readonly logger = new Logger('LogMailer');
  readonly sent: MailMessage[] = [];

  constructor(private readonly includeBody: boolean, private readonly keepInMemory = false) {}

  async send(message: MailMessage): Promise<void> {
    if (this.keepInMemory) this.sent.push(message);
    if (this.includeBody) {
      this.logger.log(`[correo no enviado: modo desarrollo] Para: ${message.to} · Asunto: ${message.subject}\n${message.text}`);
    } else {
      this.logger.warn(`Correo no enviado: no hay proveedor de correo configurado (asunto: ${message.subject}).`);
    }
  }
}
