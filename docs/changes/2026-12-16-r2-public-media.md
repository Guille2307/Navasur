# Cambio: separación de media privado y publicado en R2

- Fecha: 2026-12-16
- Autor/agente: Codex
- Rama: `develop`
- Estado: Implementado en development; production preparada sin activación pública
- PR/issue: `N/A`
- Tipo: `feat` / `security` / `infra` / `docs`

## Objetivo

Preparar el almacenamiento de imágenes para el futuro panel de administración sin exponer originales o borradores, y permitir una migración gradual desde los assets estáticos de Netlify.

## Implementado

- Creados `navasur-development-public` y `navasur-production-public`.
- Activada la URL `r2.dev` solo para el bucket público de development.
- Configurado CORS de development para Netlify development y `http://localhost:4200`.
- Configurado CORS de production para `https://navasur.netlify.app`; el acceso público permanece desactivado.
- Añadido `NAVASUR_PUBLIC_MEDIA_BASE_URL` a la configuración runtime del frontend.
- Conectadas las variables opcionales de GitHub Actions para activar la base pública por entorno sin tocar el código.
- Centralizadas las URLs de imágenes Angular en `media-url.ts`, con fallback automático a `/assets/`.
- Conectados los fondos CSS editoriales a variables runtime para que también resuelvan sus objetos desde R2, manteniendo el fallback local.
- Migrados los assets gráficos publicados de `apps/web/public/assets` a `navasur-development-public`, conservando las rutas `drive/` y `Recursos_web/`.
- Configurada la variable pública de GitHub Actions `NAVASUR_PUBLIC_MEDIA_BASE_URL_DEVELOPMENT` con la URL `r2.dev` de development.
- Actualizada la documentación de arquitectura, entornos, despliegue, storage y decisiones.

## No incluido

- Dominio personalizado de producción: Cloudflare no muestra todavía una zona DNS de `navasur.com` en la cuenta conectada.
- Flujo editorial de publicación/copia desde privado a público.
- Autenticación final del panel.
- Migración o activación pública de production.

## Seguridad

- Los buckets privados existentes no se han hecho públicos.
- Las credenciales S3 siguen únicamente en Railway.
- No se permite wildcard CORS.
- Production no ha recibido activación pública ni cambio de aplicación.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Buckets R2 creados | OK | Cloudflare R2 muestra cuatro buckets: dos privados y dos públicos |
| Acceso público development | OK | URL `r2.dev` habilitada en `navasur-development-public` |
| Acceso público production | OK | Permanece desactivado en `navasur-production-public` |
| CORS development | OK | Netlify development + localhost:4200; GET/HEAD |
| CORS production | OK | Netlify production; GET/HEAD |
| Credenciales en frontend | OK | No se añaden claves; solo una URL pública opcional |
| Build Angular | OK | `npm run build:netlify` completó y generó `dist/navasur-web` |
| Build API Docker | OK | `npm run build:api:docker` ejecutó `npm ci` y `nest build` dentro de `apps/api/Dockerfile` |
| Objetos R2 development | OK | Cloudflare confirmó la subida; tres objetos representativos responden HTTP 200 |
| Fondos CSS editoriales | OK | `runtime-config.js` configura las variables CSS de `BODEGONES...-9.jpg` y `hero_navasur.jpg` con la base pública de R2 |
| Production sin activación | OK | No se han subido objetos ni configurado la variable de production |

## Siguiente paso seguro

Desplegar `develop`, hacer una revisión visual completa en Netlify development y comprobar que las imágenes y fondos CSS se sirven desde R2. Mantener production sin activación hasta conectar un dominio personalizado y aprobar la revisión.
