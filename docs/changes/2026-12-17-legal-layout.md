# Cambio: alineación del encabezado legal

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: `develop`
- Estado: Desplegado en development
- PR/issue: `N/A`
- Tipo: `fix` / `ui`

## Objetivo

Alinear el primer párrafo de las páginas `/privacidad` y `/terminos` con el mismo margen horizontal que utiliza el cuerpo de cada página.

## Implementado

- Eliminado el padding lateral adicional del encabezado `.legal-intro`.
- El encabezado y `.legal-content` usan ahora el mismo ancho máximo de 900 px y el mismo contenedor `.shell` centrado.
- No se modifican textos, rutas ni comportamiento de la API.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npm run build:web`; Angular 22 compiló correctamente. |
| Tests frontend | `OK` | `npm run test:web`; 1 archivo y 2 tests pasaron. |
| Revisión de diff | `OK` | `git diff --check` sin incidencias. |

## Despliegue

- Entorno previsto: `development`.
- `production` no se modifica.
- Rutas `/privacidad` y `/terminos` respondieron HTTP 200 en el servidor local.
- Commit/deploy: commit `8c3e499`; workflow `Navasur CI/CD` #11; frontend publicado en Netlify development.
- Verificación posterior: `/privacidad` y `/terminos` respondieron HTTP 200 en development.
