import { ConfigService } from '@nestjs/config';

/**
 * PARCHE TEMPORAL (2026-12-17): mientras el correo (Resend) no esté configurado en development,
 * EMAIL_VERIFICATION_REQUIRED=false deja tramitar pedidos a cuentas sin email confirmado para poder
 * probar Stripe. Por defecto (variable ausente) se exige la verificación. La API no arranca con el
 * parche activo en production ni con claves live de Stripe (env.validation.ts).
 * Pendiente obligatorio antes de producción: borrar la variable o ponerla a true (docs/production-readiness.md).
 */
export function isEmailVerificationRequired(config: ConfigService): boolean {
  return config.get<boolean>('EMAIL_VERIFICATION_REQUIRED') !== false;
}

export const EMAIL_VERIFICATION_DISABLED_WARNING =
  'EMAIL_VERIFICATION_REQUIRED=false: se permiten pedidos de cuentas sin email confirmado. Parche temporal solo para development; revertir antes de producción.';
