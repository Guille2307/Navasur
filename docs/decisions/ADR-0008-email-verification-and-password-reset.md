# ADR-0008: Verificación de email, recuperación de contraseña y envío de correo

- Fecha: 2026-12-17
- Estado: Aceptada
- Relacionado: ADR-0004, ADR-0007

## Contexto

Las cuentas de cliente (ADR-0007) no tenían verificación de email ni recuperación de contraseña, y el registro revelaba si un email ya existía (409). No había proveedor de correo en el repositorio ni en Railway.

## Decisión

1. **Proveedor: Resend**, elegido por el responsable el 2026-12-17. Se usa su API HTTP (`POST https://api.resend.com/emails`) sin SDK, detrás de la interfaz `Mailer` (`apps/api/src/mail/`). Variables en Railway: `MAIL_PROVIDER=resend` (implícito si hay clave), `RESEND_API_KEY` y `MAIL_FROM` (`Navasur <no-responder@dominio-verificado>`). Sin clave se usa `LogMailer`: fuera de producción escribe el correo completo (con el enlace) en los logs; con `NODE_ENV=production` solo avisa de que no se ha enviado, sin enlace.
2. **Tokens de un solo uso** en `user_tokens`: 32 bytes aleatorios, solo se guarda su SHA-256, propósito `verify_email` (24 h) o `reset_password` (30 min). Emitir uno nuevo borra los anteriores del mismo tipo; se consumen con un único `UPDATE … WHERE used_at IS NULL AND expires_at > NOW()`.
3. **Enlaces con el token en el fragmento** (`/verificar-email#token=…`, `/restablecer-contrasena#token=…`): no llega al servidor de Netlify, a logs ni a `Referer`. La página lo envía por `POST`, así los escáneres de correo que abren enlaces no lo consumen, y lo borra de la barra de direcciones.
4. **Registro neutro**: siempre `202 { status: 'check-email' }` y sin sesión. Email nuevo: cuenta sin verificar y enlace de confirmación. Email existente: correo «Ya tienes una cuenta» a su dueño (máx. 3/h). El envío no se espera para que el tiempo no delate la rama.
5. **Cuenta sin verificar**: puede ingresar y usar Mi cuenta (aviso con botón «Reenviar correo», máx. 3/h), pero la API rechaza el checkout con 403 y la web muestra el aviso en lugar del formulario. El superusuario inicial nace verificado. Las cuentas que ya existían quedan sin verificar.
6. **Recuperar contraseña**: respuesta idéntica exista o no el email, máximo 3 correos por hora y email, y rate limit de 30 peticiones/15 min por IP en `/api/auth/email/*` y `/api/auth/password/*`. Al fijar la nueva: se borran todas las sesiones y enlaces de recuperación, se desbloquea el login de ese email y se marca el email como verificado (el enlace prueba que es suyo). No se abre sesión automáticamente.

## Consecuencias

- Hasta que Resend esté configurado en un entorno, nadie recibe correos: en development los enlaces se leen en los logs de `api-development`.
- Producción no debe abrir el registro hasta tener `RESEND_API_KEY` y `MAIL_FROM` con dominio verificado.
- Los límites por email viven en memoria, como el bloqueo de login (una réplica).

## Alternativas descartadas

- **SendGrid**: más configuración y plan gratuito limitado.
- **SMTP del correo actual**: peor entregabilidad y credenciales de buzón en Railway.
- **Token en query string o `GET` que verifica**: se filtra en logs/Referer y lo consumen los antivirus de correo.
