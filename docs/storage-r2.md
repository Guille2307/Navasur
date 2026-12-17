# Almacenamiento de media con Cloudflare R2

## Decisión

Navasur usa Cloudflare R2 como almacenamiento de objetos para media editorial y de producto. Cada entorno tiene dos buckets con responsabilidades separadas:

| Entorno | Privado | Público de publicación | Estado público |
| --- | --- | --- | --- |
| `development` | `navasur-development` | `navasur-development-public` | URL `r2.dev` habilitada para pruebas |
| `production` | `navasur-production` | `navasur-production-public` | Público desactivado hasta conectar dominio propio |

Los buckets privados conservan originales, borradores y contenido no publicado. Los buckets públicos solo deben contener objetos aprobados para la web. El frontend nunca recibe credenciales S3 de R2.

La web utiliza un dominio base de media inyectado en runtime mediante `NAVASUR_PUBLIC_MEDIA_BASE_URL`. La función `mediaUrl()` resuelve las imágenes `<img>` y el mismo runtime configura las variables CSS de los fondos editoriales. Mientras esa variable esté vacía, Angular mantiene el fallback a `apps/web/public/assets`, lo que permite migrar y validar las imágenes sin una ventana de indisponibilidad.

Cloudflare recomienda `r2.dev` para tráfico no productivo y un dominio personalizado para producción, donde se pueden aplicar caché y controles adicionales. No se debe crear un CNAME propio apuntando a `r2.dev`.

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
4. El navegador sube directamente al bucket privado mediante URL firmada.
5. El panel guarda en PostgreSQL la referencia `key`, metadatos y estado editorial.
6. Al publicar, la API copia o publica una versión aprobada en el bucket público del mismo entorno.
7. El frontend usa la URL pública estable de la versión publicada.

El header `x-storage-admin-key` es una barrera interna temporal para esta primera integración. No debe convertirse en el mecanismo final de autenticación del panel ni exponerse en un bundle público.

## Operación y rollback

- No hacer públicos los buckets para solucionar un problema de frontend.
- No reutilizar tokens entre `development` y `production`.
- Para rotar una clave, crear el nuevo token en Cloudflare, actualizar Railway y revocar el anterior después de verificar la API.
- Si la integración falla, el rollback de código consiste en retirar `StorageModule` y las rutas; los objetos existentes no se borran automáticamente.

## Configuración actual de Cloudflare

- Account ID: `b147ff714c16e5bed7ef0f14a99da7a3`.
- Endpoint S3: `https://b147ff714c16e5bed7ef0f14a99da7a3.r2.cloudflarestorage.com`.
- Development public URL: `https://pub-df274f39365c41c08d199f8a9dbd2880.r2.dev`.
- Development CORS: `https://navasur-development.netlify.app` y `http://localhost:4200`, métodos `GET` y `HEAD`.
- Production CORS: `https://navasur.netlify.app`, métodos `GET` y `HEAD`; el acceso público sigue desactivado.

Se han migrado los assets gráficos publicados de la web al bucket `navasur-development-public` (carpetas `drive/` y `Recursos_web/`, además de los assets generales). La variable de GitHub Actions `NAVASUR_PUBLIC_MEDIA_BASE_URL_DEVELOPMENT` apunta a la URL pública de development. Las imágenes `<img>` y los fondos CSS editoriales se resuelven desde esa URL en development. Production no contiene esta migración y mantiene la variable vacía.

El vídeo corporativo utilizado en `Nuestro origen` está publicado en development como `navasur-v1.mp4` en el bucket público `navasur-development-public`. El frontend lo consume mediante `mediaUrl()` y el mismo `NAVASUR_PUBLIC_MEDIA_BASE_URL_DEVELOPMENT`; no se ha incorporado el archivo de 160,91 MB al bundle de Netlify. Esta publicación se realizó manualmente para validar el recurso editorial y no convierte el endpoint de subida en un gestor de vídeo: la API continúa aceptando únicamente imágenes JPEG, PNG, WebP y AVIF de hasta 10 MB hasta que se diseñe el flujo del panel.

La imagen panorámica de la sección “Todo empieza en nuestra tierra” está publicada en development como `IMG_4295 2.jpg` en el mismo bucket público. Su nombre se codifica automáticamente en la URL mediante `mediaUrl()`.

Las imágenes generadas para las cards de `/recetas`, `/momentos` y `/locuras` están publicadas en development bajo el prefijo `recipes/`. El frontend las resuelve con `mediaUrl()` y conserva una copia local en `apps/web/public/assets/recipes` para fallback y validación sin R2. Esta publicación se limita al bucket público de development; production no se modifica.
