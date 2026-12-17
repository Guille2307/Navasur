# Pase a producción: checklist

Lista ordenada de todo lo que hay que hacer para promover `develop` a `main` y abrir la web en producción. Producción **no** se toca sin permiso expreso de Guillermo (AGENTS.md). Se sigue en orden: cada bloque depende de los anteriores.

- **Quién**: Guillermo (técnico y cuentas), Cliente (Navasur: negocio, contenido, dominio, cuenta bancaria), Claude (código, documentación y comprobaciones; nunca escribe claves ni contraseñas).
- **Cómo se marca**: `[x]`, fecha y registro de cambio (`docs/changes/`) que lo cierra.
- Claves y contraseñas solo en Railway, Netlify, GitHub Secrets, Stripe o Resend. Nunca en el repo, el chat, capturas o documentación.

Estado a 2026-12-17: en development funcionan registro, cuentas, verificación por enlace (en logs, sin correo real) y compra con Stripe sandbox (confirmado por Guillermo). Producción sin tocar.

## 1. Decisiones y contenido del cliente (bloquea todo lo demás)

- [ ] **Precios, formatos y stock definitivos** del catálogo (`apps/api/src/catalog.seed.ts`). Quién: Cliente; Claude los aplica. Verificación: `/catalogo`, fichas y `POST /api/checkout/quote` devuelven los precios acordados.
- [ ] **Gastos de envío**: hoy la sesión de Stripe pone «Envío estándar» gratis y fijo. Decidir tarifas (por cajas, peso o zona; Baleares, Canarias, Ceuta y Melilla) y plazos. Quién: Cliente decide, Claude lo lleva a la API. Verificación: el resumen de `/pago` y la página de Stripe muestran el envío correcto en cada zona.
- [ ] **IVA**: hoy los precios se tratan como IVA incluido y sin desglose. Confirmar tipo y si hace falta desglose o Stripe Tax. Quién: Cliente o su gestoría. Verificación: recibo o factura de prueba con el IVA correcto.
- [ ] **Recibos o facturas**: elegir entre el recibo por email de Stripe (*Settings → Customer emails*) o una factura propia con el NIF de la dirección de facturación. Quién: Cliente decide, Guillermo lo configura. Verificación: la compra de prueba (§12) genera el documento esperado.
- [ ] **Contenido pendiente de validar**: 12 fichas de recetas y momentos, Nicoliva y los textos con marcador de posición. Quién: Cliente. Verificación: revisión página a página en development.
- [ ] **Formularios de Contacto y «Soy profesional»**: hoy no tienen backend. Decidir el destino (correo con Resend o CRM) o retirarlos. Quién: Cliente decide, Claude lo implementa. Verificación: un envío de prueba llega al buzón acordado.
- [ ] **Stock**: hoy no se descuenta al pagar. Decidir si se gestiona en la web o a mano. Quién: Cliente.

## 2. Legal, cookies y RGPD

- [ ] **Aviso legal (LSSI)** con razón social, NIF, domicilio y datos registrales: hoy no hay página. Quién: Cliente da los datos, Claude crea la página y el enlace del pie.
- [ ] **Política de privacidad** (`/privacidad`): responsable, finalidades (cuenta, pedidos, envíos), base legal, plazos, encargados (Railway, Netlify, Cloudflare, Stripe, Resend) y derechos. Quién: Cliente o su asesor revisa, Claude aplica. Verificación: el texto aprobado está publicado.
- [ ] **Condiciones de compra** (`/terminos`): precios con IVA, envío, plazos, **desistimiento de 14 días** con formulario, devoluciones y garantías. Quién: Cliente o asesor.
- [ ] **Cookies**: hoy solo hay una cookie técnica de sesión (`__Host-navasur_session`) y la cesta en `localStorage`, que no necesitan consentimiento. Si se añade analítica o vídeo de terceros, hará falta un banner de consentimiento. Quién: Claude revisa antes del pase. Verificación: en las DevTools solo aparece la cookie técnica sin haber aceptado nada.
- [ ] **Casilla de aceptación** en `/pago` enlazada a las condiciones y la privacidad definitivas. Quién: Claude.

## 3. Dominio y DNS

- [ ] **Acceso al DNS del dominio** del cliente. Quién: Cliente da el acceso, Guillermo lo usa. Bloquea §4 y §7.
- [ ] **Web**: dominio definitivo (por ejemplo `www.navasur.es` y el dominio raíz redirigido) en Netlify, sitio de producción, con HTTPS automático. Quién: Guillermo. Verificación: `https://<dominio>` carga con certificado válido y sin avisos de contenido mixto.
- [ ] **API**: se puede dejar en `api-production-e6d141e7.up.railway.app`, porque la web la llama por el proxy `/api` de Netlify en su mismo origen. Un subdominio propio (`api.<dominio>`) es opcional. Quién: Guillermo.
- [ ] **Media**: dominio propio para el bucket `navasur-production-public` (por ejemplo `media.<dominio>`, con la zona en Cloudflare). Quién: Guillermo. Detalle en §7.

