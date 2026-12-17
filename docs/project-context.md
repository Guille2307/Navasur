# Contexto de producto

## Objetivo

Rediseñar la web de Navasur como una experiencia comercial y editorial para presentar su catálogo, origen, recetas, información de marca, contacto y compra online. El sistema debe permitir evolucionar hacia un panel para que la agencia gestione el contenido sin editar código.

## Referencias de diseño y contenido

La prioridad de referencia es:

1. `NAVASUR_Web_Content_Master.docx`: referencia principal de contenido, estructura y capturas.
2. `NAVASUR_WEB_ENTREGA_COMPLETA/NAVASUR_WEB_PROJECT`: aproximación HTML y mapa funcional de rutas.
3. Recursos de la carpeta de Google Drive compartida por el equipo.

Estos materiales de trabajo están excluidos de Git por tamaño y por contener fuentes de diseño. Si cambia una referencia, hay que documentar qué versión se utilizó y qué contenido se validó.

## Dirección visual

- Paleta basada en verde profundo, lima y marfil.
- Tipografías de referencia: Playfair Display Italic y Montserrat.
- Diseño responsive con prioridad móvil y desktop.
- El contenido final, las fotografías, los precios, los legales y los formularios deben validarse antes de producción.

## Mapa funcional actual

Las rutas principales previstas incluyen inicio, catálogo, detalle de producto, origen, Nicoliva, recetas, contacto, profesionales, cesta, checkout, cuenta, envío, pago y confirmación. Las rutas pueden crecer, pero cada ruta nueva debe tener contenido, SEO, estado de publicación y criterio de accesibilidad documentados.

## Alcance no implementado todavía

- Panel de administración para la agencia.
- Gestión de usuarios y roles editoriales.
- Borradores, revisiones, publicación programada y auditoría.
- Gestión de medios en almacenamiento externo.
- Integración definitiva con la cuenta de Stripe y sus claves de producción.
- Validación final de textos legales, catálogo y operaciones de pedidos. Las páginas `/privacidad` y `/terminos` ya están incorporadas con el texto facilitado, pendientes de aprobación jurídica y comercial.

## Interpretación de “Angular con Next”

La implementación actual interpreta la petición como Angular para frontend y NestJS para backend, con dos aplicaciones en el mismo repositorio. Si “Next” significaba Next.js, la decisión afecta al frontend, al SSR, al despliegue y a la CI; no debe cambiarse implícitamente: requiere un ADR nuevo y una revisión de arquitectura.
