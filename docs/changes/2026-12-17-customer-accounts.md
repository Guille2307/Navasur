# Cambio: ingreso, registro, roles y Mi cuenta

- Fecha: 2026-12-17
- Autor/agente: Claude (petición de Guillermo)
- Rama: `develop`
- Estado: Publicado en development
- PR/issue: N/A
- Tipo: `feat` / `security`

## Objetivo

Que los clientes puedan registrarse e ingresar con email y contraseña, tener un área "Mi cuenta" y que tramitar un pedido exija cuenta, dejando los roles `user` y `superuser` preparados para el futuro panel. Stripe real queda para la siguiente fase.

## Alcance

- Incluido:
  - API: tablas de usuarios, sesiones, direcciones y recetas favoritas con migraciones versionadas; endpoints `/api/auth/*`, `/api/account/*` y `/api/admin/status` (solo `superuser`); checkout con sesión obligatoria y direcciones guardadas en el pedido.
  - Web: botón "Ingresar"/"Mi cuenta" en la cabecera, menú móvil y barra inferior; pantalla `/ingresar` con pestañas "Ingresar" y "Registrarme"; `/cuenta` con saludo "Hola, nombre", Mis pedidos, Mis datos (email fijo), Direcciones (facturación y envío por separado), Mis favoritos y Cerrar sesión; "Guardar favorito" de las fichas de receta persistido en la cuenta.
  - Cesta guardada en el navegador; "Tramitar pedido" sin sesión lleva a `/ingresar?volver=/envio` y vuelve con la cesta intacta. `/envio` rellena y guarda las direcciones de la cuenta.
  - Proxy `/api` de Netlify hacia Railway para que la cookie sea de primera parte.
- No incluido: pago real con Stripe, verificación de email, recuperación de contraseña, MFA, panel de administración, varias direcciones por tipo en la interfaz (el modelo ya lo admite).

## Archivos y áreas afectadas

- `apps/api/src/auth/*`, `apps/api/src/account/*`, `apps/api/src/admin/*`: acceso, cuenta y guard de administración.
- `apps/api/src/database/*`, `apps/api/src/database.service.ts`: migraciones versionadas y transacciones.
- `apps/api/src/app.setup.ts`, `apps/api/src/main.ts`: configuración HTTP compartida con los tests, rate limit de acceso.
- `apps/api/src/checkout.*`: checkout con sesión.
- `apps/web/src/app/account/*`, `pages/sign-in.page.ts`, `pages/account.page.ts`, `pages/checkout.page.ts`, `pages/recipe-detail.page.ts`, `pages/basket.page.ts`, `app.*`, `cart.store.ts`, `api-client.ts`, `ui-texts.ts`, `styles.scss`.
- `apps/web/scripts/prepare-netlify-output.mjs`, `.github/workflows/ci-cd.yml`: proxy `/api` y tests de API en CI con PostgreSQL desechable.

## Documentación y decisiones

- Documentos actualizados: `docs/architecture.md`, `docs/security.md`, `docs/environments.md`, `apps/api/.env.example`, `CHANGELOG.md`.
- ADR relacionado: `docs/decisions/ADR-0007-customer-accounts-and-sessions.md`.
- Referencia de diseño: maqueta `15_Área de cliente` (menú lateral de cuenta) adaptada sin iconos en botones.

## Seguridad

- Entradas externas: registro, ingreso, perfil, direcciones y favoritos validados con `class-validator` (whitelist y rechazo de campos extra, así que no se puede enviar `role` ni cambiar el email).
- Controles: scrypt, sesión opaca hasheada, cookie `__Host-` HttpOnly/Secure/SameSite=Lax, cabecera `X-Navasur-Client`, bloqueo por email y rate limit por IP, mismo error en ingreso exista o no el email, guards de sesión y rol en la API, `Cache-Control: no-store` en respuestas de cuenta.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: añade cookie de sesión y rate limits de acceso; CORS sin cambios; sin secretos nuevos en el repositorio.

## Datos y configuración

- Migración necesaria: Sí. `2026-12-17-001-users-and-sessions` y `2026-12-17-002-account-addresses-favorites-orders`, aditivas, aplicadas al arrancar la API. Solo se han ejecutado contra la base de datos de development (y una PostgreSQL local/CI desechable).
- Variables nuevas: `SUPERUSER_EMAIL`, `SUPERUSER_PASSWORD`, `SUPERUSER_NAME` (opcionales, Railway); `NAVASUR_API_PROXY_TARGET` (build web en CI).
- Rollback: revertir el commit deja las tablas nuevas sin uso; no se borran datos existentes. Las columnas añadidas a `orders` son anulables.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npx ng build` |
| Build API | `OK` | `npm run build` |
| Tests | `OK` | API: 11 unitarios + 15 e2e contra PostgreSQL local; web: 15 (`ng test`) |
| Flujo local | `OK` | Chrome headless con API + `ng serve`: cesta anónima → Tramitar → registro → `/envio` con cesta intacta → `/pago`; favorito guardado; Mi cuenta en escritorio y móvil; cerrar sesión vuelve a "Ingresar" |
| Health/flujo en development | Ver sección Despliegue | |

## Despliegue

- Entorno previsto: `development`.
- Verificaciones posteriores: `/api/auth/me` vía Netlify, cookie `__Host-navasur_session` en el registro, flujo completo en navasur-development.netlify.app.
- Rollback: `git revert` de los commits en `develop`.

## Riesgos y siguientes pasos

- Riesgos conocidos: el registro revela si un email ya existe; el bloqueo por email es en memoria.
- Pendientes: Stripe de prueba (siguiente fase), verificación de email y recuperación de contraseña, MFA para superusuario, panel de administración, textos servidos desde la API.
