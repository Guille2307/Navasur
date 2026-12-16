# Cambio: integración inicial de Cloudflare R2 en la API

- Fecha: 2026-12-16
- Autor/agente: Codex
- Rama: `develop`
- Estado: En curso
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
| Build API | `FALLIDA` | El `node_modules` local está incompleto y faltan dependencias existentes de la API; el lockfile sí se regeneró correctamente |
| Tests | `NO EJECUTADA` | La API no tiene script de tests configurado |
| Health/flujo funcional | `PENDIENTE` | Requiere desplegar el contrato en development |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: pendiente de revisión y push.
- Verificaciones posteriores: probar una subida con una credencial interna y comprobar que el bucket sigue privado.
- Rollback: revertir el cambio de código y conservar los objetos para revisión.

## Riesgos y siguientes pasos

- El guard por API key no es la autenticación final del panel.
- Añadir autenticación, roles, MFA, auditoría y asociación de objetos con contenido antes de permitir uso editorial.
- Activar `REQUIRE_STORAGE_CONFIG=true` en Railway cuando la integración quede desplegada y verificada.
