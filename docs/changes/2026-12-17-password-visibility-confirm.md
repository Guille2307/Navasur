# Cambio: ojito en las contraseñas y «Confirmar contraseña» en el registro

- Fecha: 2026-12-17
- Autor/agente: Claude (pedido por Guillermo)
- Rama: develop
- Estado: Hecho
- PR/issue: N/A
- Tipo: `feat`

## Objetivo

Que al registrarse se pueda ver lo escrito en la contraseña y que haya que repetirla en «Confirmar contraseña», con aviso claro si no coinciden. Por coherencia, el mismo ojito en Ingresar y en «Crea una contraseña nueva».

## Alcance

- Incluido: componente `app-password-field` (campo + botón mostrar/ocultar), campo «Confirmar contraseña» en Registrarme, ojito en Ingresar y en restablecer contraseña (sus dos campos), mensajes en `ui-texts.ts`, estilos y tests.
- No incluido: cambios en la API. La confirmación solo se comprueba en el navegador y no se envía; la API sigue validando la contraseña (mínimo 10 caracteres) por su cuenta.

## Archivos y áreas afectadas

- `apps/web/src/app/account/password-field.component.ts`: nuevo campo con ojito. La etiqueta usa `for`/`id` y el botón queda fuera de ella, así el nombre accesible del campo es solo la etiqueta. Botón `type="button"` con `aria-label` «Mostrar contraseña»/«Ocultar contraseña» y `aria-controls`.
- `apps/web/src/app/account/password-confirm.ts`: `passwordConfirmError()` (vacía → pide repetirla; distinta → «no coinciden»).
- `apps/web/src/app/pages/sign-in.page.ts`, `reset-password.page.ts`: usan el componente; el registro valida la confirmación antes de llamar a la API.
- `apps/web/src/app/ui-texts.ts`: `passwordConfirm`, `passwordConfirmRequired`, `passwordsDiffer` (movido de `recovery` a `auth`), `showPassword`, `hidePassword`.
- `apps/web/src/styles.scss`: `.password-field`, `.password-toggle`; se oculta el ojito nativo de Edge para no duplicarlo.

## Documentación y decisiones

- Excepción expresa a la regla de no poner iconos en botones (además de cesta y volver arriba), pedida por Guillermo.

## Seguridad

- No cambia cookies, CORS, API ni secretos. La confirmación no viaja a la API. El campo mostrado en claro sigue con `autocomplete` correcto (`current-password`/`new-password`), `autocapitalize="off"` y `spellcheck="false"`.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npx ng build` |
| Build API | `NO EJECUTADA` | sin cambios en la API |
| Tests | `OK` | `npx ng test --watch=false`: 8 ficheros, 25 tests (nuevos: password-confirm, password-field) |
| Health/flujo funcional | ver despliegue | navasur-development.netlify.app/ingresar |

## Despliegue

- Entorno previsto: `development`
- Rollback: revertir el commit; no hay datos ni configuración que deshacer.
