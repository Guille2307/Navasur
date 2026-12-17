# Coordinación entre agentes

Esta carpeta es el punto compartido de continuidad para cualquier agente que trabaje en Navasur, incluido otro Codex ejecutándose desde Cloud. Su objetivo es que el trabajo se pueda retomar con evidencia del estado, sin depender de una conversación concreta.

## Qué puede y qué no puede hacer

Los archivos versionados permiten coordinar el estado, las decisiones y los siguientes pasos. No crean comunicación en tiempo real ni sustituyen Git, las revisiones de código o la autorización del usuario. Para que otro agente vea la información desde un clon remoto, estos archivos deben estar incluidos en un commit y publicados en la rama correspondiente.

Nunca se escriben aquí secretos, tokens, contraseñas, valores de conexión, datos personales ni transcripciones completas del chat.

## Lectura obligatoria al retomar

En este orden:

1. `AGENTS.md`.
2. `docs/README.md` y la documentación técnica relacionada con la tarea.
3. `docs/agent-coordination/CURRENT.md`.
4. `docs/agent-coordination/ACTIVE-TASK.md`.
5. El último registro relevante de `docs/changes/`.
6. `git status --short --branch` y el historial reciente.

Si el estado de Git contiene cambios que no son del agente actual, no se borran, resetean ni sobrescriben. Primero se identifica su alcance y se trabaja en una rama o worktree separado cuando sea posible.

## Protocolo para no estorbarse

### Antes de editar

- Comprobar que `ACTIVE-TASK.md` está disponible o que la tarea actual no se solapa con la reclamada.
- Reclamar el trabajo editando `ACTIVE-TASK.md` con agente, fecha, rama, objetivo, archivos previstos y validaciones.
- Usar una rama de trabajo propia, preferiblemente `codex/<tema>`; `develop` integra desarrollo y `main` queda reservado para producción.
- Si existe otro trabajo activo sobre los mismos archivos, no se fuerza la integración: se deja una nota en `ACTIVITY.md` y se espera una decisión o una revisión.

### Mientras se trabaja

- Mantener la tarea acotada y actualizar el estado si aparece un bloqueo.
- Registrar decisiones relevantes en `docs/decisions/` y cambios materiales en `docs/changes/`.
- Distinguir siempre `Implementado`, `Preparado`, `Pendiente` y `Bloqueado`.
- Ejecutar las validaciones disponibles y anotar el comando y el resultado.

### Al entregar

1. Actualizar `CURRENT.md` con el estado real, la rama y el siguiente paso seguro.
2. Completar el registro de `docs/changes/`.
3. Añadir una entrada breve a `ACTIVITY.md` con fecha, agente, resultado y evidencia.
4. Marcar `ACTIVE-TASK.md` como `AVAILABLE` si la tarea ya no está en curso, o dejar claro el bloqueo.
5. Revisar `git diff --check` y no incluir secretos.
6. Crear commit y publicar la rama solo cuando el usuario lo autorice o forme parte del flujo solicitado.

## Archivos de esta carpeta

| Archivo | Función |
| --- | --- |
| `CURRENT.md` | Resumen canónico del estado del producto y del trabajo pendiente. |
| `ACTIVE-TASK.md` | Reclamación temporal de una tarea para evitar solapamientos. |
| `ACTIVITY.md` | Registro breve y append-only de entregas y bloqueos. |
| `handoffs/_template.md` | Plantilla para una entrega detallada entre agentes. |
| `handoffs/` | Entregas históricas que necesiten más detalle que `ACTIVITY.md`. |

## Convención de estados

- `AVAILABLE`: no hay una tarea reclamada en esta carpeta.
- `IN_PROGRESS`: un agente está trabajando en la tarea descrita.
- `HANDOFF_READY`: el trabajo está listo para que otro agente lo revise o continúe.
- `BLOCKED`: no se puede avanzar sin una decisión del usuario o un cambio externo.
- `DONE`: la tarea está terminada y validada; el registro de cambio conserva la evidencia.

Una tarea `IN_PROGRESS` no es una autoridad para modificar producción. Los despliegues siguen `docs/environments.md` y `docs/deployment.md`, y requieren una intención explícita.
