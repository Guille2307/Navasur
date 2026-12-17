# Cambio: `ng serve` usa la API de development en Railway

- Fecha: 2026-12-17
- Autor/agente: Claude (pedido por Guillermo)
- Rama: develop
- Estado: En revisión en localhost
- PR/issue: N/A
- Tipo: `infra`

## Objetivo

En localhost, el registro y el ingreso fallaban con «No hemos podido conectar con el servidor» porque `ng serve` no tenía a dónde mandar `/api`.

## Alcance

- `apps/web/proxy.railway-dev.conf.json`: proxy de `/api` a `https://api-development-development-a746c4e2.up.railway.app` (`changeOrigin`, `secure`).
- `apps/web/angular.json`: `serve.options.proxyConfig` apunta a ese archivo, así `ng serve` sin opciones funciona sin levantar la API.
- `npm start` sigue usando `proxy.conf.json` (API local en `localhost:3001`).
- `docs/development.md`: explicado.

## Seguridad

- Sin claves en el repo. La web sigue llamando a `/api` en su mismo origen, así que la cookie `__Host-navasur_session` es de primera parte; los navegadores aceptan cookies `Secure` en `http://localhost`. CORS de development ya admite `http://localhost:4200`.
- Las cuentas creadas en localhost se guardan en la base de datos de development.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Proxy arranca y reenvía | `OK` | `ng serve` reenvía `/api/health` al host de Railway |
| Ingreso y sesión en localhost | `OK` | Guillermo ingresó en localhost:4200 (2026-12-17) |

## Despliegue

- No afecta a Netlify ni a Railway (solo servidor de desarrollo local).
