# Cambio: integración inicial de Cloudflare R2 en la API

- Fecha: 2026-12-16
- Autor/agente: Codex
- Rama: `develop`
- Estado: Desplegado en development
- PR/issue: `N/A`
- Tipo: `feat` / `security` / `infra`

## Objetivo

Permitir al futuro panel de agencia subir, descargar y eliminar imágenes mediante Cloudflare R2 sin exponer credenciales ni hacer públicos los buckets.

## Alcance

- Incluido: cliente S3-compatible, URLs firmadas, validación de media, guard temporal y documentación.
- No incluido: autenticación de agencia, roles, auditoría editorial, persistencia de assets en PostgreSQL ni despliegue a producción.

## Archivos y áreas afectadas

- `apps/api/src/storage/`: módulo, servicio, controlador, DTOs y guard.
- `apps/api/src/config/env.validation.ts`: validación de variables R2.
- `apps/api/package.json` y `apps/api/package-lock.json`: SDK oficial de AWS para protocolo S3.
- `docs/storage-r2.md`, `docs/security.md`, `docs/environments.md`: contrato, controles y separación por entorno.

## Documentación y decisiones

- Decisión: buckets privados, un bucket por entorno y URLs firmadas con expiración de 300 segundos.
- Decisión: solo JPEG, PNG, WebP y AVIF, con máximo 10 MB; SVG queda fuera.
- El header `x-storage-admin-key` es una protección temporal hasta implementar autenticación real del panel.

## Seguridad

- Las credenciales de R2 solo viven en Railway.
- Las operaciones requieren `STORAGE_ADMIN_API_KEY`; sin ella se rechazan.
- Se valida tipo MIME, tamaño y clave bajo `media/`.
- No se permite que el cliente elija una ruta arbitraria: las subidas generan un UUID y extensión derivada del MIME.
- No cambia CORS, cookies, Stripe ni webhooks.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas: `R2_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_REGION`, `REQUIRE_STORAGE_CONFIG`, `STORAGE_ADMIN_API_KEY`.
- Los buckets ya creados son `navasur-development` y `navasur-production`.
- Rollback: retirar el módulo/rutas; no borra objetos R2.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `NO EJECUTADA` | Cambio limitado a la API |
| Build API | `OK` | GitHub Actions run `49867854635` completó correctamente el build limpio |
| Tests | `NO EJECUTADA` | La API no tiene script de tests configurado |
| Health/flujo funcional | `OK` parcial | `/api/health` devuelve `status=ok` y `database=up`; sin clave el endpoint storage devuelve `401` |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: commit `001a23c`; API desplegada en Railway development. Variables R2 y `STORAGE_ADMIN_API_KEY` aplicadas en Railway.
- Verificaciones posteriores: health correcto y guard activo. Falta ejecutar una subida controlada y comprobar que el bucket sigue privado.
- Rollback: revertir el cambio de código y conservar los objetos para revisión.

## Riesgos y siguientes pasos

- El guard por API key no es la autenticación final del panel.
- Las imágenes existentes siguen sirviéndose desde los assets estáticos de Netlify; todavía no se han migrado a R2.
- Añadir autenticación, roles, MFA, auditoría y asociación de objetos con contenido antes de permitir uso editorial.
- Activar `REQUIRE_STORAGE_CONFIG=true` en Railway cuando la integración quede desplegada y verificada.
