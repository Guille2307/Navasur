# Cambio: separar la nota de venta por cajas de las tarjetas del catálogo

- Fecha: 2026-12-17
- Autor/agente: Claude
- Rama: `develop`
- Estado: En curso
- PR/issue: `N/A`
- Tipo: `fix` / `ui`

## Objetivo

El texto "Venta por cajas completas. Precios orientativos pendientes de confirmación." quedaba pegado a las tarjetas de aceites en `/catalogo`. Se le da un margen superior para separarlo de las tarjetas.

## Alcance

- Incluido: `margin-top: clamp(2rem, 4vw, 3rem)` en la nota bajo las tarjetas de `/catalogo` (32 px en móvil, hasta 48 px en escritorio).
- No incluido: el texto solo aparece en `/catalogo`; el inicio no lo muestra. Las demás notas (`.note`) no cambian.

- Ampliación (misma fecha, petición del cliente): se quita la frase "Precios orientativos pendientes de confirmación." y la nota queda como "Venta por cajas completas.".

## Archivos y áreas afectadas

- `apps/web/src/styles.scss`: nueva regla `.catalog-page-section > .note`.
- `apps/web/src/app/pages/catalog.page.ts`: texto de la nota.

## Documentación y decisiones

- Documentos actualizados: este registro y `CHANGELOG.md`.
- ADR relacionado: `N/A`.
- Referencia de contenido o diseño: petición del cliente.

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: ninguno.
- Validaciones y controles: cambio solo de estilo.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: No.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.
- Compatibilidad y rollback de datos: sin datos afectados.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `PENDIENTE` | CI de `develop` |
| Build API | `NO EJECUTADA` | Cambio limitado al frontend. |
| Tests | `PENDIENTE` | CI de `develop` |
| Health/flujo funcional | `PENDIENTE` | Netlify development tras el despliegue. |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: pendiente.
- Verificaciones posteriores: comprobar en navasur-development.netlify.app/catalogo el margen en escritorio y móvil.
- Rollback: revertir el commit de este cambio.

## Riesgos y siguientes pasos

- Riesgos conocidos: ninguno.
- Pendientes: verificación en development.
- Fecha o condición de cierre: tras el despliegue en development.
