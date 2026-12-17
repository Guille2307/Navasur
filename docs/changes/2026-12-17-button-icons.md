# Cambio: quitar iconos de los botones salvo cesta y volver arriba

- Fecha: 2026-12-17
- Autor/agente: Claude
- Rama: `develop`
- Estado: En curso
- PR/issue: `N/A`
- Tipo: `ui`

## Objetivo

El cliente pide que ningún botón de la web lleve icono, excepto el botón de la cesta del carrito y el botón flotante de volver arriba, que conservan el suyo.

## Alcance

- Incluido:
  - Flecha `→` eliminada de los botones `.button`: Descubre nuestros aceites (inicio), Ver producto (catálogo), Añadir al carrito (ficha), Seguir comprando, Continuar y Ver nuestros aceites (cesta), Continuar a Stripe (pago), Solicitar información comercial (profesional) y Descubrir aceites (cuenta).
  - Flecha `↗` eliminada del botón Contactar con Navasur (inicio).
  - Flecha `→` eliminada de los enlaces de tarjeta `.card-link`: Ver receta (recetas) y Descubrir (productos relacionados en la ficha), a petición del cliente.
  - Botón de menú móvil: el icono de hamburguesa (SVG) y el `☰` del texto `Menú ☰` se sustituyen por el texto `Menú` en todos los tamaños.
  - Botón de cerrar el diálogo de contacto: `×` pasa a texto `Cerrar`.
- Se mantienen con icono: `.cart-link` (cesta) y `.scroll-top` (volver arriba).
- No incluido (quedan igual): iconos de la barra de navegación inferior móvil, enlace `← Volver a recetas y momentos` y favicon.

## Archivos y áreas afectadas

- `apps/web/src/app/app.html`: botón `.menu-toggle` con texto `Menú` en lugar del SVG.
- `apps/web/src/app/app.scss`: `.menu-toggle` pasa de círculo de 46px a botón tipo píldora con texto.
- `apps/web/src/styles.scss`: eliminado el `::after` `Menú ☰` y la regla que ocultaba el icono en móvil; `.dialog-close` pasa a píldora con texto.
- `apps/web/src/app/pages/*.page.ts`: flechas eliminadas en account, basket, catalog, checkout, home, product, professional y recipes; texto `Cerrar` en contact.
- `apps/web/src/app/app.spec.ts`: test que comprueba que el menú no tiene icono y que cesta y volver arriba sí lo tienen.

## Documentación y decisiones

- Documentos actualizados: este registro y `CHANGELOG.md`.
- ADR relacionado: `N/A`.
- Referencia de contenido o diseño: petición del cliente.

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: ninguno.
- Validaciones y controles: cambio de plantilla y estilo.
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
- Verificaciones posteriores: comprobar en navasur-development.netlify.app que los botones no tienen iconos salvo cesta y volver arriba.
- Rollback: revertir el commit de este cambio.

## Riesgos y siguientes pasos

- Riesgos conocidos: ninguno.
- Pendientes: verificación en development; confirmar con el cliente si la barra inferior móvil también debe perder sus iconos.
- Fecha o condición de cierre: tras el despliegue en development.
