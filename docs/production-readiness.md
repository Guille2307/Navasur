# Pendientes para activar producción

Lista viva de lo que falta antes de promover `develop` a `main` y abrir la web en producción. Producción **no** se toca hasta que el responsable lo decida (AGENTS.md). Al cerrar un punto, márcalo con `[x]`, añade fecha y el registro de cambio que lo cierra.

Estado: `Pendiente` salvo donde se indique. Última revisión: 2026-12-17.

## 0. OBLIGATORIO: revertir el parche de verificación de email

Parche temporal pedido por Guillermo el 2026-12-17 para probar Stripe mientras Resend no está configurado ([registro](changes/2026-12-17-email-verification-patch.md)). Con `EMAIL_VERIFICATION_REQUIRED=false` la API deja tramitar pedidos a cuentas con el email sin confirmar.

- [ ] Railway `api-development`: borrar `EMAIL_VERIFICATION_REQUIRED` o ponerla a `true` en cuanto Resend funcione (sección 1), y comprobar en los logs que ya no aparece el aviso `EMAIL_VERIFICATION_REQUIRED=false` de `CheckoutService`.
- [ ] Confirmar que el servicio de producción (`api`) **no** tiene la variable. La API se niega a arrancar con ella a `false` en production o con claves live, pero no hay que depender solo de eso.
- [ ] Opcional: retirar el código del parche (`apps/api/src/auth/email-verification.ts` y sus usos) cuando ya no haga falta.

## 1. Correo transaccional (Resend) — bloqueado por acceso al dominio del cliente

Sin esto no salen los correos de confirmación de cuenta ni de recuperación de contraseña (ADR-0008). En development los enlaces se leen en los logs de `api-development`; en production no se envía nada.

- [ ] Acceso al DNS del dominio del cliente (Guillermo, pendiente a 2026-12-17).
- [ ] Cuenta en Resend y dominio remitente añadido.
- [ ] Registros DNS de Resend (SPF, DKIM y, recomendado, DMARC) publicados y dominio en estado verificado.
- [ ] API key de Resend con permiso solo de envío; una por entorno si es posible.
- [ ] Railway `api-development`: `RESEND_API_KEY` y `MAIL_FROM` (`Navasur <no-responder@dominio>`).
- [ ] Probar en development el ciclo completo con un buzón real: registro → correo de confirmación → confirmar → «Reenviar correo» → «¿Olvidaste tu contraseña?» → nueva contraseña → las otras sesiones se cierran. Revisar que no cae en spam.
- [ ] Railway servicio de producción (`api`): `RESEND_API_KEY` y `MAIL_FROM`.
- [ ] Repetir la prueba del ciclo en production tras el despliegue.

## 2. Base de datos de producción y migraciones

- [ ] Al desplegar `main`, la API aplica sola las migraciones pendientes al arrancar (`apps/api/src/database/migrations.ts`): `001` usuarios y sesiones, `002` direcciones, favoritos y pedidos de usuario, `003` verificación de email y `user_tokens`, `004` limpieza del usuario de prueba de development (en production no encuentra coincidencias y no hace nada; deja el resultado en el log).
- [ ] Revisar en los logs de `api` que aparecen `Migration applied: …` para todas y que no hay errores.
- [ ] Copia de seguridad o punto de restauración de PostgreSQL de producción antes del primer despliegue con cuentas.
- [ ] Revisión de backups, restauración y retención de datos (security.md).

## 3. Superusuario

- [ ] Railway `api` (production): `SUPERUSER_EMAIL` y `SUPERUSER_PASSWORD` (mínimo 12 caracteres; `SUPERUSER_NAME` opcional). Se crea al arrancar si el email no existe y nace con el email verificado. Después se pueden borrar las variables.
- [ ] Lo mismo en `api-development` si se quiere probar el rol (aún sin configurar).
- [ ] MFA para `superuser` antes de activar el panel de administración.

## 4. Media e imágenes