## 4. Correo transaccional con Resend

Sin esto no salen los correos de confirmación de cuenta ni de recuperación de contraseña (ADR-0008). En producción no se manda nada y los enlaces no aparecen en los logs.

- [ ] Cuenta en Resend y **dominio remitente** añadido (mejor un subdominio, por ejemplo `envios.<dominio>`). Quién: Guillermo.
- [ ] **DNS de Resend**: SPF, DKIM (CNAME o TXT que indique Resend) y DMARC recomendado (`v=DMARC1; p=none; rua=…` para empezar). Quién: Guillermo. Verificación: el dominio sale como *Verified* en Resend.
- [ ] **Una API key por entorno**, con permiso solo de envío. Quién: Guillermo.
- [ ] Railway `api-development`: `RESEND_API_KEY` y `MAIL_FROM` (`Navasur <no-responder@envios.dominio>`). Quién: Guillermo. Verificación (Claude y Guillermo): ciclo completo con un buzón real, que es registro → correo → confirmar → «Reenviar correo» → «¿Olvidaste tu contraseña?» → nueva contraseña → las otras sesiones se cierran. Revisar que no cae en spam (Gmail: «Mostrar original» con SPF, DKIM y DMARC en PASS).
- [ ] Railway `api` (producción): `RESEND_API_KEY` y `MAIL_FROM`. Quién: Guillermo. Verificación en §12.
- [ ] Opcional antes de abrir: **correo de confirmación de pedido** al cliente y aviso interno de pedido pagado. Quién: Claude (código) cuando Resend funcione.

## 5. Revertir el parche EMAIL_VERIFICATION_REQUIRED (obligatorio)

Parche temporal del 2026-12-17 para probar Stripe sin correo ([registro](changes/2026-12-17-email-verification-patch.md)). Con `EMAIL_VERIFICATION_REQUIRED=false` la API deja comprar a cuentas con el email sin confirmar. La API **no arranca** en producción con `false` ni con claves live, pero no hay que depender solo de eso.

- [ ] En cuanto Resend funcione (§4): en Railway `api-development`, **borrar** `EMAIL_VERIFICATION_REQUIRED` (o ponerla a `true`) y redesplegar. Quién: Guillermo. Verificación (Claude): con una cuenta sin confirmar, `/pago` muestra el aviso de confirmar el correo y `POST /api/checkout/session` responde 403. En los logs ya no aparece el aviso `EMAIL_VERIFICATION_REQUIRED=false`.
- [ ] Confirmar que el servicio `api` (producción) **no tiene** esa variable. Quién: Guillermo o Claude (Railway, lista de variables).
- [ ] Opcional: retirar el código del parche (`apps/api/src/auth/email-verification.ts` y sus usos). Quién: Claude, con permiso.

## 6. Stripe real

Hoy development usa el sandbox «Pruebas» de Guillermo, que sirve para varios proyectos. Producción usa **la cuenta de Stripe del cliente**, no esa (ADR-0009, `payments-stripe.md`).

- [ ] **Cuenta de Stripe del cliente activada**: datos fiscales, titular, cuenta bancaria para los cobros, descriptor del cargo (por ejemplo `NAVASUR`), email de soporte, y logo y colores en *Settings → Branding*. Quién: Cliente, con ayuda de Guillermo.
- [ ] **Métodos de pago** activos en *Settings → Payment methods*: tarjeta, Apple Pay y Google Pay (y Bizum o SEPA si se quieren y Stripe los ofrece). Quién: Cliente o Guillermo.
- [ ] **Clave live**: lo mejor es una clave restringida `rk_live_…` con escritura en *Checkout Sessions*. Quién: Guillermo. Va solo a Railway `api`, en `STRIPE_SECRET_KEY`.
- [ ] **Webhook de producción** en la cuenta del cliente (modo live), en *Developers → Webhooks → Add endpoint*. Quién: Guillermo.
  - URL: `https://api-production-e6d141e7.up.railway.app/api/stripe/webhook` (o `https://api.<dominio>/api/stripe/webhook` si hay subdominio).
  - Eventos: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
  - Copiar el *Signing secret* a Railway `api` como `STRIPE_WEBHOOK_SECRET`.
