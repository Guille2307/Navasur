# Corrección de la fuente de implementación

Fecha: 2026-12-16

## Decisión

La implementación Angular debe reproducir la web entregada en:

`NAVASUR_WEB_ENTREGA_COMPLETA/NAVASUR_WEB_PROJECT/07_DESARROLLO_WEB`

Esa carpeta es el baseline principal para estructura, composición, navegación y comportamiento visual de las pantallas.

## Uso de las otras referencias

- `NAVASUR_Web_Content_Master.docx`: completa y valida copy, contenido editorial, catálogo y requisitos de negocio.
- `NAVASUR_Web_Style_Guide.pdf`: valida tokens, tipografía, responsive, estados y accesibilidad.
- PDFs de diseño desktop/mobile: ayudan a resolver módulos o diferencias que no estén claras en el HTML.

## Consecuencia técnica

El HTML no se desplegará directamente. Se portará pantalla a pantalla a Angular, manteniendo la separación entre frontend Netlify y API Railway. Los datos demo del HTML no sustituyen la autoridad del servidor para precios, stock, pedidos, pagos o autenticación.
