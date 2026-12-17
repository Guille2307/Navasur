# Cambio: verificación de email, recuperar contraseña y correo con Resend

- Fecha: 2026-12-17
- Autor/agente: Claude (hilo del proyecto)
- Rama: develop
- Estado: Implementado en development
- PR/issue: N/A
- Tipo: `feat` / `security`

## Objetivo

Que las cuentas confirmen su correo antes de comprar, que se pueda recuperar la contraseña y que el registro deje de revelar si un email existe. Borrar el usuario de prueba `prueba.dev.*@example.com` de la base de development (autorizado por Guillermo).

## Alcance

- Incluido: tokens de un solo uso (`user_tokens`), endpoints `/api/auth/email/verify|resend` y `/api/auth/password/forgot|reset`, registro neutro (202, sin sesión), checkout bloqueado sin email verificado, interfaz `Mailer` con `ResendMailer` y `LogMailer`, pantallas `/verificar-email` y `/restablecer-contrasena`, «¿Olvidaste tu contraseña?» en Ingresar, aviso con «Reenviar correo» en Mi cuenta y en Datos y envío/Pago. Migración 004 que borra el usuario de prueba.
- No incluido: cuenta de Resend, dominio verificado y variables en Railway (las configura Guillermo); MFA de superusuario.

## Archivos y áreas afectadas

- `apps/api/src/mail/*`: interfaz de envío, Resend, modo logs y plantillas.
- `apps/api/src/auth/*`: tokens, límites por acción, servicio y controlador de acceso.
- `apps/api/src/database/migrations.ts`: 003 (`email_verified_at`, `user_tokens`) y 004 (limpieza del usuario de prueba).
- `apps/api/src/database.service.ts`: los `RAISE NOTICE` de migraciones salen en los logs.
- `apps/api/src/checkout.service.ts`: 403 sin email verificado.
- `apps/api/src/config/env.validation.ts`: `MAIL_PROVIDER`, `RESEND_API_KEY`, `MAIL_FROM`.
- `apps/web/src/app/pages/{sign-in,verify-email,reset-password,account,checkout}.page.ts`, `account/verify-notice.component.ts`, `account/link-token.ts`, `ui-texts.ts`, `styles.scss`.

## Documentación y decisiones

- Documentos actualizados: `docs/security.md`, `docs/architecture.md`, `docs/environments.md`, ADR-0007 (consecuencia sustituida).
- ADR relacionado: ADR-0008.
- Textos nuevos en `ui-texts.ts`; botones sin iconos, en lima (`.button`).

## Seguridad

- Tokens de 256 bits, solo SHA-256 en base de datos, caducidad 24 h (verificación) y 30 min (recuperación), un solo uso, los anteriores se invalidan al emitir uno nuevo.
- Token en el fragmento de la URL y consumido por `POST`.
- Respuestas neutras en registro y recuperación; correos en segundo plano.
- Límites: 3 correos/h por email o cuenta; 30 peticiones/15 min por IP en `/api/auth/email/*` y `/api/auth/password/*`.
- Cambiar la contraseña borra todas las sesiones y enlaces de recuperación y desbloquea el login.
- El modo logs solo escribe enlaces fuera de `NODE_ENV=production`.

## Datos y configuración

- Migración necesaria: Sí. 003 añade `users.email_verified_at` (las cuentas existentes quedan sin verificar) y `user_tokens`. 004 borra la cuenta `prueba.dev.<x>@example.com` con sesiones, direcciones, favoritos, enlaces y pedidos, solo si hay exactamente una coincidencia con rol `user`; deja el resultado en el log. En production no hay cuentas así: no hace nada.
- Variables nuevas: `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_PROVIDER` (opcional).
- Corrección tras verificar en Netlify: el enlace «Ingresar» de la cabecera ya no copia la URL con `#token=…` en `?volver=`; `safeReturnUrl` descarta fragmentos y las rutas de enlaces de correo.
- Rollback: revertir el commit; la columna y la tabla nuevas no molestan al código anterior. El borrado del usuario de prueba no se puede deshacer (autorizado).

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `ng build` |
| Build API | `OK` | `npm run build` |
| Tests | `OK` | API `npm test` (6 ficheros) y `npm run test:e2e` (24 tests, PostgreSQL 16 desechable); web `ng test` (5 ficheros). Migración 004 probada con 1 coincidencia (borra) y 2 (no borra) |
| Health/flujo funcional | ver abajo | navasur-development.netlify.app tras el despliegue |

## Despliegue

- Entorno previsto: `development`.
- Verificaciones posteriores: log de la migración 004 en `api-development`; registro → enlace en logs → confirmar; recuperar contraseña.
- Rollback: revertir en `develop`.

## Riesgos y siguientes pasos

- Pendiente: cuenta de Resend, dominio verificado (DNS) y `RESEND_API_KEY` + `MAIL_FROM` en Railway development y después production.
- Límites por email en memoria (una réplica).
