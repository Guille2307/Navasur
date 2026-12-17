# Cambio: modal de cesta vacía

- Fecha: 2026-12-17
- Autor/agente: Claude
- Rama: `develop`
- Estado: En curso
- PR/issue: `N/A`
- Tipo: `feat` / `ui`

## Objetivo

Cuando el usuario pulsa el botón de la cesta de la cabecera sin productos, en lugar de llevarle a una cesta vacía se muestra un modal que le avisa de que aún no tiene ningún producto seleccionado y le ofrece volver a "Nuestros aceites".

## Alcance

- Incluido:
  - El botón de la cesta (`.cart-link`) abre el modal si `CartStore.count()` es 0; con productos sigue navegando a `/cesta`.
  - `.cart-link` deja `routerLink` y usa `href="/cesta"` con navegación propia (`router.navigateByUrl`), porque `RouterLink` navegaba igualmente aunque se llamara a `preventDefault()` y el modal se cerraba al llegar a `/cesta`. Ctrl/Cmd/Shift/clic central siguen abriendo `/cesta` de forma nativa.
  - Modal con título "Tu cesta está vacía.", texto "Aún no tienes ningún producto seleccionado. Descubre nuestros aceites y elige tu favorito." y botón "Seguir comprando" (sin icono) que cierra el modal y navega a `/catalogo`.
  - Reutiliza `.dialog-backdrop`, `.dialog-panel` y `.dialog-close` de los diálogos de contacto.
  - Accesibilidad: `role="dialog"`, `aria-modal`, `aria-labelledby`/`aria-describedby`, foco inicial en "Seguir comprando", foco atrapado con Tab dentro del modal, cierre con Escape, botón "Cerrar" o clic en el fondo, y foco devuelto al botón de la cesta al cerrar.
  - El modal se cierra también en cualquier navegación.
- No incluido: la página `/cesta` con 0 productos (acceso directo por URL) mantiene su estado vacío propio con enlace a `/catalogo`, que ya es coherente con el modal; no se toca porque está en revisión en otro cambio (`2026-12-17-basket-html-alignment.md`).

## Archivos y áreas afectadas

- `apps/web/src/app/app.html`: `(click)` en `.cart-link` y plantilla del modal.
- `apps/web/src/app/app.ts`: estado `emptyCartOpen`, apertura, cierre, Escape, foco y navegación.
- `apps/web/src/styles.scss`: `.empty-cart-dialog` (ancho, centrado y márgenes). Va en estilos globales porque `app.scss` ya roza su presupuesto de 4 kB.
- `apps/web/src/app/app.spec.ts`: tests del modal con cesta vacía y de la navegación normal con productos.

## Documentación y decisiones

- Documentos actualizados: este registro y `CHANGELOG.md`.
- ADR relacionado: `N/A`.
- Referencia de contenido o diseño: petición del cliente; sin iconos en botones salvo cesta y volver arriba.

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: ninguno.
- Validaciones y controles: solo interfaz.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: No.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.
- Compatibilidad y rollback de datos: sin datos afectados.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `ng build` local sin avisos. |
| Build API | `NO EJECUTADA` | Cambio limitado al frontend. |
| Tests | `OK` | `ng test`: 6/6 (2 nuevos). |
| Health/flujo funcional | `PENDIENTE` | Netlify development tras el despliegue. |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: pendiente.
- Verificaciones posteriores: en navasur-development.netlify.app, con la cesta vacía pulsar "Cesta", comprobar el modal, Escape y "Seguir comprando" → `/catalogo`.
- Rollback: revertir el commit de este cambio.

## Riesgos y siguientes pasos

- Riesgos conocidos: ninguno.
- Pendientes: verificación en development.
- Fecha o condición de cierre: tras el despliegue en development.
