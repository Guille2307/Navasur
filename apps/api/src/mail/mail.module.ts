import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LogMailer, MAILER, Mailer } from './mailer.js';
import { ResendMailer } from './resend-mailer.js';

/**
 * Elige el proveedor según MAIL_PROVIDER (ver ADR-0008): "resend" envía de verdad con
 * RESEND_API_KEY y MAIL_FROM; "log" (por defecto sin clave) solo escribe en los logs.
 */
export function createMailer(config: ConfigService): Mailer {
  if (config.get<string>('MAIL_PROVIDER') === 'resend') {
    return new ResendMailer(config.get<string>('RESEND_API_KEY')!, config.get<string>('MAIL_FROM')!);
  }
  const nodeEnv = config.get<string>('NODE_ENV') ?? 'development';
  return new LogMailer(nodeEnv !== 'production', nodeEnv === 'test');
}

@Global()
@Module({
  providers: [{ provide: MAILER, inject: [ConfigService], useFactory: createMailer }],
  exports: [MAILER],
})
export class MailModule {}
