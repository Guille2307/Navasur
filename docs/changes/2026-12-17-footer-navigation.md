# Cambio: navegación del footer

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: `develop`
- Estado: Desplegado en development
- PR/issue: `N/A`
- Tipo: `feat` / `fix`

## Objetivo

Simplificar el footer eliminando el aviso de prototipo y concentrando los accesos de contacto y legales en un único menú horizontal.

## Implementado

- Eliminado `Prototipo de desarrollo · No realiza pedidos`.
- Renombrado `Profesionales` a `Soy particular`.
- `Soy particular` enlaza a `/contacto`.
- Agrupados en el mismo menú `Política de privacidad`, `Términos y condiciones` y `Contacto`, en ese orden.
- Eliminados del footer `Soy profesional` y `Soy particular`.
- Eliminados del footer el logo de Navasur y el texto `Tu capricho cotidiano.`.
- Centrado el menú restante, también en móvil.
- El menú mantiene wrapping responsive en pantallas estrechas para evitar overflow horizontal.

## Seguridad y alcance

- No se modifican API, datos, secretos, permisos, cookies, CORS, Stripe ni webhooks.
- No cambia la arquitectura ni el modelo de contenido; no requiere ADR.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npm run build:web`; Angular 22 compiló browser y server bundles sin warnings. |
| Tests frontend | `OK` | `npm run test:web`; 1 archivo y 2 tests pasaron, incluyendo footer. |
| Revisión de diff | `OK` | `git diff --check` sin incidencias. |

## Despliegue y siguientes pasos

- Entorno previsto: `development`.
- `production` no se modifica.
- Commit/deploy: commit `8c3e499`; workflow `Navasur CI/CD` #11; frontend publicado en Netlify development.
- Verificación posterior: web de development respondió HTTP 200.
