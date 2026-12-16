# Seguridad

La seguridad es un requisito de diseño y de operación, no una revisión final. Esta página describe los controles activos y los que deben completarse antes de producción.

## Controles implementados

- Helmet y headers de seguridad en API y Netlify.
- CORS explícito por entorno; no se usa `*` para operaciones sensibles.
- Validación global estricta: whitelist, rechazo de propiedades no permitidas y transformación controlada.
- Rate limit específico para checkout.
- Idempotencia para evitar pedidos/sesiones duplicados.
- Precios resueltos en servidor desde PostgreSQL.
- Consultas parametrizadas.
- Webhooks Stripe verificados con firma.
- Secretos solo en servicios gestionados; no en Angular, Git o documentación.
- Imagen Docker ejecutada con usuario no root.
- Health check separado de los endpoints de negocio.
- Separación de base de datos y configuración entre `development` y `production`.
- Storage R2 separado por entorno: buckets privados para originales/borradores y buckets públicos aislados para media aprobado.
- URLs firmadas de corta duración para operaciones privadas; Angular no recibe credenciales R2 ni claves administrativas.
- Subidas de media limitadas a JPEG, PNG, WebP y AVIF, con un máximo de 10 MB y claves bajo `media/`.
- CORS de los buckets restringido a los orígenes de cada entorno; no se usa `*`.

## Amenazas prioritarias

| Riesgo | Mitigación esperada |
| --- | --- |
| Manipulación del precio desde el navegador | La API ignora precios del cliente y consulta el catálogo server-side |
| Repetición de checkout | Idempotency key y estado de pedido controlado |
| Webhook falso | Verificación de firma y secreto por entorno |
| CORS abierto | Lista explícita de orígenes permitidos |
| Inyección SQL | Consultas parametrizadas y validación |
| XSS editorial | El futuro CMS debe almacenar contenido estructurado y sanitizar en servidor |
| Exposición de secretos | Secret managers de Railway/Netlify/GitHub; revisión antes de commit |
| Acceso administrativo indebido | Roles, MFA, cookies HttpOnly y auditoría antes de activar el panel |
| Mezcla de datos entre entornos | PostgreSQL y variables independientes |
| Subida de contenido no autorizado | Guard de administración, URLs firmadas y validación de tipo/tamaño |
| Lectura pública accidental de media | Los originales permanecen en buckets privados; el bucket público solo recibe versiones aprobadas |

## Revisión para cada cambio

Antes de aprobar código que procese entrada externa, comprobar:

- autenticación y autorización;
- validación de body, query y path;
- límites de tamaño y frecuencia;
- mensajes de error sin secretos ni datos sensibles;
- logs sin tokens, emails completos, tarjetas ni payloads de pago;
- consultas, transacciones e idempotencia;
- CORS, cookies, CSRF y headers;
- migración y rollback de datos;
- pruebas negativas y abuso previsible.

## Producción bloqueada hasta completar

- `REQUIRE_STRIPE_CONFIG=true` y claves live configuradas en Railway.
- Webhook de Stripe live configurado y probado con firma.
- Secretos de GitHub Actions configurados con permisos mínimos.
- Aprobación del entorno `production` de GitHub.
- Política de autenticación y roles del panel definida.
- Revisión legal de privacidad, cookies, términos y condiciones.
- Revisión de backups, restauración y retención de datos.
- Sustituir `STORAGE_ADMIN_API_KEY` por autenticación de agencia con roles, MFA, cookies HttpOnly y auditoría antes de activar el panel.

Si se detecta un secreto en Git, no basta con borrarlo en un commit posterior: hay que revocarlo o rotarlo en el proveedor y registrar el incidente.
