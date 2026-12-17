# Cambio: favicon oficial de Navasur

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: `develop`
- Estado: Validado localmente; pendiente de commit y despliegue
- PR/issue: `N/A`
- Tipo: `feat` / `assets`

## Objetivo

Usar en el proyecto el favicon oficial que ya utiliza la web original del cliente, evitando depender de una URL externa de Wix en tiempo de ejecución.

## Implementado

- Sustituido `apps/web/public/favicon.ico` por el recurso público de la web original:
  `https://static.wixstatic.com/ficons/45fc5f_f09695c849284f1596956a13639ea2d4_fi.ico`.
- Se mantiene la referencia local existente en `apps/web/src/index.html` (`favicon.ico`).
- El build copia el favicon a la salida pública de Angular.

## Seguridad y derechos de uso

- No se añaden secretos ni dependencias runtime externas.
- El uso en producción queda condicionado a que el cliente confirme la titularidad o autorización de uso de la marca y del recurso gráfico.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npm run build:web`; Angular 22 compiló correctamente. |
| Tests frontend | `OK` | `npm run test:web`; 1 archivo y 2 tests pasaron. |
| Favicon local | `OK` | Asset `.ico` descargado, 1150 bytes, incluido en `apps/web/dist/navasur-web/browser/favicon.ico`. |
| Revisión de diff | `OK` | `git diff --check` sin incidencias. |

## Despliegue y siguientes pasos

- Entorno previsto: `development`.
- `production` no se modifica.
- Pendiente: confirmación de autorización de uso y commit/despliegue.
