# ADR-0005: Panel editorial para la agencia

- Estado: Propuesto
- Fecha: 2026-12-16

## Contexto

Al terminar el desarrollo, la agencia debe poder cambiar el contenido web sin depender de un despliegue de código.

## Dirección propuesta

Crear una sección administrativa Angular protegida y endpoints NestJS bajo `/api/admin/*`. El contenido será estructurado, con borradores, revisión, publicación explícita, revisiones restaurables y auditoría.

## Restricciones

- Lo público solo consume contenido publicado.
- El panel no administra secretos, infraestructura ni claves de Stripe.
- La autenticación, MFA, roles, CSRF, almacenamiento de medios y sanitización deben estar resueltos antes de abrir acceso a la agencia.

## Pendiente de decisión

Proveedor de identidad, modelo exacto de contenido, almacenamiento de medios y flujo de aprobación. Esta ADR debe pasar a `Aceptado` solo después de una revisión de seguridad y de producto.

