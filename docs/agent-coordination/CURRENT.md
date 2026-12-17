# Estado actual de Navasur

- Última actualización: 2026-12-17
- Último commit publicado: `be9c179` (`develop`, alineada con `origin/develop`)
- Entorno de trabajo: `development`
- Estado de coordinación: `HANDOFF_READY`; vídeo corporativo validado en rama aislada `codex/origin-video`
- Producción: no tocar; cualquier promoción requiere decisión explícita.

## Resumen

Navasur es una plataforma con frontend Angular y API NestJS en el mismo repositorio, sin gestor de monorepo. El frontend se sirve con Netlify; la API y PostgreSQL se operan en Railway. El almacenamiento de media se ha preparado por entornos con Cloudflare R2, manteniendo las credenciales únicamente en los proveedores.

## Estado por área

| Área | Estado | Evidencia o siguiente referencia |
| --- | --- | --- |
| Frontend Angular | Implementado/en curso | `apps/web`; Angular 22; vídeo corporativo de origen integrado y validado técnicamente en `codex/origin-video`, pendiente de revisión visual e integración/despliegue. |
| API NestJS | Implementado/preparado | `apps/api`; revisar sus instrucciones cercanas antes de tocarla. |
| Netlify development | Preparado/operativo | `docs/environments.md` y `docs/deployment.md`. |
| Railway development | Preparado/operativo | `docs/environments.md` y `docs/deployment.md`. |
| PostgreSQL | Preparado por entorno | No compartir bases de datos entre entornos. |
| Cloudflare R2 | Implementado en API y media de desarrollo | `docs/storage-r2.md`; no añadir claves al repositorio. |
| Stripe | Preparado | No activar pagos reales sin configuración y validación específica. |
| Panel de administración | Pendiente | `docs/content-management.md`; no tratarlo como funcionalidad implementada. |
| Catálogo y contenido final | Pendiente de consolidación | `docs/project-context.md` y `docs/design-consolidation.md`. |

## Trabajo local pendiente de integrar

La rama `codex/origin-video` sustituye el placeholder de `Nuestro origen` por el vídeo corporativo `navasur-v1.mp4` servido desde R2 development. Los cambios están documentados en `docs/changes/2026-12-17-origin-corporate-video.md` y todavía no se han publicado en Netlify.

La rama `develop` contiene los cambios previamente publicados de catálogo, footer, favicon, botón global y documentación. No ejecutar `git reset`, `git checkout --` ni borrar trabajo paralelo para “limpiarlo”.

## Últimas validaciones conocidas

- `npm run build:web`: OK.
- `npm run test:web`: OK; 4 tests pasaron en la última ejecución.
- `git diff --check`: OK.
- R2 public development: `HEAD` HTTP 200, `video/mp4`, 160910224 bytes y rangos HTTP habilitados.
- `http://localhost:4200/`, `/privacidad` y `/terminos`: HTTP 200 en la última comprobación.
- CI/CD #12: Verify Angular, Verify NestJS API y Deploy development OK; production omitido.
- URLs development: web, `/api/health` y `/api/products` respondieron HTTP 200 tras el despliegue.
- Build y tests de API: no ejecutados en esta sesión; las dependencias locales de API pueden no estar instaladas. Usar Docker o CI según `docs/development.md`.

## Siguiente paso seguro

1. Revisiones técnicas de la rama completadas: build, tests, diff y respuesta pública de R2.
2. Revisar `/origen` en Netlify development y confirmar controles nativos sin autoplay.
3. Integrar la rama en `develop` y desplegar solo cuando el usuario lo solicite.
4. No promover a `main` ni tocar producción en esta fase.
