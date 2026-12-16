# Instrucciones de trabajo para Navasur

Este archivo es la guía de continuidad para desarrolladores y agentes que trabajan en el repositorio. Antes de modificar código, lee `docs/README.md` y, según el alcance, la documentación técnica relacionada.

## Fuente de verdad

- `docs/README.md` es el índice de documentación.
- `docs/project-context.md` recoge el alcance de producto y las referencias de diseño.
- `docs/architecture.md` describe la arquitectura implementada.
- `docs/environments.md` y `docs/deployment.md` describen los dos entornos y sus despliegues.
- `docs/security.md` y `docs/payments-stripe.md` son obligatorios para cambios de seguridad, checkout, pedidos o pagos.
- `docs/content-management.md` describe el panel de administración planificado; no debe tratarse como funcionalidad implementada.
- `docs/mcp-and-skills.md` describe las herramientas MCP y skills aprobadas para el desarrollo.
- Las instrucciones más cercanas al código tienen prioridad. Por ejemplo, `apps/api/AGENTS.md` añade reglas específicas para NestJS.

## Reglas no negociables

1. Solo existen dos entornos: `development` y `production`. No se debe crear un tercer entorno operativo sin una decisión registrada en un ADR.
2. `develop` apunta a desarrollo y `main` apunta a producción. Producción solo se modifica cuando el cambio está listo y el despliegue es intencionado.
3. El frontend se sirve desde Netlify y la API junto con PostgreSQL desde Railway.
4. No se guardan secretos en Git, Angular, logs, capturas, documentación ni mensajes. Usa Railway, Netlify, GitHub Secrets o Stripe según corresponda.
5. El cliente nunca decide precios, descuentos, importes ni el estado de un pedido. La API resuelve los precios desde la base de datos y Stripe confirma pagos mediante webhooks firmados.
6. No instales herramientas globales en el ordenador del usuario. Para desarrollo local usa las dependencias del proyecto, Docker si está disponible o CI; si el daemon Docker no está disponible, documenta la limitación.
7. No uses comandos destructivos sobre el repositorio o sus datos sin autorización explícita.
8. Los MCPs con escritura o despliegue se usan con mínimo privilegio y sobre `development` por defecto. Nunca introduzcas credenciales en archivos de configuración versionados.

## Obligaciones al cambiar el proyecto

Antes de abrir una PR:

- Actualiza la documentación técnica afectada.
- Añade un registro en `docs/changes/YYYY-MM-DD-descripcion.md` para cada cambio material.
- Añade o actualiza un ADR en `docs/decisions/` si cambia arquitectura, infraestructura, seguridad, pagos o el modelo de contenido.
- Añade tests o explica por qué no aplican.
- Ejecuta las validaciones disponibles y anota sus resultados en el registro de cambio.
- Revisa si cambian variables de entorno, migraciones, permisos, CORS, webhooks o rollback.

## Continuidad para agentes

Al retomar una tarea:

1. Comprueba la rama, el estado de Git y el último registro en `docs/changes/`.
2. Lee el ADR y el runbook relacionado si la tarea afecta infraestructura o datos.
3. No asumas que una funcionalidad planificada está implementada: distingue siempre entre `Implementado`, `Preparado` y `Pendiente`.
4. Al terminar, deja documentados el estado actual, las validaciones ejecutadas y los siguientes pasos.
