# Entornos y configuración

Navasur opera con exactamente dos entornos: `development` y `production`. Un deploy preview de Netlify es una vista técnica, no un tercer entorno; nunca debe apuntar accidentalmente a la API de producción.

## Mapa de entornos

| Entorno | Rama | Frontend | API | Base de datos |
| --- | --- | --- | --- | --- |
| Development | `develop` | [navasur-development.netlify.app](https://navasur-development.netlify.app) | [api-development-development-a746c4e2.up.railway.app](https://api-development-development-a746c4e2.up.railway.app) | PostgreSQL Railway independiente |
| Production | `main` | [navasur.netlify.app](https://navasur.netlify.app) | [api-production-e6d141e7.up.railway.app](https://api-production-e6d141e7.up.railway.app) | PostgreSQL Railway independiente |

IDs operativos conocidos:

- Proyecto Railway: `27fe9a8b-d762-4af6-b4a4-203ad33cf84a`.
- Site ID Netlify development: `681cdee7-1611-4ef7-b90f-bd6fcba20378`.
- Site ID Netlify production: `643f3db8-6dec-4f16-8161-42e746e37759`.

Los IDs no son secretos. Los tokens, claves, URLs privadas de conexión y secretos de Stripe sí lo son.

## Reglas de separación

- No se comparten bases de datos entre entornos.
- No se comparten claves privadas de Stripe.
- No se copia una base de datos de producción a desarrollo sin anonimizar datos y registrar la autorización.
- Las pruebas de pago en desarrollo usan claves de prueba de Stripe (`sk_test_`/`rk_test_`, idealmente de un sandbox compartido entre proyectos); la API rechaza claves live fuera de `NODE_ENV=production`. Producción usa live mode (`payments-stripe.md`).
- Los cambios se validan en `develop` antes de promoverlos a `main`.
- El entorno de GitHub `production` debe requerir aprobación manual antes del job de producción.

## Variables de desarrollo conocidas

Railway `api-development` tiene, entre otras, `NODE_ENV=development`, `PORT=3001`, `DATABASE_SSL=true`, `REQUIRE_STRIPE_CONFIG=false`, `PUBLIC_WEB_URL=https://navasur-development.netlify.app` y CORS para Netlify de desarrollo y `http://localhost:4200`.

Correo (ADR-0008): `RESEND_API_KEY` y `MAIL_FROM` (por ejemplo `Navasur <no-responder@dominio-verificado>`) activan el envío con Resend; `MAIL_PROVIDER` es opcional (`resend` o `log`). Sin ellas, en development los enlaces de verificación y recuperación aparecen en los logs de `api-development`; en production no se envía nada.

Para crear el primer superusuario de un entorno se definen en Railway `SUPERUSER_EMAIL` y `SUPERUSER_PASSWORD` (mínimo 12 caracteres; `SUPERUSER_NAME` opcional). Solo se usan si ese email no existe todavía; después se pueden borrar. Nunca se escriben en el repositorio.

El build de Netlify recibe `NAVASUR_API_BASE_URL=/api` y `NAVASUR_API_PROXY_TARGET` con el origen HTTPS de la API de su entorno; el script `prepare-netlify-output.mjs` genera la regla de proxy `/api/*` en `_redirects`.

Las referencias de base de datos de Railway deben permanecer como variables privadas del proveedor. Nunca se copian al frontend.

## Storage por entorno

Cada entorno tiene un bucket privado para originales y un bucket público para objetos ya publicados. La API de Railway solo utiliza el bucket privado para las operaciones administrativas actuales; el bucket público se activará en el frontend tras migrar y verificar los objetos.

| Entorno | Bucket privado | Bucket público | Estado |
| --- | --- | --- | --- |
| Development | `navasur-development` | `navasur-development-public` | `r2.dev` habilitado para pruebas |
| Production | `navasur-production` | `navasur-production-public` | Acceso público desactivado hasta tener dominio propio |

La API recibe `R2_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID` y `R2_SECRET_ACCESS_KEY` como variables privadas. Las claves tienen permisos limitados al bucket de su entorno. No se exponen al navegador ni se incorporan al bundle de Angular.

## Variables de producción requeridas

Antes de vender:

```text
NODE_ENV=production
PUBLIC_WEB_URL=https://navasur.netlify.app
CORS_ORIGINS=https://navasur.netlify.app
DATABASE_URL=<referencia privada de PostgreSQL en Railway>
DATABASE_SSL=true
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
REQUIRE_STRIPE_CONFIG=true
```

Los valores reales se introducen en Railway, Netlify o GitHub Secrets según su uso. No se documentan aquí.
