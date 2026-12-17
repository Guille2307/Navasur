# Cambio: vídeo corporativo en Nuestro origen

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: `codex/origin-video`
- Estado: Desplegado en development
- PR/issue: `N/A`
- Tipo: `feat` / `content`

## Objetivo

Sustituir el placeholder de vídeo de la sección “Del olivo a tu mesa” por el vídeo corporativo de Navasur, manteniendo la reproducción bajo decisión del visitante y los controles nativos del navegador.

## Alcance

- Incluido:
  - Vídeo `VIDEO PRESENTACION/V_1.mp4` publicado como `navasur-v1.mp4` en el bucket público de R2 de `development`.
  - Elemento HTML `<video>` con pausa/reproducción, volumen, avance y demás controles nativos.
  - `preload="metadata"`, `playsinline` y etiqueta accesible.
  - Resolución de la URL mediante `mediaUrl()` para conservar la separación entre `development` y `production`.
- No incluido:
  - Autoplay, mute automático, loop o reproducción al entrar en pantalla.
  - Carga del vídeo en el bundle de Netlify.
  - Ampliación del endpoint de subida de la API o funcionalidad del panel de administración.
  - Publicación en `production`.

## Archivos y áreas afectadas

- `apps/web/src/app/pages/origin.page.ts`: marcado del vídeo y referencia a media por entorno.
- `apps/web/src/styles.scss`: ancho común de la sección y estilo responsive del vídeo.
- `docs/storage-r2.md`: objeto publicado y límites actuales del endpoint de storage.
- `docs/design-consolidation.md`: estado editorial de la página de origen.
- `docs/agent-coordination/ACTIVE-TASK.md`, `CURRENT.md` y `ACTIVITY.md`: coordinación entre agentes.

## Documentación y decisiones

- ADR relacionado: `N/A`; se reutiliza el contrato de media existente y no cambia la arquitectura.
- Fuente editorial: carpeta de Drive `VIDEO PRESENTACION`, archivo `V_1.mp4`.
- Publicación de desarrollo: bucket `navasur-development-public`, clave `navasur-v1.mp4`.

## Seguridad

- El navegador solo recibe la URL pública del objeto de development; no recibe credenciales S3/R2.
- El archivo no se incluyó en Git ni en el bundle del frontend.
- No se modifican autenticación, permisos, CORS, cookies, Stripe, webhooks ni secretos.
- La API sigue restringiendo su endpoint de subida a imágenes y no se ha expuesto una nueva capacidad de carga de vídeo.

## Datos y configuración

- Migración de base de datos: No.
- Variables nuevas: No. Se reutiliza `NAVASUR_PUBLIC_MEDIA_BASE_URL_DEVELOPMENT`.
- Producción: sin cambios; el objeto y la URL de development no deben reutilizarse en production.
- Rollback: restaurar el placeholder de `origin.page.ts` y retirar el objeto público de development cuando ya no sea necesario.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Vídeo de origen | OK | MP4 válido, 1920×1080, 60 fps, 86,883 s y pista de audio; primer fotograma de olivar. |
| R2 development | OK | `navasur-v1.mp4` visible en `navasur-development-public`, 160,91 MB, tipo `video/mp4`. |
| Build web | OK | `npm run build:web`; Angular 22 compiló correctamente y generó el lazy chunk de `origin-page`. |
| Tests web | OK | `npm run test:web`; 1 archivo y 4 tests pasaron. |
| Revisión diff | OK | `git diff --check` sin incidencias. |
| Respuesta pública R2 | OK | `HEAD` devolvió HTTP 200, `video/mp4`, 160910224 bytes y soporte de rangos. |

## Despliegue

- Entorno previsto: `development`.
- Commit/deploy: `89b88aa` integrado y publicado en `develop`; Netlify development sirve la versión con el vídeo desde R2.
- Producción: no tocar.
- Verificación posterior: OK en `/origen` de Netlify development; el vídeo carga desde R2, dura 86,883 s, tiene controles nativos, no tiene error y no tiene autoplay.

## Riesgos y siguientes pasos

- El desarrollo local necesita `NAVASUR_PUBLIC_MEDIA_BASE_URL` apuntando a R2 development para reproducir el objeto sin copiar los 160,91 MB a `apps/web/public/assets`.
- Antes de producción hay que publicar una copia aprobada en `navasur-production-public`, configurar el dominio/base URL de production y verificar caché, CORS y rollback.
- El panel de administración deberá ampliar de forma explícita el contrato de tipos, límites, antivirus/validación y permisos antes de permitir vídeos.
