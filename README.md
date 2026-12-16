# Navasur

Rediseño de Navasur con dos aplicaciones independientes dentro del mismo repositorio:

- `apps/web`: Angular 22 con renderizado SSR/híbrido.
- `apps/api`: NestJS 12 para catálogo y operaciones de negocio.

No se utiliza Nx, Turborepo ni otro gestor de monorepo. Los scripts raíz delegan en cada aplicación con `npm --prefix`.

## Documentación

La documentación mantenida del proyecto empieza en [`docs/README.md`](docs/README.md). Cualquier cambio material debe actualizar el documento técnico afectado y añadir un registro en [`docs/changes/`](docs/changes/). Las instrucciones de contribución están en [`CONTRIBUTING.md`](CONTRIBUTING.md) y las reglas para agentes/desarrolladores en [`AGENTS.md`](AGENTS.md).

## Desarrollo

```bash
npm install --prefix apps/web
npm install --prefix apps/api
npm run dev:web
npm run dev:api
```

El frontend sirve la base navegable del rediseño y el backend expone:

- `GET /api/health`
- `GET /api/products`
- `POST /api/checkout/session` (crea una sesión de Stripe a partir de slugs/opciones, nunca de precios del cliente)
- `POST /api/stripe/webhook` (actualiza el pedido solo con eventos firmados por Stripe)

## Seguridad y configuración

El API aplica cabeceras seguras, CORS explícito, límite de peticiones para checkout, validación estricta de payloads, idempotencia, consultas PostgreSQL parametrizadas y ejecución del contenedor con usuario no root. `DATABASE_URL`, `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET` son variables de servidor y no deben entrar en Angular, Git ni mensajes.

La plantilla de variables está en `apps/api/.env.example`. Para desarrollo se puede usar PostgreSQL mediante Docker. El daemon Docker debe estar iniciado antes de ejecutar el contenedor; el repositorio no instala herramientas globales.

## Railway

El proyecto Railway `navasur` tiene un servicio `api` y un servicio PostgreSQL. El API se despliega desde `apps/api` con su Dockerfile; Railway enlaza `DATABASE_URL` por referencia privada al servicio `Postgres`. El dominio actual del API es `https://api-production-e6d141e7.up.railway.app`.

La separación de entornos queda así:

- `development`: servicio `api-development`, PostgreSQL independiente y dominio `https://api-development-development-a746c4e2.up.railway.app`.
- `production`: servicio `api`, PostgreSQL independiente y dominio `https://api-production-e6d141e7.up.railway.app`.

No se comparten bases de datos, claves de Stripe ni variables privadas entre ambos entornos.

Antes de abrir ventas hay que configurar en el servicio `api`:

```text
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
REQUIRE_STRIPE_CONFIG=true
```

El endpoint de webhook será `https://api-production-e6d141e7.up.railway.app/api/stripe/webhook`. Las claves se introducen en Railway/Stripe; no se guardan en este repositorio.

## Netlify y CI/CD

El frontend se publica en Netlify, separado del API:

- desarrollo: `https://navasur-development.netlify.app`
- producción: `https://navasur.netlify.app`

La rama `develop` despliega el entorno de desarrollo y la rama `main` despliega producción. El workflow de GitHub Actions está en `.github/workflows/ci-cd.yml`: compila Angular y NestJS en cada pull request y, al hacer push a una rama de entorno, despliega el API en Railway y el frontend en Netlify.

Antes de activar los primeros despliegues automáticos hay que crear estos secretos en el repositorio de GitHub, sin escribirlos en el código:

```text
RAILWAY_TOKEN
NETLIFY_AUTH_TOKEN
NETLIFY_SITE_ID_DEVELOPMENT=681cdee7-1611-4ef7-b90f-bd6fcba20378
NETLIFY_SITE_ID_PRODUCTION=643f3db8-6dec-4f16-8161-42e746e37759
```

El token de Railway debe limitarse al proyecto Navasur. La protección del entorno `production` de GitHub debe requerir aprobación antes de ejecutar el job de producción.

## Criterio de producto

El contenido editorial del `NAVASUR_Web_Content_Master.docx` es la referencia principal. Las maquetas desktop/mobile fijan la dirección visual y la entrega HTML se conserva como referencia funcional del mapa de 16 rutas.

Los datos comerciales, precios, stock, fotografías pendientes, legales y formularios todavía deben validarse antes de producción. Stripe ya está integrado de forma fail-closed, pero queda pendiente introducir las claves de la cuenta y configurar el endpoint webhook en Stripe.

## Nota sobre “Next”

La implementación interpreta “Angular ... con Next” como Angular en frontend y NestJS en backend, que es la combinación coherente con la petición de separar front y back. Si “Next” significaba Next.js, habría que cambiar la arquitectura del frontend porque Next.js pertenece al ecosistema React.
