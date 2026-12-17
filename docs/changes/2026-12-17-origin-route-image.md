# Corrección de imagen en Nuestro origen

## Objetivo

Mostrar en la ruta `/origen` la fotografía panorámica de olivares solicitada para el espacio situado junto a “El origen de todo”.

## Causa

La Home ya utilizaba `IMG_4295 2.jpg` mediante `mediaUrl()`, pero `OriginPage` todavía renderizaba el placeholder editorial `Fotografía panorámica de los olivares · pendiente`. Por eso la imagen se veía en Inicio y no en Nuestro origen.

## Implementación

- Sustituido el placeholder de `OriginPage` por una imagen con `mediaUrl('IMG_4295 2.jpg')`.
- Conservadas las reglas visuales existentes de `.origin-photo`, incluyendo `object-fit: cover` y el comportamiento responsive.
- Añadida una comprobación E2E específica para `/origen`, que valida la referencia a R2 y que la imagen carga correctamente.
- Actualizada la documentación de consolidación visual para reflejar ambas ubicaciones.

## Entorno y seguridad

El cambio afecta únicamente al frontend de `development`. No añade credenciales ni expone secretos; el recurso se sirve desde el bucket público de media de development a través de `mediaUrl()`.

## Validación

- `npm run build:web`: OK; Angular 22 compila correctamente.
- `npm run test:web`: OK; 1 fichero y 4 tests superados.
- E2E de Home y `/origen`: OK; la comprobación publicada en Netlify Development encuentra la imagen en `/origen`, la carga desde R2 y no encuentra el placeholder.
- `git diff --check`: OK.

## Estado

Implementado y desplegado en `development`. Producción no se ha modificado.
