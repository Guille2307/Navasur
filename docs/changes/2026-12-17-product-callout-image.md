# Cambio: imagen completa en la sección "Ideal para" de las fichas

- Fecha: 2026-12-17
- Autor/agente: Claude
- Rama: `develop`
- Estado: En curso
- PR/issue: `N/A`
- Tipo: `fix` / `ui`

## Objetivo

En la ficha `/producto/acero` (y en las demás fichas, que comparten plantilla) la foto del bodegón de la sección "Ideal para" se veía recortada: tenía una altura fija de 260 px (220 px en móvil) con `object-fit: cover`, y la foto (5045×3648, proporción ~1,38:1) perdía la parte superior e inferior de las botellas.

## Alcance

- Incluido: `.product-callout-grid img` pasa a `height: auto`, `aspect-ratio: 5045 / 3648` y `object-fit: contain`, y se quita la altura fija de móvil. La foto se ve entera y sin deformarse en escritorio y móvil.
- Afecta a las tres fichas (aCero, Edición Limitada, Formatos familiares), que usan la misma sección y la misma imagen.
- No incluido: cambio de foto ni de textos.

## Archivos y áreas afectadas

- `apps/web/src/styles.scss`: reglas de `.product-callout-grid img` (base y media query móvil).

## Documentación y decisiones

- Documentos actualizados: este registro y `CHANGELOG.md`.
- ADR relacionado: `N/A`.
- Referencia de contenido o diseño: petición del cliente con captura.

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: ninguno.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: No.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `PENDIENTE` | CI de `develop` |
| Build API | `NO EJECUTADA` | Cambio limitado al frontend. |
| Health/flujo funcional | `PENDIENTE` | Netlify development tras el despliegue. |

## Despliegue

- Entorno previsto: `development`
- Verificaciones posteriores: comprobar en navasur-development.netlify.app/producto/acero que la imagen de "Ideal para" se ve completa en escritorio y móvil.
- Rollback: revertir el commit de este cambio.

## Riesgos y siguientes pasos

- Riesgos conocidos: la sección es algo más alta que antes al mostrar la foto completa.
