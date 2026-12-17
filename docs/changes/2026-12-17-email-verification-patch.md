# Cambio: parche temporal para comprar sin email confirmado (EMAIL_VERIFICATION_REQUIRED)

- Fecha: 2026-12-17
- Autor/agente: Claude (pedido por Guillermo)
- Rama: develop
- Estado: Temporal, **revertir antes de producción**
- PR/issue: N/A
- Tipo: `feat`

## Objetivo

Poder probar el pago con Stripe en development mientras Resend no está configurado: sin correo no llega el enlace de confirmación y la API (y la web) no dejaban tramitar pedidos a cuentas sin verificar.

## Alcance

- Incluido: variable `EMAIL_VERIFICATION_REQUIRED` en la API (por defecto `true`). Con `false`, `CheckoutService.createSession` no exige email confirmado; `/api/auth/me` devuelve `emailVerificationRequired` y la web (`AuthStore.checkoutBlockedByEmail`) deja de mostrar el bloqueo en Datos y envío / Pago. El aviso y «Reenviar correo» de Mi cuenta siguen.
- No incluido: no se borra código de verificación; el resto de la verificación (enlaces, tokens, reenvío) funciona igual.

## Seguridad

- La API **no arranca** con `EMAIL_VERIFICATION_REQUIRED=false` si `NODE_ENV=production` o si `STRIPE_SECRET_KEY` es live (`env.validation.ts`).
- Al arrancar con el parche, `CheckoutService` deja un aviso en los logs: `EMAIL_VERIFICATION_REQUIRED=false: se permiten pedidos de cuentas sin email confirmado…`.
- Si la web y la API no coinciden, manda la API: un 403 al iniciar el pago vuelve a mostrar el aviso de confirmar el correo.

## Datos y configuración

- Migración: No.
- Variable nueva: `EMAIL_VERIFICATION_REQUIRED` (`true` por defecto). Para activar el parche: `EMAIL_VERIFICATION_REQUIRED=false` en Railway `api-development`.
- Rollback: borrar la variable o ponerla a `true` (sin redeploy de código). Pendiente obligatorio en `docs/production-readiness.md` §5 y `docs/agent-coordination/CURRENT.md`.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npx ng build` |
| Build API | `OK` | `npx nest build` |
| Tests API | `OK` | `npx vitest run` (30) y `npm run test:e2e` con PostgreSQL local (34); nuevos en `auth/email-verification.spec.ts`: por defecto exige, con `false` pasa al siguiente control, rechazo en production y aviso en logs |
| Tests web | `OK` | `npx ng test --watch=false` (30); nuevos en `account/auth.store.spec.ts` para ambos modos |

## Despliegue

- Entorno previsto: `development`. Tras desplegar, poner `EMAIL_VERIFICATION_REQUIRED=false` en `api-development`.
