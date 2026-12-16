# Comprobaciones de salud

## API

Development:

```text
https://api-development-development-a746c4e2.up.railway.app/api/health
```

Production:

```text
https://api-production-e6d141e7.up.railway.app/api/health
```

La respuesta esperada contiene `status: ok`, `service: navasur-api` y el estado de base de datos. No publiques la respuesta completa si en el futuro incluye detalles internos.

## Catálogo

Comprueba `GET /api/products` en el mismo entorno que la web. Un catálogo vacío puede ser un problema de datos, no de frontend.

## Frontend

- Development: `https://navasur-development.netlify.app`
- Production: `https://navasur.netlify.app`

Comprueba que la página carga, que no hay errores de consola críticos y que el runtime config apunta al API del mismo entorno.

## Después de un deploy

1. Health API.
2. Catálogo.
3. Home y una ruta de producto.
4. Cesta sin pagar.
5. Checkout solo con Stripe test en development o con una ventana aprobada en production.
6. Logs y estado del deploy.

