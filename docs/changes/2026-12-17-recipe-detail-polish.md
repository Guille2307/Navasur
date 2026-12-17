# Cambio: pulir fichas de detalle de receta y reducir espacio bajo las cabeceras

- Fecha: 2026-12-17
- Autor/agente: Claude
- Rama: `develop`
- Estado: En curso
- PR/issue: `N/A`
- Tipo: `ui`

## Objetivo

Ajustes pedidos por el cliente tras revisar las fichas `/recetas/:slug` (p. ej. ensalada de pasta) y las cabeceras de las páginas interiores.

## Alcance

- Incluido:
  - Fichas de detalle (recetas, momentos, aceite y otras locuras): la cabecera (kicker, título y subtítulo) usa el mismo ancho (980 px) y margen izquierdo que la foto y el resto de la ficha.
  - Ingredientes como lista con viñetas, sin casillas de verificación.
  - "El aceite recomendado" pasa de bloque a media pantalla a una tarjeta compacta dentro del contenedor (imagen de 240 px de alto en escritorio, 200 px en móvil, con `object-fit: contain` para que la botella se vea entera aunque las fotos tengan proporciones distintas).
  - Botón "Volver a recetas / momentos / aceite y otras locuras" sin flecha y con el estilo `.button` lima de toda la web.
  - Nuestros aceites, Nuestro origen, Nicoliva y Recetas: un ~30-35 % menos de espacio entre la cabecera de página y la primera sección (menos padding inferior en `.intro` y menos padding superior en la sección siguiente). En Contacto, que solo tiene cabecera, se reduce el padding vertical del bloque de texto.
- No incluido: Inicio, fichas de producto, "También te puede gustar" (sin cambios).

## Archivos y áreas afectadas

- `apps/web/src/app/pages/recipe-detail.page.ts`: clase `recipe-detail-intro`, lista `ingredient-list`, sección de recomendación compacta y botón `.button`.
- `apps/web/src/app/recipes.data.ts`: textos de volver sin "←".
- `apps/web/src/styles.scss`: `.intro`, `.intro + .section`, `.nicoliva-page-hero + .section`, `.contact-hero-static > div`, `.recipe-detail-intro`, `.ingredient-list`, `.recipe-recommendation`.

## Documentación y decisiones

- Documentos actualizados: este registro y `CHANGELOG.md`.
- ADR relacionado: `N/A`.
- Referencia de contenido o diseño: petición del cliente (sin iconos en botones, salvo cesta y volver arriba).

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: ninguno.
- Validaciones y controles: N/A.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: No.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.
- Compatibilidad y rollback de datos: N/A.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `ng build` en clon limpio |
| Build API | `NO EJECUTADA` | sin cambios en la API |
| Tests | `OK` | `ng test --watch=false`: 11/11 |
| Health/flujo funcional | Pendiente | navasur-development.netlify.app tras el despliegue |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: push a `develop` (CI despliega en Netlify).
- Verificaciones posteriores: medir alineación y espacios en escritorio y móvil.
- Rollback: revertir el commit.

## Riesgos y siguientes pasos

- Riesgos conocidos: `.intro` es compartido; cualquier página nueva con `.intro` hereda el padding inferior reducido.
- Pendientes: ninguno.
- Fecha o condición de cierre: verificación en development.
