# Cambio: «Hola, Nombre» en la cabecera con sesión iniciada

- Fecha: 2026-12-17
- Autor/agente: Claude (pedido por Guillermo)
- Rama: develop
- Estado: En revisión en localhost
- PR/issue: N/A
- Tipo: `feat`

## Objetivo

Con sesión iniciada, la cabecera muestra «Hola, <nombre>» justo encima de «Mi cuenta», también en el menú móvil. Sin sesión sigue «Ingresar», sin saludo.

## Alcance

- Incluido: saludo en escritorio (dentro del mismo enlace a /cuenta, en dos líneas, sin cambiar la altura de la cabecera) y en el menú móvil (encima de «Mi cuenta»). Solo el primer nombre; si es largo se corta con «…».
- No incluido: cambios en la API.

## Archivos y áreas afectadas

- `apps/web/src/app/app.ts`: `headerGreeting` (primer nombre del usuario de `AuthStore`).
- `apps/web/src/app/app.html`, `app.scss`: saludo en cabecera y menú móvil.
- `apps/web/src/app/ui-texts.ts`: `header.greeting` = «Hola, {name}».
- `apps/web/src/app/app.spec.ts`: test con y sin sesión.

## Seguridad

- Solo muestra el nombre del propio usuario, ya cargado por `/api/auth/me`. Angular escapa el texto.

## Datos y configuración

- Migración necesaria: No. Variables: ninguna.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npx ng build` |
| Tests | `OK` | `npx ng test --watch=false`: 26 tests |
| Visual | `OK` | Chrome headless 1440 px y 820 px con API simulada; pendiente revisión de Guillermo en localhost |

## Despliegue

- Entorno previsto: `development`, tras el visto bueno de Guillermo en localhost.
- Rollback: revertir el commit.
