# Gestión de contenido y futuro panel de administración

El panel de agencia es un objetivo de producto posterior al rediseño inicial. Este documento define las reglas que deben guiar su diseño; no implica que el panel ya exista.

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

