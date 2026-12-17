# Documentación de Navasur

Este es el punto de entrada para cualquier persona o agente que vaya a trabajar en el proyecto. La documentación se versiona junto con el código para que una incorporación nueva no dependa de conversaciones antiguas.

## Lectura recomendada

1. [`CONTRIBUTING.md`](../CONTRIBUTING.md): cómo empezar, trabajar y abrir una PR.
2. [`project-context.md`](project-context.md): objetivo, alcance, referencias y estado de producto.
3. [`architecture.md`](architecture.md): aplicaciones, datos y flujos principales.
4. [`design-consolidation.md`](design-consolidation.md): comparación de fuentes y baseline visual/editorial.
5. [`environments.md`](environments.md): ramas, URLs, variables y separación de entornos.
6. [`development.md`](development.md): comandos locales, Docker y validaciones.
7. [`security.md`](security.md): controles obligatorios y revisión de amenazas.
8. [`deployment.md`](deployment.md): GitHub Actions, Railway, Netlify y rollback.
9. [`storage-r2.md`](storage-r2.md): almacenamiento privado/público de media en Cloudflare R2.
10. [`agent-coordination/README.md`](agent-coordination/README.md): protocolo de continuidad y coordinación entre agentes.
11. [`production-readiness.md`](production-readiness.md): todo lo que falta antes de activar producción (correo, superusuario, media, Stripe, contenido).

## Índice

| Área | Documento | Cuándo leerlo |
| --- | --- | --- |
| Producto | [`project-context.md`](project-context.md) | Antes de cambiar contenido o rutas |
| Diseño y contenido | [`design-consolidation.md`](design-consolidation.md) | Antes de cambiar una pantalla, copy o componente visual |
| Arquitectura | [`architecture.md`](architecture.md) | Antes de cambiar límites entre web, API o base de datos |
| Entornos | [`environments.md`](environments.md) | Antes de tocar configuración o despliegues |
| Desarrollo | [`development.md`](development.md) | Al preparar el entorno local o CI |
| Seguridad | [`security.md`](security.md) | En cualquier cambio que acepte datos o maneje cuentas |
| Stripe | [`payments-stripe.md`](payments-stripe.md) | En checkout, pedidos, precios o webhooks |
| Storage | [`storage-r2.md`](storage-r2.md) | En imágenes, media o el futuro panel de agencia |
| Contenido | [`content-management.md`](content-management.md) | En el futuro panel de administración |
| Despliegue | [`deployment.md`](deployment.md) | Al publicar en Railway o Netlify |
| Pendientes de producción | [`production-readiness.md`](production-readiness.md) | Antes de promover a `main` o al cerrar un pendiente |
| MCP y skills | [`mcp-and-skills.md`](mcp-and-skills.md) | Al trabajar con asistentes de desarrollo o proveedores |
| Operaciones | [`operations/README.md`](operations/README.md) | Para comprobar salud o responder a incidencias |
| Decisiones | [`decisions/README.md`](decisions/README.md) | Al cambiar una decisión técnica existente |
| Cambios | [`changes/README.md`](changes/README.md) | En cada cambio material |
| Coordinación | [`agent-coordination/README.md`](agent-coordination/README.md) | Al retomar o entregar trabajo entre agentes |

## Cómo mantener la documentación

La documentación cambia con el código, no después de él. Aplica esta matriz:

| Tipo de cambio | Actualización mínima |
| --- | --- |
| Comportamiento de una aplicación | Registro en `docs/changes/` + documento técnico afectado |
| Arquitectura, proveedor o infraestructura | Registro + ADR + `environments.md` o `deployment.md` |
| Seguridad, autenticación o datos personales | Registro + `security.md` + runbook si procede |
| Stripe, precios, pedidos o webhooks | Registro + `payments-stripe.md` |
| Contenido, publicación o panel de agencia | Registro + `content-management.md` + ADR si cambia el modelo |
| Incidencia recurrente | Registro + `operations/` |
| Versión o despliegue relevante | Registro + `CHANGELOG.md` |

## Estado actual

- **Implementado:** web Angular, API NestJS, PostgreSQL en Railway, frontend en Netlify, checkout con Stripe en modo prueba (ADR-0009) y controles de seguridad iniciales.
- **Preparado:** CI/CD y sitios de producción, pendientes de secretos y activación controlada.
- **Implementado en development:** cuentas de cliente, verificación de email y recuperación de contraseña (correo con Resend pendiente de dominio).
- **Pendiente:** catálogo final, contenido definitivo, validación jurídica de los legales, pagos reales, envío de correo real, panel de administración, publicación y auditoría editorial. Lista completa en [`production-readiness.md`](production-readiness.md).

Si una página contradice al código, primero registra la discrepancia en el cambio que estás trabajando y actualiza la documentación como parte de la misma modificación.
