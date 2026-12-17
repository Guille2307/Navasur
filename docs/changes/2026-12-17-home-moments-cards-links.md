# Cambio: tarjetas de "La vida está para mojar pan" clicables

- Fecha: 2026-12-17
- Autor/agente: Claude
- Rama: `develop`
- Estado: Verificado en development
- PR/issue: `N/A`
- Tipo: `feat` / `ui`

## Objetivo

Las tres tarjetas de la sección "La vida está para mojar pan." del inicio (Momentos, Recetas, Aceite y otras locuras) no llevaban a ningún sitio. Ahora toda la tarjeta es un enlace a `/recetas`, con la categoría correspondiente ya filtrada.

## Alcance

- Incluido:
  - Cada tarjeta envuelve imagen, título y texto en un enlace real (`routerLink="/recetas"` con `?categoria=momentos|recetas|locuras`).
  - `/recetas` lee el parámetro `categoria` y preselecciona ese filtro; un valor desconocido o ausente deja "Todos".
  - Foco visible: al tabular, el contorno lima (`--lime`) rodea la tarjeta completa. Al pasar el ratón se subraya el título.
- No incluido: fichas individuales nuevas (solo existe `/recetas/ensalada-pasta`, que no corresponde a ninguna de las tres categorías como tal), iconos o cambios de diseño de las tarjetas.

## Archivos y áreas afectadas

- `apps/web/src/app/pages/home.page.ts`: enlaces `a.moment-card-link` dentro de cada tarjeta.
- `apps/web/src/app/pages/recipes.page.ts`: filtro inicial desde `?categoria=`.
- `apps/web/src/styles.scss`: estilos del enlace (sin subrayado ni color de enlace), foco en la tarjeta y hover.

## Documentación y decisiones

- Documentos actualizados: este registro y `CHANGELOG.md`.
- ADR relacionado: `N/A`.
- Referencia de contenido o diseño: petición del cliente; se mantiene la decisión de no poner iconos en botones.

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: parámetro de URL `categoria`, validado contra una lista cerrada.
- Validaciones y controles: valores fuera de la lista se ignoran.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: No.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.
- Compatibilidad y rollback de datos: sin datos afectados.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `ng build` local y CI de `develop` (run 50089406840) |
| Build API | `NO EJECUTADA` | Cambio limitado al frontend. |
| Tests | `OK` | CI de `develop` (run 50089406840) |
| Health/flujo funcional | `OK` | navasur-development.netlify.app: enlaces `/recetas?categoria=momentos|recetas|locuras`; clic en "Aceite y otras locuras" abre Recetas con ese filtro y 3 tarjetas; carga directa de `?categoria=momentos` preselecciona Momentos; diseño de las tarjetas sin cambios. |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: `7abac13`, desplegado por CI en development.
- Verificaciones posteriores: en navasur-development.netlify.app, clic en cada tarjeta lleva a `/recetas` con el filtro correcto; foco visible con teclado.
- Rollback: revertir el commit de este cambio.

## Riesgos y siguientes pasos

- Riesgos conocidos: ninguno.
- Pendientes: enlazar a fichas concretas cuando existan.
- Fecha o condición de cierre: cerrado en development el 2026-12-17.
