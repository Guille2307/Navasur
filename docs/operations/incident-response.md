# Respuesta a incidencias

## Principios

Primero protege a usuarios y datos; después diagnostica. No hagas cambios exploratorios directamente en producción sin registrar autorización y rollback.

## Clasificación inicial

- **P0:** riesgo de seguridad, exposición de secretos, cobros incorrectos generalizados o caída total.
- **P1:** checkout, API o web de producción degradados de forma importante.
- **P2:** funcionalidad parcial, contenido incorrecto o error con workaround.
- **P3:** mejora, defecto visual o incidencia solo de desarrollo.

## Pasos

1. Anota hora, entorno, URL, commit/deploy y síntoma.
2. Comprueba health API, Netlify y logs de Railway.
3. Determina si el problema está en web, API, base de datos, Stripe o configuración.
4. Contén: pausa el flujo afectado o vuelve a la última versión conocida buena si el impacto lo justifica.
5. No borres datos ni cambies claves sin plan; rota secretos expuestos inmediatamente en el proveedor.
6. Verifica la recuperación con [`health-checks.md`](health-checks.md).
7. Registra causa raíz, impacto, timeline y acciones preventivas en `docs/changes/`.

## Casos conocidos

### API devuelve 502 después de desplegar

Revisa el puerto y el health check de Railway. El servicio de development requiere `PORT=3001` en la configuración actual. No asumas que el puerto local y el del proveedor son iguales.

### El job de deploy no empieza

Comprueba `RAILWAY_TOKEN`, `NETLIFY_AUTH_TOKEN`, site IDs y permisos del entorno GitHub. No introduzcas el token en el YAML.

### Checkout falla

Comprueba configuración de Stripe en el entorno correcto, precio existente, logs sin datos sensibles y entrega del webhook. No marques el pedido como pagado desde el frontend.

