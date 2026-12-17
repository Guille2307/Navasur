# Pagos con Stripe

## Estado

- **Implementado (2026-12-17)**: camino de compra completo con Stripe Checkout alojado en **modo prueba** para development (ADR-0009): resumen con precios de la API, sesión de pago, páginas de éxito y cancelación, webhook firmado e idempotente, estados del pedido y «Mis pedidos» con los pedidos reales.
- **Pendiente del responsable**: crear la cuenta/sandbox de Stripe y poner las claves de prueba en Railway `api-development` (pasos abajo). Mientras tanto, la página de pago dice que el pago no está activo.
- **Pendiente para production**: ver `production-readiness.md`, sección 5. No se activan pagos reales sin esa lista.

## Reglas de negocio

- El navegador envía producto, formato y cantidad; nunca un precio. La API ignora cualquier otro campo (400 si llega).
- La API resuelve precios en PostgreSQL y calcula líneas y total en céntimos, siempre en EUR.
- El pedido se crea como `pending` con la instantánea de líneas, direcciones y total antes de ir a Stripe.
- «Pagado» solo lo decide el webhook firmado de Stripe, nunca el regreso del navegador.
- Los eventos repetidos son inocuos (tabla `stripe_events`); un pedido pagado nunca retrocede.
- Si el importe o la moneda del evento no coinciden con el pedido, queda en `processing` y se registra un error para revisarlo.

## Estados del pedido

| Estado | Texto en la web | Cuándo |
| --- | --- | --- |
| `pending` | Pendiente de pago | Sesión de Stripe creada, cliente pagando |
| `processing` | En proceso | Pago asíncrono en curso, o importe que no cuadra (revisión) |
| `paid` | Pagado | `checkout.session.completed` con `payment_status=paid` o `async_payment_succeeded` |
| `failed` | Pago fallido | `checkout.session.async_payment_failed` |
| `cancelled` | Cancelado | El cliente vuelve sin pagar y Stripe confirma la caducidad, o `checkout.session.expired` (a la hora) |
| `payment_session_failed` | Pago no iniciado | Stripe no pudo crear la sesión |

Transiciones permitidas en `apps/api/src/payments/order-status.ts`.

## Endpoints

| Método | Ruta | Acceso | Qué hace |
| --- | --- | --- | --- |
| `POST` | `/api/checkout/quote` | Cabecera `X-Navasur-Client` | Líneas y total calculados por la API, y `payments: { enabled, mode }` (`test`/`live`/`disabled`). Sin claves |
| `POST` | `/api/checkout/session` | Sesión, email verificado, dirección de envío | Crea pedido `pending` y sesión de Stripe. `Idempotency-Key` opcional |
| `GET` | `/api/checkout/orders/:id` | Sesión, solo el dueño | Estado real del pedido (para `/confirmacion`) |
| `POST` | `/api/checkout/orders/:id/cancel` | Sesión, solo el dueño | Pide a Stripe caducar la sesión; si lo confirma, `cancelled` |
| `POST` | `/api/stripe/webhook` | Firma `Stripe-Signature` | Procesa eventos `checkout.session.*` |
| `GET` | `/api/account/orders` | Sesión | «Mis pedidos» |

Rutas web: `/cesta` → `/envio` → `/pago` → Stripe → `/confirmacion?pedido=<id>` o `/pago-cancelado?pedido=<id>`.

## Configuración por entorno (Railway, nunca en el repo ni en Angular)

