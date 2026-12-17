# Consolidación de diseño y contenido

## Propósito

Este documento consolida las referencias entregadas para el rediseño de Navasur y sirve como criterio de aceptación para el desarrollo Angular. Si hay una discrepancia futura, debe registrarse en `docs/changes/` antes de cambiar el código.

## Fuentes revisadas

| Fuente | Papel | Criterio de uso |
| --- | --- | --- |
| `NAVASUR_WEB_ENTREGA_COMPLETA/NAVASUR_WEB_PROJECT/07_DESARROLLO_WEB` | Web entregada en HTML | Baseline principal para implementar estructura, composición, navegación y comportamiento visual en Angular |
| `NAVASUR_Web_Content_Master.docx` | Contenido editorial y comercial | Fuente para completar y validar copy, arquitectura de contenidos y requisitos de negocio de cada pantalla |
| `NAVASUR_WEB_ENTREGA_COMPLETA/NAVASUR_WEB_PROJECT/04_STYLE_GUIDE/NAVASUR_Web_Style_Guide.pdf` | Manual visual | Fuente principal para color, tipografía, grid, responsive, accesibilidad y estados |
| `NAVASUR_WEB_ENTREGA_COMPLETA/NAVASUR_WEB_PROJECT/02_DISENO_DESKTOP/NAVASUR_Web_Design_Desktop.pdf` | Dirección de escritorio | Referencia de composición, módulos y dependencias de CMS |
| `NAVASUR_WEB_ENTREGA_COMPLETA/NAVASUR_WEB_PROJECT/03_DISENO_MOBILE/NAVASUR_Web_Design_Mobile.pdf` | Dirección móvil | Referencia de navegación móvil, checkout, filtros y adaptación de componentes |

El DOCX no contiene imágenes embebidas; por eso las decisiones visuales se contrastaron con los PDFs de diseño y con los recursos presentes en `apps/web/public/assets`. Las imágenes definitivas, retratos, vídeos, logo original de Nicoliva y material de almazara siguen siendo dependencias editoriales.

## Jerarquía de decisión

1. Seguridad, legalidad, accesibilidad y validación del negocio.
2. HTML de `07_DESARROLLO_WEB` para estructura, composición, navegación y comportamiento visual.
3. Manual de estilos para tokens, responsive, estados y accesibilidad.
4. Content Master para textos, arquitectura editorial, catálogo y checkout.
5. PDFs de desktop/mobile para contrastar módulos y resolver ambigüedades.

El HTML es la referencia de implementación visual, pero contiene datos ficticios y una cesta local; no es autoridad para precios definitivos, pagos, autenticación, stock ni textos legales.

## Matriz de comparación

