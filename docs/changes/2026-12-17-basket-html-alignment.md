# Cambio: alinear la cesta Angular con el HTML de referencia

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: `develop`
- Estado: En curso
- PR/issue: `N/A`
- Tipo: `fix` / `ui`

## Objetivo

Corregir la diferencia visual y funcional detectada en `/cesta`: la implementación Angular solo mostraba texto y un botón sin estilos específicos, mientras que `07_DESARROLLO_WEB/cesta.html` define una fila de producto completa.

## Alcance

- Incluido:
  - Composición de la página sobre fondo blanco, sin el hero fotográfico que no existe en `cesta.html`.
  - Imagen del producto, nombre, formato, cantidad de cajas editable, total de línea y acción para eliminar.
  - Subtotal, aviso de validación del envío/total y enlace `Tramitar pedido` hacia `/envio`.
  - Enlace `Seguir comprando` y estado vacío conservando la navegación Angular.
  - Actualización segura de cantidad en `CartStore`, limitada a 1–20 cajas.
- No incluido: cálculo final de precios, impuestos, transporte, stock o estado del pedido; esos valores siguen bajo autoridad de la API y Stripe.

## Referencia comparada

- HTML: `NAVASUR_WEB_ENTREGA_COMPLETA/NAVASUR_WEB_PROJECT/07_DESARROLLO_WEB/cesta.html`.
- CSS y comportamiento de referencia: `style.css` y `main.js` del mismo directorio.
- Fuente de producto Angular: `apps/web/src/app/catalog.data.ts` y `mediaUrl()`.

## Archivos y áreas afectadas

- `apps/web/src/app/pages/basket.page.ts`: estructura, imagen, edición de cantidad, subtotal y checkout.
- `apps/web/src/app/cart.store.ts`: actualización acotada de cantidades.
- `apps/web/src/app/cart.store.spec.ts`: cobertura del límite y actualización de cantidad.
- `apps/web/src/styles.scss`: layout responsive de `.basket-row` y controles de cesta.
- `docs/design-consolidation.md` y `CHANGELOG.md`: baseline y resumen del cambio.

## Seguridad

- No se incorporan secretos, credenciales ni datos personales.
- La cantidad solo se normaliza en el estado local; el cliente no se considera autoridad de precios ni de pedidos.
- No cambian CORS, cookies, rate limits, Stripe, webhooks ni permisos.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.
- Rollback de datos: no aplica; revertir el cambio de frontend y store.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npm run build:web`; Angular 22 compiló correctamente. |
| Build API | `NO EJECUTADA` | Cambio limitado al frontend. |
| Tests | `OK` | `npm run test:web`; 2 archivos y 5 tests pasan. |
| Revisión diff | `OK` | `git diff --check` sin incidencias. |
| Flujo local | `OK` | `/cesta` verificada con producto; cantidad 1→2 actualizó total 58→116 €, subtotal y eliminación devolvieron el estado vacío. |
| Revisión visual | `OK` | La fila local coincide con la composición de `cesta.html`: imagen, datos, cajas, total, eliminar, subtotal y acciones. |

## Despliegue

- Entorno previsto: `development`.
- Commit/deploy: pendiente.
- Verificación posterior: comprobar `/cesta` en `https://navasur-development.netlify.app/cesta` con un producto añadido desde una ficha.
- Rollback: revertir el commit de este cambio.

## Riesgos y siguientes pasos

- Riesgos conocidos: los precios mostrados en la interfaz siguen siendo datos de referencia hasta su validación comercial y resolución definitiva por la API.
- Pendientes: confirmar la apariencia final en development y continuar con la integración real de checkout.
- Fecha o condición de cierre: tras el push y la verificación en Netlify development.
