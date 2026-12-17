# Cambio: Stripe de prueba en todo el camino de compra

- Fecha: 2026-12-17
- Autor/agente: Claude (hilo del proyecto «Integrar Stripe de prueba en la compra»)
- Rama: develop
- Estado: Implementado en development, a falta de las claves de prueba en Railway
- PR/issue: N/A
- Tipo: `feat` / `security`

## Objetivo

Que se pueda comprar de principio a fin en development con Stripe en modo prueba, con importes calculados en la API, pago confirmado solo por webhook firmado, pedidos con estado y «Mis pedidos» real. La cuenta de Stripe de prueba debe poder reutilizarse en otros proyectos del responsable.

## Alcance

- Incluido: Stripe Checkout alojado; `POST /api/checkout/quote`; `GET /api/checkout/orders/:id`; `POST /api/checkout/orders/:id/cancel`; webhook idempotente (`stripe_events`) con transiciones de estado y comprobación de importe; estado `cancelled` y `paid_at` (migración 005); `metadata.app=navasur` para compartir cuenta; rechazo de claves live fuera de production y exigencia de live en production con `REQUIRE_STRIPE_CONFIG=true`; páginas web «Pago y resumen» (líneas y total de la API, aviso de modo prueba), `/confirmacion` (estado real con sondeo, vacía la cesta) y `/pago-cancelado`; textos en `ui-texts.ts`.
- No incluido: claves (las pone el responsable), envío/impuestos reales, correo de confirmación de pedido, stock, reembolsos desde la web, production.

## Archivos y áreas afectadas

- `apps/api/src/payments/`: `stripe-mode.ts` (modo y reglas de arranque), `order-status.ts` (estados y transiciones), `stripe-gateway.ts` (interfaz y SDK).
- `apps/api/src/checkout.service.ts`, `checkout.controller.ts`, `app.module.ts`, `app.setup.ts` (rate limit de las rutas nuevas), `config/env.validation.ts`, `database/migrations.ts` (005), `account/account.service.ts`.
- `apps/api/test/checkout.e2e-spec.ts`, `apps/api/vitest.config.e2e.ts` (suites e2e en serie: comparten base de datos).
- `apps/web/src/app/pages/checkout.page.ts`, `api-client.ts`, `app.routes.ts`, `ui-texts.ts`, `styles.scss`, `api-client.spec.ts`.

## Documentación y decisiones

- Documentos actualizados: `payments-stripe.md` (reescrito con pasos de cuenta, tarjetas y CLI), `production-readiness.md` §5, `architecture.md`, `environments.md`, `README.md`, `agent-coordination/CURRENT.md`, `CHANGELOG.md`.
- ADR relacionado: ADR-0009 (nuevo), ADR-0004.

## Seguridad

- Entradas externas: cesta (solo slug, formato y cantidad; `forbidNonWhitelisted` rechaza precios), id de pedido (UUID, solo el dueño), webhook (firma verificada sobre el cuerpo sin parsear).
- Controles: precios desde PostgreSQL; moneda EUR forzada; importe del evento contrastado con el pedido; idempotencia por id de evento en transacción con `SELECT … FOR UPDATE`; un pedido pagado no retrocede; cancelación solo si Stripe confirma la caducidad; sin clave pública ni Stripe.js en la web; claves live bloqueadas fuera de production.
- Rate limits nuevos: `/api/checkout/quote` 60/min, `/api/checkout/orders` 60/min por IP. Respuestas de pedidos con `Cache-Control: no-store`.

## Datos y configuración

- Migración necesaria: Sí. `2026-12-17-005-stripe-orders`: amplía el CHECK de `orders.status` con `cancelled`, añade `orders.paid_at` y crea `stripe_events`. Aditiva.
- Variables: `STRIPE_SECRET_KEY` (ahora admite `rk_`), `STRIPE_WEBHOOK_SECRET`. Sin variables nuevas.
- Rollback: revertir el commit; la migración es compatible con el código anterior (solo añade un estado y columnas/tablas).

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npx ng build` en el contenedor |
| Build API | `OK` | `npm run build` y `tsc --noEmit` |
| Tests | `OK` | API `npm test` 26/26; `npm run test:e2e` 34/34 con PostgreSQL 16 desechable; web `ng test` 19/19 |
| Health/flujo funcional | Ver despliegue | Pago real de prueba pendiente de las claves |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: ver historial de `develop`.
- Verificaciones posteriores: health de `api-development`, migración 005 en logs, `/pago` muestra «El pago con tarjeta todavía no está activo» hasta tener claves.
- Rollback: revertir el commit en `develop`.

## Riesgos y siguientes pasos

- Riesgos: eventos de otros proyectos en la misma cuenta (se ignoran por `metadata.app`); reembolsos hechos en el panel no cambian el estado del pedido.
- Pendientes: claves de prueba y webhook en Railway (Guillermo), compra de prueba de punta a punta, resto de `production-readiness.md` §5.
- Fecha o condición de cierre: compra de prueba `4242…` confirmada como «Pagado» en development.
