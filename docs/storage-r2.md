# Almacenamiento de media con Cloudflare R2

## Decisión

Navasur usa Cloudflare R2 como almacenamiento de objetos para media editorial y de producto. Hay un bucket por entorno:

- `navasur-development` para `development`.
- `navasur-production` para `production`.

Los buckets son privados. El frontend nunca recibe las credenciales S3 de R2. La API NestJS crea URLs firmadas de corta duración y el navegador sube el archivo directamente a R2.

## Contrato de la API

La API publica estas rutas bajo el prefijo global `/api`. Todas requieren el header interno `x-storage-admin-key` y quedan bloqueadas si `STORAGE_ADMIN_API_KEY` no está configurada.

### Crear URL de subida

`POST /api/storage/upload-url`

Body:

```json
{
  "contentType": "image/webp",
  "contentLength": 245760
}
```

Respuesta:

```json
{
  "key": "media/<uuid>.webp",
  "uploadUrl": "<url-firmada>",
  "contentType": "image/webp",
  "expiresIn": 300
}
```

El cliente debe hacer un `PUT` a `uploadUrl` con el `Content-Type` y el contenido del archivo. Se aceptan JPEG, PNG, WebP y AVIF, con un límite de 10 MB. SVG se excluye deliberadamente para reducir el riesgo de XSS al publicar contenido editorial.

### Crear URL de descarga

`POST /api/storage/download-url`

```json
{
  "key": "media/<uuid>.webp"
}
```

La respuesta contiene una URL GET firmada durante 300 segundos. La ruta valida que la clave esté bajo `media/` y tenga una extensión permitida.

### Eliminar objeto

`DELETE /api/storage/object`

```json
{
  "key": "media/<uuid>.webp"
}
```

Devuelve `{ "deleted": true, "key": "..." }` cuando R2 confirma la operación.

## Variables

Configurar en Railway, nunca en Git ni en Angular:

```text
R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
R2_BUCKET=navasur-development|navasur-production
R2_ACCESS_KEY_ID=<clave del token limitado al bucket>
R2_SECRET_ACCESS_KEY=<secreto del token limitado al bucket>
R2_REGION=auto
STORAGE_ADMIN_API_KEY=<mínimo 32 caracteres>
```

`REQUIRE_STORAGE_CONFIG=true` puede activarse por entorno para impedir que la API arranque si falta alguna variable R2. La implementación actual deja esta opción desactivada por defecto para permitir arrancar la API local sin storage; los endpoints responden con `503` hasta que R2 esté configurado.

## Flujo previsto para el panel

1. El panel autentica al usuario de agencia en la API.
2. La API autoriza la operación según rol y registra la acción.
3. La API crea la URL firmada.
4. El navegador sube directamente a R2.
5. El panel guarda en PostgreSQL la referencia `key`, metadatos y estado editorial.

El header `x-storage-admin-key` es una barrera interna temporal para esta primera integración. No debe convertirse en el mecanismo final de autenticación del panel ni exponerse en un bundle público.

## Operación y rollback

- No hacer públicos los buckets para solucionar un problema de frontend.
- No reutilizar tokens entre `development` y `production`.
- Para rotar una clave, crear el nuevo token en Cloudflare, actualizar Railway y revocar el anterior después de verificar la API.
- Si la integración falla, el rollback de código consiste en retirar `StorageModule` y las rutas; los objetos existentes no se borran automáticamente.
