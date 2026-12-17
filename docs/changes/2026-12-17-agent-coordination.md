# Cambio: sistema de coordinación entre agentes

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: `develop`
- Estado: Desplegado en development
- PR/issue: `N/A`
- Tipo: `docs` / `process`

## Objetivo

Permitir que otra sesión de Codex o un agente ejecutándose desde Cloud pueda retomar Navasur con el estado real del repositorio, el trabajo pendiente y las validaciones disponibles, sin depender de este chat.

## Alcance

- Incluido:
  - Carpeta `docs/agent-coordination/` versionada.
  - Protocolo de lectura, reclamación, entrega y no solapamiento.
  - Estado actual, tarea activa, actividad y plantilla de handoff.
  - Enlace desde el índice principal de documentación.
- No incluido:
  - Comunicación en tiempo real entre agentes.
  - Automatización de commits, merges o despliegues.
  - Almacenamiento de credenciales, prompts privados o transcripciones del chat.

## Archivos y áreas afectadas

- `docs/README.md`: incorpora la zona de coordinación al índice.
- `docs/agent-coordination/README.md`: protocolo compartido.
- `docs/agent-coordination/CURRENT.md`: estado canónico inicial.
- `docs/agent-coordination/ACTIVE-TASK.md`: formato de reclamación de tarea.
- `docs/agent-coordination/ACTIVITY.md`: primer registro de actividad.
- `docs/agent-coordination/handoffs/_template.md`: plantilla de entrega.

## Documentación y decisiones

- Documentos actualizados: `docs/README.md` y esta entrada.
- ADR relacionado: `N/A`; es un procedimiento documental y no modifica la arquitectura.
- Referencias: `AGENTS.md`, `docs/development.md`, `docs/environments.md`, `docs/deployment.md`.

## Seguridad

- No se añaden secretos, tokens, contraseñas, datos personales ni valores privados de proveedores.
- El protocolo exige no escribir secretos en la carpeta y mantiene la separación entre `development` y `production`.
- No cambia secretos, CORS, cookies, rate limits, webhooks ni permisos.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.
- Compatibilidad y rollback de datos: retirar la carpeta y su enlace no afecta a la aplicación ni a los datos.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Revisión de documentación | `OK` | Índice, protocolo, estado y plantilla creados. |
| Revisión de secretos | `OK` | El contenido no incluye credenciales ni tokens. |
| Build web | `NO EJECUTADA` | Cambio limitado a documentación; el build web ya estaba validado en el cambio anterior. |
| Tests | `NO EJECUTADA` | Cambio limitado a documentación; no se modifica código ejecutable. |
| `git diff --check` | `OK` | Ejecutado después de crear la carpeta de coordinación; sin incidencias. |

## Despliegue

- Entorno previsto: `ninguno`
- Commit/deploy: commit `8c3e499`; workflow `Navasur CI/CD` #11; documentación publicada en `origin/develop` para que Cloud pueda leerla.
- Verificaciones posteriores: `origin/develop` contiene la carpeta `docs/agent-coordination/`.
- Rollback: revertir este cambio documental.

## Riesgos y siguientes pasos

- Riesgo conocido: dos agentes pueden editar el mismo worktree si no respetan el protocolo; por eso se recomienda una rama o worktree por agente.
- Pendientes: revisar el estado del worktree y continuar con una rama propia para el siguiente cambio de Cloud.
- Fecha o condición de cierre: después de publicar la documentación en la rama compartida.
