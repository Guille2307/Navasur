# Cambio: lista de pendientes para activar producción

- Fecha: 2026-12-17
- Autor/agente: Claude (hilo del proyecto)
- Rama: develop
- Estado: Hecho
- PR/issue: N/A
- Tipo: `docs`

## Objetivo

Dejar en un único sitio lo que falta para activar el correo y, en general, para promover a producción, porque el envío con Resend queda en espera hasta que Guillermo tenga acceso al dominio del cliente.

## Alcance

- Incluido: `docs/production-readiness.md` (correo, migraciones, superusuario, media, Stripe, contenido, infraestructura), enlaces desde `docs/README.md`, `docs/agent-coordination/CURRENT.md` y `docs/security.md`, CHANGELOG.
- No incluido: cambios de código ni de configuración. Production y `main` sin tocar.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web / API / tests | `NO EJECUTADA` | Solo documentación |
| CI | ver commit | GitHub Actions en `develop` |