| Área | Content Master / diseño | HTML entregado | Estado Angular consolidado |
| --- | --- | --- | --- |
| Pantallas | 16 pantallas: home, catálogo, 3 familias, origen, Nicoliva, recetas, receta, contacto, cesta, envío, pago, confirmación, cuenta y profesional | 16 HTML que forman el baseline de implementación | Las 16 rutas están cubiertas; se mantienen rutas separadas para checkout |
| Home | “Tres formas de disfrutar. Una misma pasión.”, origen, Nicoliva, recetas y profesionales | Estructura correcta, copy abreviado | Heading y textos editoriales principales actualizados; recursos pendientes de aprobación |
| Catálogo | Familias, cajas completas, formatos, precio por litro y total | Tarjetas y precios demo | Datos de opciones y precios de referencia centralizados en `catalog.data.ts`; validación comercial pendiente |
| Cesta | Fila con imagen, cajas editables, total por línea, eliminación, subtotal y tramitación | `basket-row`, subtotal y enlace de checkout demo | La ruta Angular replica la estructura visual, mantiene la edición local de cantidades y deja el total definitivo bajo autoridad de la API |
| aCero | Cosecha temprana, Picual, Sierra del Acero, Jaén, extracción en frío y ficha técnica | Ficha breve | Copy, especificaciones y bloque editorial incorporados |
| Edición Limitada | Copy “Haz especial cualquier día”, Picual, 250/500 ml, notas de cata | Ficha breve | Copy, formatos y ficha técnica incorporados |
| Formatos familiares | Copy “Que nunca falte lo bueno”, 2 L/5 L, cajas y precio por litro | Ficha breve | Copy, formatos y ficha técnica incorporados |
| Origen | Historia, tierra, proceso y CTA “Descubre cómo lo hacemos” | Historia genérica y recurso provisional | Copy reforzado; el vídeo corporativo está conectado en development; almazara y restantes materiales corporativos quedan pendientes de validación |
| Nicoliva | Vídeos/reels actualizables, logo original, retratos y “Nicoliva Rules” | Placeholders de cine | Placeholders marcados como pendientes para no presentar material provisional como definitivo |
| Recetas | Tres categorías, filtros, banco editorial, detalle, favoritos, compartir, vídeo y relacionados | Cuatro tarjetas y un detalle | Las 12 cards tienen imagen editorial horizontal; el detalle incluye favoritos/compartir como base y los filtros se mantienen en cliente; CMS, vídeos y favoritos persistentes quedan pendientes |
| Contacto | Dos accesos independientes: particular/profesional; consentimiento separado | Modales de demo | Se conserva separación; envío real, antispam, CRM y consentimiento deben conectarse al API |
| Checkout | Invitado, dirección, facturación, cálculo, Stripe, términos sin marcar, estado real | Flujo demo local | API de checkout ya es la autoridad de precios; falta completar formularios, Stripe y estados reales |
| Navegación móvil | Menú hamburguesa y bottom nav: Inicio, Productos, Recetas, Origen, Mi cuenta; oculto en checkout | Sin bottom nav ni menú completo | Incorporados en `App`; el bottom nav se oculta en envío/pago/confirmación |
| Estilo | `#142B19`, `#E1E600`, `#788638`, blanco, marfil, Montserrat, Playfair Display Italic, 390/4 columnas móvil, 1280 máximo | Tokens equivalentes, responsive incompleto | Tokens conservados, foco visible, mínimo 48 px, menú/bottom nav y estados responsive añadidos |
| Accesibilidad | WCAG AA, teclado, zoom, sin scroll horizontal, labels persistentes | Parcial | El shell global mantiene foco visible y min-width 320; cada formulario nuevo debe seguir la misma regla |

## Cambios realizados en esta consolidación

- Centralización del copy de producto y de las especificaciones editoriales en `apps/web/src/app/catalog.data.ts`.
- Fichas de producto con historia, ficha técnica y nota de envío pendiente de validación.
- Actualización de home, origen, Nicoliva y detalle de receta con el copy del Content Master.
- Menú móvil accesible con `aria-expanded` y cierre automático al navegar.
- Bottom navigation móvil según el manual; se oculta durante el checkout.
- Botones deshabilitados con estado visual explícito y acciones base de favoritos/compartir en receta.
- Mantención de la seguridad del checkout: el cliente no se considera autoridad de precios y no se incorporan datos de tarjeta al frontend.
- Generación de 11 imágenes editoriales sin texto ni logotipos para completar las cards de recetas, momentos y locuras; se publican en `navasur-development-public/recipes/` y se mantienen rutas locales como fallback.

## Pendientes que no se deben cerrar con texto inventado

- Confirmar precios, promociones, stock, impuestos, portes, zonas de entrega y denominación comercial definitiva.
- Sustituir los placeholders restantes por fotografías originales, logo/retrato/vídeos de Nicoliva y material real de almazara. Las secciones de origen de la Home y `/origen` utilizan la panorámica `IMG_4295 2.jpg` de Drive.
- Validar jurídicamente las páginas legales añadidas (`/privacidad` y `/terminos`), completar el consentimiento de marketing y la política de cookies efectiva, y revisar los estados de error.
- Conectar filtros, favoritos, vídeos y contenidos a un CMS/panel de administración.
- Completar dirección de envío/facturación, invitado, cálculo de portes, Stripe y estados de pago desde API/webhooks.
- Verificar responsive y accesibilidad en 320, 390, 768, 1280 y 1440 px, además de teclado, contraste y rendimiento.

## Regla de aceptación para nuevas pantallas

Una pantalla solo se considera consolidada cuando tiene: copy validado, estados de carga/vacío/error/éxito cuando aplique, navegación responsive, foco de teclado, textos alternativos, fuente de datos definida y una nota de validación comercial/editorial si todavía existe una dependencia externa.