| Variable | development | production |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | `sk_test_…` o restringida `rk_test_…` | `sk_live_…`/`rk_live_…` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` del endpoint de development | `whsec_…` del endpoint live |
| `REQUIRE_STRIPE_CONFIG` | `false` | `true` |

La API **no arranca** con una clave live si `NODE_ENV` no es `production`, y en production con `REQUIRE_STRIPE_CONFIG=true` exige clave live y secreto de webhook. No hace falta clave pública: Checkout alojado no carga Stripe.js en la web.

## Cuenta de Stripe de prueba reutilizable

Una cuenta (o mejor, un **sandbox** dentro de ella) sirve para varios proyectos porque:

- La API no crea productos ni precios en Stripe: usa `price_data` en cada sesión.
- Cada sesión lleva `metadata.app = navasur` y `metadata.orderId`. El webhook responde 200 e ignora eventos de otras aplicaciones.
- Cada proyecto crea **su propio endpoint de webhook** (con su secreto `whsec_` propio) y su propia clave restringida si se quiere aislar.

### Pasos (los hace el responsable, las claves nunca por chat)

1. Entrar en el panel de Stripe y crear un sandbox (selector de cuenta arriba a la izquierda → *Sandboxes* → *Create*), por ejemplo «Pruebas». Si no aparece la opción, usar el *Test mode* de la cuenta.
2. Dentro del sandbox: *Developers* → *API keys* → copiar la **Secret key** (`sk_test_…`). Opcional y recomendable: crear una *restricted key* con permiso de escritura en *Checkout Sessions* (y lectura en el resto) y usar esa (`rk_test_…`).
3. *Developers* → *Webhooks* → *Add endpoint*:
   - URL: `https://api-development-development-a746c4e2.up.railway.app/api/stripe/webhook`
   - Eventos: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
   - Guardar y copiar el *Signing secret* (`whsec_…`).
4. Railway → proyecto Navasur → servicio `api-development` → *Variables*: añadir `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET` con esos valores. Railway redepliega solo.
5. Opcional: *Settings* → *Branding* para poner logo y colores en la página de pago (afecta a todos los proyectos del sandbox).

## Cómo probar

### En development (navasur-development.netlify.app)

Cuenta con email verificado y dirección de envío → añadir a la cesta → Tramitar pedido → Pagar con Stripe. En la página de pago aparece el aviso de modo prueba.

| Tarjeta de prueba | Resultado |
| --- | --- |
| `4242 4242 4242 4242` | Pago correcto → `/confirmacion` pasa a «Pagado» |
| `4000 0025 0000 3155` | Pide autenticación 3D Secure; al aceptarla, pagado |
| `4000 0000 0000 0002` | Tarjeta rechazada: Stripe lo muestra y el pedido sigue pendiente |
| `4000 0000 0000 9995` | Fondos insuficientes: igual que la anterior |

Cualquier fecha futura, cualquier CVC y cualquier código postal. Para probar la cancelación, pulsar «←» en la página de Stripe: se vuelve a `/pago-cancelado` y el pedido queda «Cancelado». En el panel de Stripe → *Webhooks* se ve cada entrega y su respuesta.

### En local con la CLI de Stripe

```bash
stripe login                                   # una vez, elige el sandbox
stripe listen --forward-to localhost:3001/api/stripe/webhook
# copia el whsec_ que imprime en STRIPE_WEBHOOK_SECRET de tu entorno local (no en el repo)
```

Con la API (`STRIPE_SECRET_KEY=sk_test_…`) y la web en marcha, hacer una compra con `4242…`. `stripe trigger checkout.session.completed` sirve para ver que la firma se acepta, pero esos eventos no llevan `metadata.app=navasur` y la API los ignora (respuesta `{ received: true, ignored: true }`).

### Tests automáticos (sin red ni claves)

- `npm test` en `apps/api`: modos de clave, rechazo de live fuera de production y transiciones de estado.
- `TEST_DATABASE_URL=… npm run test:e2e` en `apps/api`: camino completo con un doble de Stripe y firmas generadas con la librería oficial (precio de catálogo, firma inválida, duplicados, importe que no cuadra, pago asíncrono fallido, eventos de otros proyectos, cancelación, «Mis pedidos»).
- `npm test` en `apps/web`: la web solo envía producto, formato y cantidad.

## Checklist antes de activar live

Ver `production-readiness.md`, sección 5.
