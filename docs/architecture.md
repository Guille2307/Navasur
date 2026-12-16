# Arquitectura

## Resumen

El repositorio contiene dos aplicaciones independientes, sin gestor de monorepo:

- `apps/web`: Angular 22 standalone con SSR/híbrido. Se compila como sitio estático/híbrido y se publica en Netlify.
- `apps/api`: NestJS 12 ESM. Expone la API HTTP y se ejecuta en Railway.
- PostgreSQL: una instancia independiente por entorno, provisionada en Railway.

```mermaid
flowchart LR
    User["Navegador"] --> Web["Angular / Netlify"]
    Web -->|"HTTPS + CORS"| API["NestJS API / Railway"]
    API --> DB["PostgreSQL / Railway"]
    API -->|"Crear sesión"| Stripe["Stripe Checkout"]
    Stripe -->|"Webhook firmado"| API
    GitHub["GitHub"] --> Actions["GitHub Actions"]
    Actions --> Web
    Actions --> API
```

## Responsabilidades

### Frontend

El frontend presenta contenido, catálogo y flujo de compra. No contiene secretos y no acepta del usuario ningún precio como autoridad. La URL base de la API se inyecta mediante configuración de build/runtime; en Netlify se configura por contexto.

### API

La API valida entradas, aplica CORS, resuelve productos y precios, crea pedidos pendientes, inicia sesiones de Stripe y procesa webhooks firmados. Es la autoridad para importes, estado del pedido y comunicación con la base de datos.

### Base de datos

PostgreSQL guarda el catálogo y el estado de negocio. Los pedidos deben conservar una instantánea del nombre, precio y opciones compradas para que un cambio editorial posterior no altere el historial.

### Proveedores

- Railway: API, PostgreSQL y separación de entornos.
- Netlify: frontend y headers de seguridad estáticos.
- Stripe: checkout y confirmación asíncrona de pagos.
- GitHub Actions: verificación y despliegue condicionado a rama y secretos.

## Flujo de compra

1. El navegador envía a la API los identificadores de producto, opciones, cantidades e idempotency key.
2. La API valida el payload y consulta productos/precios en PostgreSQL.
3. La API crea o recupera el pedido pendiente y genera la sesión de Stripe con importes server-side.
4. Stripe redirige al comprador al checkout.
5. Stripe envía un webhook firmado a la API.
6. La API valida la firma, aplica idempotencia y actualiza el pedido según el evento.

El retorno del navegador a la página de confirmación nunca sustituye al webhook como fuente de verdad.

## API pública actual

| Método | Ruta | Propósito |
| --- | --- | --- |
| `GET` | `/api/health` | Salud del proceso y conexión de base de datos |
| `GET` | `/api/products` | Catálogo publicado disponible para la web |
| `POST` | `/api/checkout/session` | Crear o recuperar una sesión de checkout |
| `POST` | `/api/stripe/webhook` | Procesar eventos firmados de Stripe |

Todo endpoint nuevo debe documentar autenticación, datos aceptados, errores, límites, efectos en base de datos y observabilidad.

