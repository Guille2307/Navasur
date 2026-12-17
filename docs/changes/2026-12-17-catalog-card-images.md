# Cambio: imágenes horizontales en las tarjetas de "Nuestros aceites"

- Fecha: 2026-12-17
- Autor/agente: Claude
- Rama: `develop`
- Estado: En curso
- PR/issue: `N/A`
- Tipo: `fix` / `ui`

## Objetivo

En la página `/catalogo` las imágenes de las tres tarjetas (aCero, Navasur Edición Limitada y Formatos familiares) no rellenaban la tarjeta: eran fotos verticales mostradas con `object-fit: contain` y la regla global `img { max-width: 100% }` impedía que el ancho `calc(100% + 3rem)` compensara el margen negativo, así que la imagen quedaba desplazada y con hueco. Se sustituyen por fotos horizontales del Drive del cliente y se hace que la imagen ocupe toda la cabecera de la tarjeta.

## Alcance

- Incluido: nuevo campo `cardImage` en `Product`, tres imágenes 3:2 optimizadas y CSS de la imagen de tarjeta del catálogo.
- No incluido: la galería de la ficha de producto, las tarjetas de "También te puede interesar" y las tarjetas de la home siguen usando sus imágenes actuales.

## Archivos y áreas afectadas

- `apps/web/src/app/catalog.data.ts`: campo `cardImage` (foto horizontal para tarjetas).
- `apps/web/src/app/pages/catalog.page.ts`: la tarjeta usa `cardImage`, con `width`/`height` para reservar espacio.
- `apps/web/src/styles.scss`: `.catalog-page-section .product-card img` pasa a `max-width: none`, `aspect-ratio: 3 / 2` y `object-fit: cover`.
- `apps/web/public/assets/drive/card-acero.webp`, `card-limitada.webp`, `card-familia.webp` (1200×800, WebP calidad 80, 15–60 KB).

## Origen de las imágenes (Drive del cliente)

| Tarjeta | Archivo original | Tratamiento |
| --- | --- | --- |
| aCero | `ACERO-aceite Navasur-3.jpg` (5073×3471) | Recorte 3:2 y reducción a 1200×800. |
| Edición Limitada | `EDICION ESPECIAL-aceite Navasur-7.jpg` (4872×3449) | Recorte 3:2 y reducción a 1200×800. |
| Formatos familiares | `GARRAFAS 5L.PNG` (857×856) | Lienzo ampliado a 3:2 con el color de fondo de la imagen y reducción a 1200×800. |

## Documentación y decisiones

- Documentos actualizados: este registro y `CHANGELOG.md`.
- ADR relacionado: `N/A`.
- Referencia de contenido o diseño: petición del cliente con captura de las tarjetas.

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: ninguno.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: No.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna. Si se activa `publicMediaBaseUrl`, hay que subir las tres imágenes a R2 con la misma ruta `drive/`.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Type check web (`tsc -p tsconfig.app.json`) | `OK` | Local. |
| Build web | `PENDIENTE` | CI de `develop` (el build local no corre en la VM por binarios de esbuild de Windows). |
| Health/flujo funcional | `PENDIENTE` | `/catalogo` en navasur-development.netlify.app. |

## Despliegue

- Entorno previsto: `development`
- Verificaciones posteriores: en `/catalogo` las tres imágenes ocupan todo el ancho de la tarjeta, sin huecos.
- Rollback: revertir el commit de este cambio.

## Riesgos y siguientes pasos

- La imagen de Formatos familiares es un render cuadrado de baja resolución (857 px); en el Drive no hay una foto horizontal de garrafas. Si el cliente tiene una, conviene sustituirla.
