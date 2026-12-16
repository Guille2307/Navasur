# Cambio: plataforma inicial y separación de entornos

- Fecha: 2026-12-16
- Autor/agente: Codex + equipo Navasur
- Rama: `develop` / `main`
- Estado: Desplegado en development; production preparado
- PR/issue: N/A
- Tipo: `infra` / `feat` / `security`

## Objetivo

Crear la base del rediseño, separar frontend y backend, preparar desarrollo y producción, y dejar un flujo de despliegue repetible.

## Alcance realizado

- Angular 22 SSR/híbrido en `apps/web`.
- NestJS 12 en `apps/api`.
- PostgreSQL independiente por entorno en Railway.
- Sitios frontend de development y production preparados en Netlify.
- Workflow de GitHub Actions para verificar y desplegar por rama.
- Checkout Stripe con webhook firmado, idempotencia y precios server-side.
- Controles iniciales de seguridad.

## Estado de infraestructura

- API development: operativo en Railway.
- Frontend development: publicado en Netlify.
- API production: provisionado, pendiente de configuración final de Stripe y promoción controlada.
- Frontend production: site preparado, sin despliegue funcional hasta activar la promoción.

## Bloqueos y pendientes

- Configurar `RAILWAY_TOKEN` y `NETLIFY_AUTH_TOKEN` en GitHub Secrets.
- Proteger el entorno `production` de GitHub con aprobación.
- Configurar Stripe test/live y verificar el webhook.
- Validar contenido final, imágenes, catálogo y legales.
- Implementar el panel de administración y su modelo de permisos.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | Build Angular y build Netlify ejecutados |
| Build API | `OK` | `verify-api` de GitHub Actions con `npm ci` |
| Health development | `OK` | `/api/health` devuelve API y base de datos operativas |
| Frontend development | `OK` | Netlify devuelve HTTP 200 y carga runtime config |
| Deploy automático | `BLOQUEADO` | Faltan secretos de GitHub; no se copiaron tokens al repo |

## Rollback

Usar el último deploy conocido bueno de Netlify y el commit anterior conocido bueno en Railway. No realizar rollback destructivo de PostgreSQL sin backup y autorización.

