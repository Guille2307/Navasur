# Cambio: quitar el borde negro del botón volver arriba

- Fecha: 2026-12-17
- Autor/agente: Claude
- Rama: `develop`
- Estado: En curso
- PR/issue: `N/A`
- Tipo: `fix` / `ui`

## Objetivo

El botón flotante de volver arriba tenía un borde negro (`--ink`) que no aparece en ningún otro elemento de la web. Se elimina para que el botón siga el estilo del resto de la interfaz.

## Alcance

- Incluido: `border: 0` en `.scroll-top`.
- No incluido: cambios de color, sombra, tamaño, posición, comportamiento o foco visible (`:focus-visible` se mantiene para navegación con teclado).

## Archivos y áreas afectadas

- `apps/web/src/styles.scss`: `.scroll-top` pasa de `border: 1px solid var(--ink)` a `border: 0`.

## Documentación y decisiones

- Documentos actualizados: este registro y `CHANGELOG.md`.
- ADR relacionado: `N/A`.
- Referencia de contenido o diseño: petición del cliente; ningún componente usa bordes negros.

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
- Verificaciones posteriores: comprobar en navasur-development.netlify.app que `.scroll-top` no tiene borde.
- Rollback: revertir el commit de este cambio.

## Riesgos y siguientes pasos

- Riesgos conocidos: ninguno.
- Pendientes: verificación en development.
- Fecha o condición de cierre: tras el despliegue en development.
