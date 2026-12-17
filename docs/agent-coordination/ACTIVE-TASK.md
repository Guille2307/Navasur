# Tarea activa de coordinación

- Estado: `HANDOFF_READY`
- Agente: `ChatGPT/Codex`
- Fecha de reclamación: `2026-12-17 13:52 UTC`
- Rama: `codex/origin-video`
- Objetivo: Integrar el vídeo corporativo de R2 en la sección “Del olivo a tu mesa” de Nuestro origen, con controles nativos, sin autoplay y preparado para el entorno de desarrollo.
- Fuera de alcance: panel de administración, cambios de API de subida y producción.
- Archivos previstos: `apps/web/src/app/pages/origin.page.ts`, `apps/web/src/styles.scss`, documentación de almacenamiento, coordinación y registro de cambio.
- Validaciones previstas: `npm run build:web`, `npm run test:web`, `git diff --check` y comprobación del objeto público en R2 development.

## Cómo reclamar

Antes de editar una tarea, sustituye los valores anteriores por:

- Estado: `IN_PROGRESS`.
- Agente/sesión: nombre identificable del agente.
- Fecha y hora en UTC.
- Rama o worktree utilizado.
- Objetivo concreto y fuera de alcance.
- Archivos o áreas que se tocarán.
- Comandos de validación previstos.

No uses este archivo para guardar credenciales ni para bloquear indefinidamente el repositorio. Si el trabajo termina, cambia el estado a `HANDOFF_READY` o `AVAILABLE` y deja la evidencia en `CURRENT.md`, `ACTIVITY.md` y `docs/changes/`.
