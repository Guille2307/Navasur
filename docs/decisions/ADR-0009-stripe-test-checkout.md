# ADR-0009: Pago con Stripe Checkout alojado, en modo prueba en development

- Fecha: 2026-12-17
- Estado: Aceptada
- Relacionado: ADR-0004 (API como autoridad de pagos), ADR-0007 (cuentas), ADR-0008 (verificación de email)

## Contexto

El camino de compra (cesta → «Tramitar pedido» → datos y envío → pago) ya exigía cuenta con email verificado y direcciones guardadas, pero el pago no estaba conectado: no había claves, el webhook no era idempotente, no existía el estado «cancelado» y la confirmación no leía el estado real del pedido. El responsable quiere una cuenta de Stripe de prueba reutilizable en otros proyectos suyos, así que nada de la cuenta debe ser específico de Navasur y toda la configuración debe llegar por variables de entorno.

## Decisión

1. **Stripe Checkout alojado** (redirección a `checkout.stripe.com`), no Payment Element embebido.
   - Los datos de tarjeta nunca pasan por la web ni por la API: el alcance PCI es el mínimo (SAQ A), sin JavaScript de Stripe en Angular ni clave pública.
   - Stripe resuelve 3D Secure/SCA, Apple Pay/Google Pay, idioma y validación de tarjeta.
   - Menos código y menos superficie: una llamada de servidor para crear la sesión y un webhook.
   - Coste: el cliente sale un momento de la web y la página de pago tiene la apariencia de Stripe (personalizable con logo y colores en el panel, sin código).
2. **Importes en servidor**. La web envía solo producto, formato y cantidad. La API calcula líneas y total desde PostgreSQL (`POST /api/checkout/quote` para el resumen y `POST /api/checkout/session` para pagar), siempre en EUR, y crea las líneas de Stripe con `price_data`; no hace falta crear productos en Stripe.
3. **Estados del pedido** (`apps/api/src/payments/order-status.ts`): `pending` (sesión creada), `processing` (Stripe espera un pago asíncrono o el importe no cuadra y requiere revisión), `paid`, `failed`, `cancelled` (sesión caducada o el cliente vuelve sin pagar), más `payment_session_failed` (Stripe no creó la sesión) y el antiguo `expired`. Un pedido pagado no retrocede nunca.
4. **El webhook firmado es la única fuente de «pagado»**. `POST /api/stripe/webhook` verifica `Stripe-Signature` con la librería oficial y el cuerpo sin parsear, registra cada evento en `stripe_events` (reintentos y duplicados son inocuos, en la misma transacción que el cambio de estado), comprueba que importe y moneda coinciden con el pedido y solo aplica transiciones permitidas. La página `/confirmacion` lee el estado de la API (con sondeo de unos 30 s), nunca de la URL.
5. **Cancelación verificada**. Stripe vuelve a `/pago-cancelado?pedido=…`; la web pide a la API cancelar y la API llama a `checkout.sessions.expire`. Solo si Stripe confirma la caducidad el pedido pasa a `cancelled`. Las sesiones caducan solas a la hora.
6. **Cuenta compartible entre proyectos**. Recomendado un *sandbox* de Stripe dedicado a pruebas. Cada sesión lleva `metadata.app = navasur` y `metadata.orderId`; el webhook responde 200 e ignora eventos de otras aplicaciones de la misma cuenta. Cada proyecto tiene su propio endpoint de webhook con su propio secreto.
7. **Claves solo por entorno** (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`; se admiten claves restringidas `rk_`). La API **no arranca con una clave live fuera de `NODE_ENV=production`**, y en production con `REQUIRE_STRIPE_CONFIG=true` exige clave live y secreto de webhook (`apps/api/src/payments/stripe-mode.ts`). Stripe queda detrás de la interfaz `StripeGateway` para poder probar sin red.

## Consecuencias

- Hasta que el responsable ponga las claves de prueba en Railway `api-development`, la página de pago muestra «El pago con tarjeta todavía no está activo».
- El envío es gratuito y fijo en la sesión de Stripe; IVA incluido en el precio. Tarifas de envío e impuestos reales quedan pendientes (production-readiness.md).
- Migración `005`: estado `cancelled`, columna `paid_at` y tabla `stripe_events`.

## Alternativas descartadas

- **Payment Element embebido**: la tarjeta se escribe dentro de la web (iframe de Stripe), mejor continuidad visual, pero requiere Stripe.js y clave pública en Angular, más estados de UI (SCA, errores, reintentos) y más código que mantener. Se puede adoptar después sin cambiar pedidos ni webhook.
- **Confirmar el pago al volver el navegador** (`session_id` en la URL): el navegador no es fuente de verdad.
- **Productos y precios creados en Stripe**: duplicaría el catálogo y ataría la cuenta de prueba a Navasur.