- [ ] Railway `api`: `REQUIRE_STRIPE_CONFIG=true`. Con eso la API se niega a arrancar si falta la clave o el secreto del webhook, o si la clave no es live. Quién: Guillermo. Verificación (Claude): `POST /api/checkout/quote` en producción devuelve `payments: { enabled: true, mode: "live" }`.
- [ ] **Procedimiento de reembolso**: se hace en el panel de Stripe, y hoy el estado del pedido en la web no cambia. Documentar quién lo hace y cómo se avisa al cliente. Quién: Cliente y Guillermo.
- [ ] **Revisión diaria** de pedidos `processing` (importe que no cuadra) y `pending` antiguos hasta que haya panel de administración. Quién: Guillermo.

## 7. Imágenes y vídeo en R2 de producción

- [ ] Habilitar el dominio propio del bucket `navasur-production-public` (§3). Quién: Guillermo.
- [ ] **Subir al bucket de producción**, con la misma ruta que en development, todo `drive/…` y `recipes/…` que use la web. Incluye `drive/card-acero-white.webp`, `drive/card-limitada-white.webp` y `drive/card-familia.webp`. Quién: Claude (conector Cloudflare, con permiso) o Guillermo. Verificación: misma lista de objetos en los dos buckets; Claude puede compararla.
- [ ] **Vídeo corporativo `navasur-v1.mp4`** (unos 160 MB, solo está en R2 development y no hay copia local): copiarlo al bucket de producción. Quién: Guillermo (por tamaño). Verificación: `/origen` en producción reproduce el vídeo.
- [ ] Variable de repositorio de GitHub `NAVASUR_PUBLIC_MEDIA_BASE_URL_PRODUCTION` = `https://media.<dominio>`. Mientras esté vacía, producción usa las imágenes locales de Netlify. Quién: Guillermo. Verificación: en producción las imágenes cargan desde `media.<dominio>` y ninguna da 404 (pestaña Red).

## 8. Variables de entorno de producción

Railway, servicio `api` (entorno production). Quién: Guillermo. Verificación: Claude lista los **nombres** de las variables con el conector de Railway (sin ver valores) y comprueba `/api/health`.

| Variable | Valor |
| --- | --- |
| `NODE_ENV` | `production` |
| `PUBLIC_WEB_URL` | `https://<dominio definitivo>` (se usa en los enlaces de los correos y en las vueltas de Stripe; HTTPS obligatorio) |
| `CORS_ORIGINS` | `https://<dominio definitivo>` (y `https://navasur.netlify.app` mientras se use) |
| `DATABASE_URL` | referencia al PostgreSQL de producción de Railway |
| `DATABASE_SSL` | `true` |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / `REQUIRE_STRIPE_CONFIG` | §6 |
| `RESEND_API_KEY` / `MAIL_FROM` | §4 |
| `SUPERUSER_EMAIL` / `SUPERUSER_PASSWORD` | §10, y borrarlas después |
| `R2_*` | credenciales limitadas a `navasur-production` |
| `EMAIL_VERIFICATION_REQUIRED` | **no debe existir** (§5) |

GitHub y Netlify:

- [ ] El job *Deploy production* de `ci-cd.yml` construye la web con `NAVASUR_API_PROXY_TARGET=https://api-production-e6d141e7.up.railway.app`, que genera la regla de proxy `/api/*` de Netlify. Si la API cambia de dominio, hay que actualizar esa línea. Quién: Claude. Verificación: en producción `https://<dominio>/api/health` responde `{"status":"ok"}` (pasa por Netlify).
- [ ] Secretos `NETLIFY_SITE_ID_PRODUCTION`, `NETLIFY_AUTH_TOKEN` y `RAILWAY_TOKEN` con permisos mínimos, y **aprobación manual** obligatoria en el entorno `production` de GitHub. Quién: Guillermo.
- [ ] **Cookies y HTTPS**: con `PUBLIC_WEB_URL` en HTTPS la sesión usa la cookie `__Host-navasur_session` (Secure, HttpOnly, SameSite=Lax, sin dominio). Funciona porque la web llama a la API en su mismo origen. Verificación (Claude): tras ingresar en producción, en las DevTools aparece esa cookie con Secure y HttpOnly, y `/api/auth/me` devuelve el usuario.

## 9. Base de datos: copia de seguridad y migraciones

