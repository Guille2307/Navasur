# Estado actual de Navasur

- Última actualización: 2026-12-17
- Último commit publicado: `1733275` (`develop`, alineada con `origin/develop`)
- Entorno de trabajo: `development`
- Estado de coordinación: `HANDOFF_READY`; cuentas de cliente, verificación de email y recuperación de contraseña publicadas en development (ADR-0007, ADR-0008); envío real con Resend pendiente del dominio del cliente
- Producción: no tocar; cualquier promoción requiere decisión explícita. Antes, completar [`../production-readiness.md`](../production-readiness.md).

## Pendiente obligatorio antes de producción

- **Parche temporal de verificación de email (2026-12-17):** `EMAIL_VERIFICATION_REQUIRED=false` en Railway `api-development` permite comprar sin confirmar el email, para probar Stripe sin Resend. Revertirlo (borrar la variable o ponerla a `true`) en cuanto el correo funcione y antes de cualquier promoción a `main`. Ver [`../production-readiness.md`](../production-readiness.md) §0 y [`../changes/2026-12-17-email-verification-patch.md`](../changes/2026-12-17-email-verification-patch.md).

## Resumen

Navasur es una plataforma con frontend Angular y API NestJS en el mismo repositorio, sin gestor de monorepo. El frontend se sirve con Netlify; la API y PostgreSQL se operan en Railway. El almacenamiento de media se ha preparado por entornos con Cloudflare R2, manteniendo las credenciales únicamente en los proveedores.

## Estado por área

| Área | Estado | Evidencia o siguiente referencia |
| --- | --- | --- |
| Frontend Angular | Implementado/en curso | `apps/web`; Angular 22; vídeo corporativo de origen integrado, publicado y validado en Netlify development. |
| API NestJS | Implementado/preparado | `apps/api`; revisar sus instrucciones cercanas antes de tocarla. |
| Netlify development | Preparado/operativo | `docs/environments.md` y `docs/deployment.md`. |
| Railway development | Preparado/operativo | `docs/environments.md` y `docs/deployment.md`. |
| PostgreSQL | Preparado por entorno | No compartir bases de datos entre entornos. |
| Cloudflare R2 | Implementado en API y media de desarrollo | `docs/storage-r2.md`; no añadir claves al repositorio. |
| Stripe | Implementado en modo prueba (sin claves aún) | ADR-0009 y `payments-stripe.md`. Falta que Guillermo ponga `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` de prueba en `api-development`. Nunca claves live fuera de production. |
| Cuentas de cliente | Implementado en development | Ingreso/registro, Mi cuenta, favoritos, direcciones, roles `user`/`superuser`; ADR-0007. Verificación de email y recuperación de contraseña; ADR-0008. |
| Correo (Resend) | Preparado, sin configurar | Parche temporal `EMAIL_VERIFICATION_REQUIRED=false` para probar Stripe (revertir). Falta dominio del cliente, DNS y `RESEND_API_KEY`/`MAIL_FROM` en Railway; enlaces en logs de `api-development` mientras tanto. Ver `production-readiness.md`. |
| Panel de administración | Pendiente (guard `superuser` preparado) | `docs/content-management.md`; no tratarlo como funcionalidad implementada. |
| Catálogo y contenido final | Pendiente de consolidación | `docs/project-context.md` y `docs/design-consolidation.md`. |

## Trabajo local pendiente de integrar

No queda trabajo local pendiente de integrar para esta tarea. La rama `codex/origin-video` sustituyó el placeholder de `Nuestro origen` por el vídeo corporativo `navasur-v1.mp4` servido desde R2 development; el cambio quedó integrado en `develop` y publicado en Netlify development.

La rama `develop` contiene los cambios previamente publicados de catálogo, footer, favicon, botón global y documentación. No ejecutar `git reset`, `git checkout --` ni borrar trabajo paralelo para “limpiarlo”.

## Últimas validaciones conocidas

- `npm run build:web`: OK.
- `npm run test:web`: OK; 4 tests pasaron en la última ejecución.
- `git diff --check`: OK.
- R2 public development: `HEAD` HTTP 200, `video/mp4`, 160910224 bytes y rangos HTTP habilitados.
- Netlify development `/origen`: un `<video>` visible con `readyState=4`, duración `86,883 s`, `controls=true`, `autoplay=false` y `currentSrc` en R2.
- `http://localhost:4200/`, `/privacidad` y `/terminos`: HTTP 200 en la última comprobación.
- CI/CD #12: Verify Angular, Verify NestJS API y Deploy development OK; production omitido.
- URLs development: web, `/api/health` y `/api/products` respondieron HTTP 200 tras el despliegue.
- Build y tests de API: no ejecutados en esta sesión; las dependencias locales de API pueden no estar instaladas. Usar Docker o CI según `docs/development.md`.

## Siguiente paso seguro

- Pendientes de producción centralizados en [`../production-readiness.md`](../production-readiness.md).

1. Revisiones técnicas y verificación pública completadas: build, tests, diff, respuesta pública de R2 y reproducción en Netlify development.
2. No promover a `main` ni tocar producción en esta fase.
