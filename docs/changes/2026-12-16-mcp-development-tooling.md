# Cambio: MCP y skills para desarrollo

- Fecha: 2026-12-16
- Autor/agente: Codex + equipo Navasur
- Rama: `develop`
- Estado: Configurado localmente; conexiones externas pendientes de autorización
- PR/issue: N/A
- Tipo: `chore` / `docs`

## Objetivo

Incorporar herramientas de asistencia que conozcan Angular y permitan operar Railway, Netlify, Stripe y GitHub con controles explícitos.

## Cambios realizados

- Añadido `.vscode/mcp.json` con el Angular CLI MCP oficial.
- Configurado el servidor Angular con `--read-only` y `--local-only`.
- Configurado el workspace del MCP en `apps/web`.
- Instalado el skill oficial `angular-developer` en el entorno de Codex, fuera del repositorio y fuera de las dependencias de la aplicación.
- Añadida [`docs/mcp-and-skills.md`](../mcp-and-skills.md) con alcance, orden de uso y reglas de seguridad.
- Solicitadas las conexiones oficiales de Railway, Netlify y Stripe; quedan pendientes de autorización del usuario.

## Seguridad

- No se han añadido tokens, claves ni variables privadas.
- El MCP de Angular no forma parte del runtime ni del bundle desplegado.
- El MCP de Angular no puede modificar archivos ni acceder a Internet desde su configuración actual.
- Las conexiones con escritura de proveedores deben usarse sobre `development` por defecto y con mínimo privilegio.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| JSON MCP válido | `OK` | `ConvertFrom-Json` y comprobación de flags |
| Enlaces documentales | `OK` | Comprobación automática de enlaces internos |
| Build web | `NO EJECUTADA` | No cambia código de aplicación en este cambio |

## Siguientes pasos

- Autorizar las conexiones de Railway, Netlify y Stripe si se van a usar desde Codex.
- Recargar el host MCP/VS Code para que aparezca `angular-cli`.
- Mantener cualquier acción de despliegue o modificación de variables sujeta a confirmación explícita.