- [ ] **Copia de seguridad** del PostgreSQL de producción justo antes del despliegue (backup de Railway o `pg_dump`). Quién: Guillermo. Verificación: el backup aparece con fecha y hora en Railway.
- [ ] Al arrancar, la API aplica sola las migraciones pendientes (`apps/api/src/database/migrations.ts`): `001` usuarios y sesiones, `002` direcciones, favoritos y pedidos, `003` verificación de email, `004` limpieza del usuario de prueba de development (en producción no hace nada y lo deja en el log), `005` estados de Stripe y `stripe_events`. Verificación (Claude): en los logs de `api` aparece `Migration applied: …` para cada una, sin errores, y `/api/health` da `database: up`.
- [ ] Revisar backups automáticos, retención y una restauración de prueba (`security.md`). Quién: Guillermo.

## 10. Superusuario

- [ ] Railway `api`: `SUPERUSER_EMAIL` y `SUPERUSER_PASSWORD` (mínimo 12 caracteres; `SUPERUSER_NAME` opcional). Se crea al arrancar, ya verificado. Quién: Guillermo. Verificación: ingresar con esa cuenta y que `GET /api/admin/status` responda 200. Después, **borrar las dos variables**.
- [ ] MFA para `superuser` antes de activar el panel de administración (aún no existe). Quién: Claude, cuando haya panel.

## 11. Datos de prueba

- [ ] La base de producción es independiente: las cuentas y pedidos de prueba de development (incluidos los del sandbox de Stripe) **no pasan** a producción. No hay que copiar datos de development.
- [ ] Tras la prueba final (§12), anular o marcar el pedido real de prueba y decidir si se borra la cuenta usada. Quién: Guillermo.
- [ ] Opcional: limpiar en development las cuentas `@example.com` y los pedidos de prueba con una migración con guardas, como la `004`. Quién: Claude, con permiso.

## 12. Despliegue y pruebas finales en producción

- [ ] Promover `develop` a `main` (pull request y merge) con el visto bueno de Guillermo. Aprobar el entorno `production` en GitHub Actions. Quién: Guillermo aprueba, Claude prepara.
- [ ] **Humo**: inicio, catálogo, fichas, recetas, origen (vídeo), contacto y legales cargan sin errores de consola ni 404. Quién: Claude.
- [ ] **Cuentas**: registro con un buzón real → correo recibido → confirmar → ingresar → recuperar contraseña. Quién: Guillermo, con el buzón; Claude comprueba.
- [ ] **Compra real pequeña** (el formato más barato) con una tarjeta real: `/confirmacion` pasa a «Pagado», el pedido aparece en Mis pedidos, el webhook sale como 200 en Stripe y llega el recibo. Quién: Guillermo paga, Claude comprueba la web y los logs.
- [ ] **Reembolso** de esa compra desde el panel de Stripe y comprobar que llega a la tarjeta. Quién: Guillermo.
- [ ] **Cancelación**: abrir el pago y volver desde Stripe → «Cancelado». Quién: Claude o Guillermo.

## 13. Plan de vuelta atrás

- **Web (Netlify)**: en *Deploys*, publicar el despliegue anterior (*Publish deploy*). Es inmediato y no toca datos.
- **API (Railway)**: *Rollback* al despliegue anterior del servicio `api`. Las migraciones son aditivas, así que el código anterior funciona con el esquema nuevo. **No** se deshacen migraciones sin backup, migración inversa y autorización.
- **Pagos**: si hay un problema con los cobros, quitar `STRIPE_SECRET_KEY` de `api` y poner `REQUIRE_STRIPE_CONFIG=false`. La web muestra «El pago con tarjeta todavía no está activo» y no se crean cobros. Los pedidos ya pagados siguen en Stripe y en la base de datos.
- **Imágenes**: vaciar `NAVASUR_PUBLIC_MEDIA_BASE_URL_PRODUCTION` y redesplegar. La web vuelve a las imágenes locales.
- **Base de datos**: restaurar el backup de §9 solo como último recurso, porque pierde los pedidos posteriores (antes hay que exportarlos de Stripe).
- Después de cualquier vuelta atrás: registro en `docs/changes/` con la causa, la versión recuperada, el impacto y el plan (`deployment.md`, `operations/incident-response.md`).

## 14. Después de abrir

- [ ] Si la API pasa a tener más de una réplica: mover a PostgreSQL o Redis los límites de intentos de login y de envío de correos (hoy están en memoria). Quién: Claude.
- [ ] Sustituir `STORAGE_ADMIN_API_KEY` por autenticación de agencia antes de activar el panel. Quién: Claude.
- [ ] Alertas de salud (`/api/health`) y de errores. Quién: Guillermo.

## Referencias

ADR-0007, ADR-0008 y ADR-0009; `payments-stripe.md`, `security.md`, `storage-r2.md`, `deployment.md`, `environments.md`, `operations/`.