- [ ] Dominio personalizado para el bucket `navasur-production-public` (zona DNS en Cloudflare) y variable de repositorio `NAVASUR_PUBLIC_MEDIA_BASE_URL_PRODUCTION` (deployment.md, storage-r2.md). Mientras esté vacía, production usa los assets locales de Netlify.
- [ ] Subir al bucket de producción, con la misma ruta que en development, las imágenes de las tarjetas de aceites: `drive/card-acero-white.webp`, `drive/card-limitada-white.webp`, `drive/card-familia.webp`, y el resto de `drive/…` y `recipes/…` que use la web.
- [ ] Vídeo corporativo `navasur-v1.mp4` (≈160 MB, solo está en R2 development; no hay copia local): subirlo al bucket de producción antes de publicar `/origen`.

## 5. Pagos (Stripe)

- [x] Camino de compra con Stripe Checkout en modo prueba implementado (2026-12-17, ADR-0009, `docs/changes/2026-12-17-stripe-test-checkout.md`).
- [ ] Claves de prueba en Railway `api-development` (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`) y webhook de prueba creado (Guillermo; pasos en `payments-stripe.md`).
- [ ] Compra de prueba completa en development: `4242…` → «Pagado» en `/confirmacion` y en Mis pedidos; tarjeta rechazada; cancelar desde Stripe → «Cancelado»; reenviar un evento desde el panel de Stripe y comprobar que no cambia nada.
- [ ] Cuenta de Stripe **del cliente** (no la de pruebas compartida) activada: datos fiscales, cuenta bancaria, descriptor del cargo, logo y colores en *Branding*.
- [ ] Métodos de pago que se ofrecerán (tarjeta, Apple Pay/Google Pay, Bizum si Stripe lo permite) activados en esa cuenta.
- [ ] Gastos de envío reales: hoy la sesión pone «Envío estándar» gratis y fijo; definir tarifas (por peso, cajas o zona, Baleares/Canarias) y llevarlas a la API.
- [ ] Impuestos: hoy el precio se trata como IVA incluido sin desglose; confirmar con el cliente y, si hace falta, Stripe Tax o desglose en factura.
- [ ] Facturas o recibos: decidir si Stripe envía recibo por email (*Settings → Emails*) o la web genera factura con NIF de la dirección de facturación.
- [ ] Correo de confirmación de pedido al cliente y aviso interno de pedido pagado (depende de Resend, sección 1).
- [ ] Railway `api` (production): `STRIPE_SECRET_KEY` live (mejor restringida `rk_live_`), `STRIPE_WEBHOOK_SECRET` live y `REQUIRE_STRIPE_CONFIG=true`. La API se niega a arrancar si falta algo o si la clave no es live.
- [ ] Webhook live a `https://api-production-e6d141e7.up.railway.app/api/stripe/webhook` (o al dominio definitivo) con los 4 eventos `checkout.session.*` de `payments-stripe.md`.
- [ ] Prueba controlada en production con una compra real pequeña y reembolso desde el panel de Stripe.
- [ ] Alertas o revisión diaria de pedidos `processing` (importe que no cuadra) y `pending` antiguos; procedimiento de reembolso documentado (hoy los reembolsos se hacen en el panel y no cambian el estado del pedido).
- [ ] Stock: hoy no se descuenta stock al pagar.

## 6. Contenido y negocio por validar con el cliente

- [ ] Precios, impuestos, gastos de envío, stock y formatos definitivos del catálogo.
- [ ] Textos legales (`/privacidad`, `/terminos`) y política de cookies: revisión jurídica y comercial.
- [ ] Fichas de recetas y momentos (12): contenido pendiente de validación del cliente.
- [ ] Nicoliva y otros textos con placeholders.
- [ ] Formularios de contacto y «Soy profesional»: hoy no tienen backend.

## 7. Infraestructura y despliegue

- [ ] Secretos de GitHub Actions con permisos mínimos y aprobación manual del entorno `production` de GitHub.
- [ ] Dominio definitivo de la web en Netlify production y `PUBLIC_WEB_URL`/`CORS_ORIGINS` de la API de producción apuntando a él (los enlaces de los correos usan `PUBLIC_WEB_URL`).
- [ ] Si la API pasa a más de una réplica: mover a PostgreSQL o Redis los límites de intentos de login y de envío de correos (hoy en memoria).
- [ ] Sustituir `STORAGE_ADMIN_API_KEY` por autenticación de agencia antes de activar el panel.

## Referencias

ADR-0007 y ADR-0008, `security.md` (Producción bloqueada hasta completar), `payments-stripe.md`, `storage-r2.md`, `deployment.md`, `environments.md`.
