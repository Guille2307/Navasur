# Cambio: fotos de fondo blanco en las tarjetas de aCero y Edición Limitada

- Fecha: 2026-12-17
- Autor/agente: Claude
- Rama: `develop`
- Estado: Hecho en development
- PR/issue: `N/A`
- Tipo: `fix` / `ui`

## Objetivo

A petición del cliente, las tarjetas de aCero y Navasur Edición Limitada en `/catalogo` usan las mismas fotos de producto sobre fondo blanco que la sección de colección de la página de inicio, en lugar de las fotos horizontales de ambiente añadidas en `2026-12-17-catalog-card-images.md`. La tarjeta de Formatos familiares no cambia.

## Alcance

- Incluido: dos nuevas imágenes de tarjeta y el campo `cardImage` de esos dos productos.
- No incluido: CSS de la tarjeta (se mantiene 3:2 con `object-fit: cover`), Formatos familiares, fichas de producto e inicio.

## Archivos y áreas afectadas

- `apps/web/src/app/catalog.data.ts`: `cardImage` de `limitada` y `acero` apunta a los nuevos archivos.
- `apps/web/public/assets/drive/card-acero-white.webp` (18 KB) y `card-limitada-white.webp` (14 KB), 1200×800, WebP calidad 82.
- R2 `navasur-development-public`, claves `drive/card-acero-white.webp` y `drive/card-limitada-white.webp` (SHA-256 comprobado tras la subida).

## Tratamiento de las imágenes

Origen: `producto-acero-picual-white.png` y `producto-edicion-limitada-white.png` (1024×1536, los que usa el inicio). Se recorta la botella con un margen de 12 px, se escala para que ocupe el 86 % del alto y se centra en un lienzo 1200×800 del mismo blanco del fondo original (`#fefefe`). Así la imagen ya tiene la proporción 3:2 de la tarjeta, rellena toda la cabecera sin recortes con el CSS actual y las dos botellas quedan a la misma altura.

Se usan nombres nuevos (`*-white.webp`) para no depender de invalidar caché de los archivos anteriores, que se conservan.

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: ninguno.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: No.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna. Para producción habrá que subir las dos imágenes al bucket público de producción con la misma ruta `drive/`.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| SHA-256 de los objetos en R2 = archivos locales | `OK` | acero `415b0e2d…`, limitada `dccd44bd…`. |
| Build web | `PENDIENTE` | CI de `develop`. |
| `/catalogo` en navasur-development.netlify.app | `PENDIENTE` | Revisión visual tras el despliegue. |

## Despliegue

- Entorno previsto: `development`
- Rollback: revertir el commit; las imágenes anteriores siguen en R2 y en el repo.
