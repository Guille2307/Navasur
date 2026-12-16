# Pagos con Stripe

## Estado

El flujo base de Checkout está implementado en la API, pero los pagos reales no deben activarse hasta configurar claves live, webhook, catálogo validado y revisión operativa.

## Reglas de negocio

- El navegador envía productos, opciones y cantidades; nunca un precio confiable.
- La API resuelve el precio vigente desde PostgreSQL.
- Los importes enviados a Stripe se calculan en servidor.
- El pedido se crea como pendiente antes de la confirmación final.
- La confirmación de pago es el webhook firmado, no el redirect del navegador.
- La instantánea del pedido conserva nombre, opciones y precio aplicado.
- Los eventos repetidos deben ser inocuos.

## Endpoints

- `POST /api/checkout/session`: valida la cesta, aplica idempotencia y crea/recupera sesión.
- `POST /api/stripe/webhook`: valida `Stripe-Signature` y procesa eventos.

El webhook contempla eventos de checkout completado, pagos asíncronos, fallidos y expirados. Cualquier evento nuevo debe añadir tests y actualizar este documento.

## Configuración por entorno

Development debe usar claves y productos de Stripe test, con `REQUIRE_STRIPE_CONFIG=false` mientras el entorno no esté listo para pagos. Production debe usar `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET` live, con `REQUIRE_STRIPE_CONFIG=true`.

La URL de producción prevista es:

```text
https://api-production-e6d141e7.up.railway.app/api/stripe/webhook
```

No pongas claves en `.env` compartidos, Angular, Netlify público, logs, incidencias o capturas.

## Checklist antes de activar live

- Productos, precios, impuestos, moneda, gastos de envío y legales aprobados.
- Webhook live creado en Stripe y apuntando a la URL correcta.
- Eventos mínimos seleccionados y firma verificada.
- Prueba con tarjeta de test en development.
- Prueba controlada en production con autorización y reversión preparada.
- Alertas y revisión de pedidos pendientes/fallidos.
- Registro de cambio y checklist de release completados.

