# Gestión de contenido y futuro panel de administración

El panel de agencia es un objetivo de producto posterior al rediseño inicial. Este documento define las reglas que deben guiar su diseño; no implica que el panel ya exista.

## Estado actual de los contenidos legales

La web dispone de dos páginas legales estáticas en Angular, accesibles desde el footer:

- `/privacidad`: política de privacidad, consentimiento, marketing, cookies, estadísticas y sitios de terceros.
- `/terminos`: términos y condiciones de venta, pedidos, devoluciones, envíos, facturación y garantía.

Estas páginas se han creado con el texto facilitado por el equipo. No implican que exista todavía un CMS legal ni un flujo de aprobación editorial. Antes de promover a `production` deben validarse la denominación social, la dirección y el correo de contacto, los plazos y condiciones de devolución, la política de cookies/analítica y el resto de obligaciones legales aplicables.

Cuando se implemente el panel, los legales deberán seguir el flujo de borrador, revisión, publicación explícita, historial y auditoría descrito en este documento. No se debe permitir que un editor publique cambios legales sin el permiso y la revisión que defina el negocio.

## Alcance editorial previsto

La agencia podrá gestionar contenido estructurado como páginas, secciones, productos, precios editoriales, recetas, SEO, legales y configuración global. No podrá editar desde el CMS secretos, variables de infraestructura, configuración de Stripe ni permisos de base de datos.

## Modelo de publicación

Se recomienda separar:

- borrador;
- revisión previa;
- publicación explícita;
- historial de revisiones;
- restauración de una versión anterior;
- auditoría de quién cambió qué y cuándo.

La web pública solo debe leer contenido publicado. Un cambio de precio comercial debe tener reglas de negocio y autorización propias; no debe depender únicamente de un campo editorial.

## Seguridad prevista

- Autenticación con un proveedor gestionado o solución revisada; la elección requiere ADR.
- Roles mínimos: administrador, editor y lector/revisor.
- MFA para cuentas administrativas.
- Cookies `HttpOnly`, `Secure` y `SameSite` cuando la arquitectura de sesión lo permita.
- No almacenar tokens de administración en `localStorage`.
- Protección CSRF para sesiones basadas en cookies.
- Sanitización server-side y contenido estructurado; evitar HTML arbitrario.
- Auditoría inmutable o con controles de integridad.
- Límites de subida, validación MIME, antivirus y almacenamiento externo para medios.

## Decisiones aún abiertas

- Proveedor de identidad.
- Proveedor de almacenamiento de imágenes y vídeos.
- Editor de contenido estructurado.
- Flujo exacto de aprobación y publicación programada.
- Política de backups y retención de revisiones.

Antes de implementar el panel, actualizar el [`ADR-0005`](decisions/ADR-0005-admin-content-management.md), el modelo de datos, la API y el threat model.
