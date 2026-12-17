# Cambio: Imágenes a todo el ancho en las tarjetas de recetas e inicio

- Fecha: 2026-12-17
- Autor/agente: Claude (Opus 5.5)
- Rama: develop
- Estado: Hecho
- PR/issue: N/A
- Tipo: `fix`

## Objetivo

En `/recetas` las fotos de las tarjetas quedaban alineadas a la izquierda y dejaban un hueco a la derecha. La regla global `img { max-width: 100% }` limitaba el `width: calc(100% + 3rem)` con el que la foto sangra hasta los bordes de la tarjeta, así que se quedaba 3rem más estrecha. Es el mismo fallo que ya se corrigió en las tarjetas de `/catalogo`.

Además, en la captura del cliente "Todos" y "Momentos" salían resaltados a la vez. No eran dos filtros activos: `.filter:hover` usaba el mismo estilo que el filtro activo, y en pantallas táctiles el `:hover` se queda pegado al último botón pulsado.

## Alcance

- Incluido:
  - `.cards article img` (tarjetas de recetas y "La vida está para mojar pan." del inicio en el tramo 768–900 px): `max-width: none`, proporción fija 3:2 con `object-fit: cover`.
  - `.editorial-cards article > img` y su placeholder: mismo arreglo y proporción 3:2; la tarjeta recorta con `overflow: hidden`.
  - Filtros: el hover solo cambia el borde y solo en dispositivos con puntero (`@media (hover: hover)`); el relleno lima queda para el filtro activo (`.is-active` o `aria-pressed="true"`). Con esto "Guardar favorito" de la ficha de receta también se ve marcado al guardarlo.
- No incluido: la ficha de receta no tiene tarjetas con imagen (la foto principal sigue siendo un placeholder); las tarjetas de la colección del inicio usan `object-fit: contain` a propósito y no cambian.

## Archivos y áreas afectadas

- `apps/web/src/styles.scss`: reglas de imágenes de tarjetas y estilo de filtros.

## Documentación y decisiones

- Documentos actualizados: `CHANGELOG.md`.
- ADR relacionado: N/A.
- Referencia de contenido o diseño: maquetas 08 Recetas y momentos.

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
| Build web | `OK` | `npx ng build` |
| Build API | `NO EJECUTADA` | sin cambios en API |
| Tests | `NO EJECUTADA` | solo CSS |
| Health/flujo funcional | `OK` | Chrome headless a 1440, 820 y 390 px: la imagen mide lo mismo que la tarjeta (menos el borde de 1 px) en `/recetas` y en el inicio |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: push a `develop`, CI despliega a navasur-development.netlify.app.
- Verificaciones posteriores: `/recetas` en escritorio y móvil.
- Rollback: revertir el commit.

## Riesgos y siguientes pasos

- Riesgos conocidos: ninguno.
- Pendientes: ninguno.
- Fecha o condición de cierre: verificado en development.
