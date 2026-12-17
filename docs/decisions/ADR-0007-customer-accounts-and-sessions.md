# ADR-0007: cuentas de cliente con sesión en cookie y proxy /api en Netlify

- Estado: Aceptado
- Fecha: 2026-12-17
- Decisores: Equipo Navasur (petición de Guillermo)

## Contexto

La web necesita registro e ingreso con email y contraseña, un área "Mi cuenta" (pedidos, recetas favoritas, datos y direcciones) y exigir cuenta para tramitar un pedido. También hay que dejar preparados dos roles, `user` y `superuser`, para el futuro panel de administración (ADR-0005).

Hasta ahora Angular (Netlify) llamaba directamente a la API en el dominio de Railway. Una cookie de sesión en ese dominio sería de terceros para el navegador: Safari y los navegadores con bloqueo de cookies de terceros no la enviarían.

## Decisión

1. **Mismo origen.** Netlify reenvía `/api/*` a la API de Railway de su entorno (regla `200!` generada en el build a partir de `NAVASUR_API_PROXY_TARGET`). Angular usa siempre `/api`. En local lo hace el proxy de `ng serve`.
2. **Sesión opaca en servidor**, no JWT. La cookie contiene un token aleatorio de 256 bits; PostgreSQL guarda solo su SHA-256 en `user_sessions` con caducidad de 7 días. Cerrar sesión borra la fila, así que la sesión se invalida de verdad.
3. **Cookie** `__Host-navasur_session` (`navasur_session` en HTTP local): `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, sin `Domain`.
4. **CSRF**: además de `SameSite=Lax`, toda escritura en `/api/auth`, `/api/account` y `/api/checkout` exige la cabecera `X-Navasur-Client: web`, que un formulario de otro sitio no puede enviar. CORS sigue sin credenciales.
5. **Contraseñas** con `scrypt` nativo de Node (N=2^15, r=8, p=1, sal de 16 bytes), parámetros guardados con el hash. Se descartó `argon2` para no añadir binarios nativos a la imagen Docker.
6. **Roles** en la columna `users.role` (`user` | `superuser`). Se comprueban siempre en la API con `SessionGuard` + `RolesGuard` y `@Roles('superuser')`. El rol nunca se acepta desde el cliente.
7. **Primer superusuario** desde `SUPERUSER_EMAIL` y `SUPERUSER_PASSWORD` en Railway. Solo se crea si el email no existe; nunca se promociona una cuenta ya registrada.
8. **Migraciones versionadas** en `apps/api/src/database/migrations.ts`, aplicadas al arrancar en una transacción con advisory lock y registradas en `schema_migrations`.

## Consecuencias

- La cookie funciona en todos los navegadores y no hace falta `credentials` en CORS.
- Todo el tráfico de la web a la API pasa por Netlify; la IP real del visitante llega en `x-nf-client-connection-ip` y se usa para el rate limit.
- El bloqueo de intentos por email vive en memoria: con más de una réplica de API habría que moverlo a PostgreSQL o Redis.
- El registro devuelve 409 si el email ya existe. Evitar del todo la enumeración en el registro exige verificación por correo (pendiente; requiere proveedor de email).
- Cambiar a otro proveedor de frontend obliga a replicar el proxy `/api`.

## Alternativas descartadas

- **JWT en cookie**: no se puede revocar al cerrar sesión sin una lista de bloqueo, que acaba siendo una tabla de sesiones.
- **Token en `localStorage`**: expuesto a XSS.
- **Cookie de terceros en el dominio de Railway con `SameSite=None`**: bloqueada por Safari y cada vez más navegadores.
