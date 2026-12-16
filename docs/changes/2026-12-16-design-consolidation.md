# Consolidación de referencias visuales y editoriales

Fecha: 2026-12-16

## Contexto

Se compararon el prototipo HTML de `07_DESARROLLO_WEB`, `NAVASUR_Web_Content_Master.docx`, los PDFs de desktop/mobile y el manual de estilos. El HTML tenía las pantallas principales, pero con copy abreviado, estados de demo y patrones móviles incompletos.

## Cambios

- Se añadió `docs/design-consolidation.md` como matriz única de referencia.
- Se alineó el catálogo Angular con el Content Master: nombres, titulares, formatos, especificaciones, historia y notas de envío.
- Se completaron bloques editoriales de producto, origen, Nicoliva y receta.
- Se añadió menú hamburguesa y navegación inferior móvil, ocultando esta última durante checkout.
- Se conservaron las restricciones de seguridad: los precios del checkout deben salir del servidor y no se manejan tarjetas en el navegador.

## Pendientes y riesgos

- Precios, stock, promociones, portes, impuestos y contenidos multimedia necesitan validación antes de producción.
- Los formularios, favoritos, vídeos, filtros, CMS, autenticación y Stripe siguen siendo trabajo de integración.
- El build debe ejecutarse antes de integrar este cambio.

## Verificación

- [ ] `npm run build:web`
- [ ] Revisión visual en 320, 390, 768, 1280 y 1440 px
- [ ] Revisión de teclado, foco, contraste y navegación móvil
