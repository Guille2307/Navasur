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
    API --> PrivateR2["R2 privado / originales y borradores"]
    Web --> PublicR2["R2 público / media publicado"]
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

### Media

La distribución de imágenes sigue un modelo híbrido: el panel y la API trabajan con el bucket privado, mientras que la web consume únicamente objetos aprobados desde el bucket público del mismo entorno. Angular centraliza la construcción de URLs en `apps/web/src/app/media-url.ts`; si no se configura `NAVASUR_PUBLIC_MEDIA_BASE_URL`, usa los assets versionados de Netlify como fallback.

## Cuentas y sesión

Ver ADR-0007. Angular llama a `/api` en su mismo origen y Netlify lo reenvía a Railway, de modo que la cookie de sesión es de primera parte. Las escrituras llevan `X-Navasur-Client: web`. La cesta vive en `localStorage` y no necesita cuenta; al tramitar el pedido se pide ingresar o registrarse y se vuelve a `/envio` con la cesta intacta. Los textos de acceso y cuenta están centralizados en `apps/web/src/app/ui-texts.ts` para que en el futuro puedan llegar desde la API.

Tablas: `users` (con `email_verified_at`), `user_sessions`, `user_tokens` (enlaces de correo de un solo uso, solo el hash), `user_addresses` (varias por tipo, una predeterminada por tipo), `user_favorite_recipes` y, en `orders`, `user_id` más instantáneas `shipping_address` y `billing_address`.

## Flujo de compra

1. El navegador, con sesión iniciada, envía a la API los identificadores de producto, opciones, cantidades e idempotency key.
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
| `GET` | `/api/auth/me` | Usuario de la sesión actual o `null` |
| `POST` | `/api/auth/register` | Crear cuenta (`user`) sin verificar y enviar el enlace. Respuesta neutra `202`, sin sesión |
| `POST` | `/api/auth/email/verify` | Confirmar el email con el token del enlace (`400` si no vale o caducó) |
| `POST` | `/api/auth/email/resend` | Reenviar el enlace de confirmación (máx. 3/h). Requiere sesión |
| `POST` | `/api/auth/password/forgot` | Pedir enlace de recuperación. Respuesta neutra `202` (máx. 3 correos/h por email) |
| `POST` | `/api/auth/password/reset` | Fijar contraseña nueva con el token; cierra todas las sesiones |
| `POST` | `/api/auth/login` | Ingresar con email y contraseña |
| `POST` | `/api/auth/logout` | Cerrar sesión y revocarla en base de datos |
| `GET`/`PATCH` | `/api/account/profile` | Datos personales (nombre y teléfono; el email es fijo). Requiere sesión |
| `GET` | `/api/account/addresses` | Direcciones del usuario. Requiere sesión |
| `PUT` | `/api/account/addresses/:kind` | Guardar la dirección predeterminada `billing` o `shipping`. Requiere sesión |
| `GET` | `/api/account/favorites/recipes` | Recetas favoritas. Requiere sesión |
| `PUT`/`DELETE` | `/api/account/favorites/recipes/:slug` | Añadir o quitar una receta favorita. Requiere sesión |
| `GET` | `/api/account/orders` | Pedidos del usuario. Requiere sesión |
| `GET` | `/api/admin/status` | Comprobación del área de administración. Solo `superuser` |
| `POST` | `/api/checkout/quote` | Resumen con líneas y total calculados en la API y estado del pago (`test`/`live`/`disabled`) |
| `POST` | `/api/checkout/session` | Crear o recuperar una sesión de checkout. Requiere sesión, email verificado y dirección de envío |
| `GET` | `/api/checkout/orders/:id` | Estado real de un pedido propio (página de confirmación). Requiere sesión |
| `POST` | `/api/checkout/orders/:id/cancel` | Cancelar un pedido propio pendiente tras caducar su sesión en Stripe. Requiere sesión |
| `POST` | `/api/stripe/webhook` | Procesar eventos firmados de Stripe |
| `POST` | `/api/storage/upload-url` | Crear una URL firmada de subida administrativa |
| `POST` | `/api/storage/download-url` | Crear una URL firmada de lectura privada |
| `DELETE` | `/api/storage/object` | Eliminar un objeto privado autorizado |

Todo endpoint nuevo debe documentar autenticación, datos aceptados, errores, límites, efectos en base de datos y observabilidad.
