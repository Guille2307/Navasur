# ADR-0004: API como autoridad para seguridad y pagos

- Estado: Aceptado
- Fecha: 2026-12-16

## Contexto

El navegador es un entorno no confiable. Los precios, pedidos y confirmaciones de pago no pueden depender de datos enviados por el cliente.

## Decisión

La API valida entradas, resuelve precios desde PostgreSQL, crea la sesión de Stripe, aplica idempotencia y acepta cambios de estado solo mediante webhooks Stripe firmados. Los secretos permanecen en Railway/Stripe/GitHub Secrets.

## Consecuencias

- El frontend es más simple, pero necesita manejar errores y estados asíncronos.
- Hay que probar duplicados, webhooks fuera de orden y pagos fallidos.
- La operación depende de una configuración correcta por entorno.

