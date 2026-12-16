# MCP y skills de desarrollo

## Qué se ha conectado

### Angular CLI MCP

El repositorio incluye [`../.vscode/mcp.json`](../.vscode/mcp.json) con el MCP oficial de Angular CLI. Está configurado con:

- `--read-only`: no registra herramientas que modifiquen el proyecto.
- `--local-only`: no necesita consultar Internet desde el servidor MCP.
- `cwd` en `apps/web`: apunta al workspace Angular correcto dentro del repositorio.

La primera vez que VS Code lo active puede resolver `@angular/cli` con `npx`. Esto no modifica `package.json` ni instala una dependencia de la aplicación; si la política del equipo impide cualquier descarga local, el MCP se puede desactivar y la CI seguirá siendo la validación oficial.

Herramientas útiles para Navasur: listar proyectos, consultar buenas prácticas, analizar el workspace, iniciar/parar el dev server y ejecutar targets de build/test.

El MCP es una herramienta para desarrollar, no se incluye en el bundle Angular ni se despliega a Netlify/Railway.

## Skills activados

Se ha añadido al entorno de Codex el skill oficial `angular-developer` de [`angular/skills`](https://github.com/angular/skills). Aporta criterios actualizados para Angular moderno, Signals, routing, SSR, accesibilidad, formularios, HTTP, testing y CLI.

También están disponibles en esta sesión y son relevantes para el proyecto:

- `browser`: comprobar la web desplegada y flujos visuales.
- `documents`: leer y revisar el DOCX de referencia.
- `google-drive`: localizar recursos de diseño y contenido.
- `figma`: usarlo cuando exista un diseño editable o haya que mantener componentes visuales.
- `pdf`: revisar entregables PDF si el contenido legal o comercial llega en ese formato.
- `sites`: solo para tareas de publicación/hosting gestionadas por Sites; el hosting real de Navasur sigue siendo Netlify.
- `plugin-management`: buscar y conectar proveedores externos sin instalar integraciones innecesarias.

## MCPs recomendados para conectar

Se han localizado integraciones oficiales disponibles para:

- **Railway:** diagnósticos, despliegues, variables, logs, servicios y PostgreSQL.
- **Netlify:** deploys, variables, logs, observabilidad y configuración del sitio.
- **Stripe:** documentación, detalles de API y revisión de integraciones de pagos.
- **GitHub:** ya está disponible para repositorio, PRs, issues y Actions.

Las conexiones de Railway, Netlify y Stripe requieren autorización de sus cuentas. No se guardan tokens en el repositorio ni en esta documentación. Las acciones de escritura o despliegue necesitan confirmación explícita y se ejecutan siempre sobre el entorno correcto.

## Orden de uso

1. Para código Angular: skill `angular-developer` + Angular CLI MCP.
2. Para revisar el resultado: `browser`.
3. Para infraestructura de development: Railway MCP y Netlify MCP.
4. Para checkout y webhooks: Stripe MCP + [`payments-stripe.md`](payments-stripe.md).
5. Para cambios de repositorio: GitHub MCP + registro en `docs/changes/`.

## Regla de seguridad

No se conectan MCPs que no tengan una función clara en Navasur. Los MCPs con capacidad de escritura se usan con mínimo privilegio, sobre development por defecto y sin copiar secretos al chat, al código o a los logs.

