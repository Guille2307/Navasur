# Changelog

Este archivo resume cambios relevantes para producto, infraestructura y operación. El detalle técnico y la evidencia de cada cambio vive en [`docs/changes/`](docs/changes/).

## [Unreleased]

- Nicoliva, «Mucho cine. Mucho aceite.»: los títulos de las tarjetas (Casablanca, Titanic, El silencio de los olivos) bajan un poco y ya no quedan pegados al recuadro del vídeo.
- `docs/production-readiness.md` reorganizado como checklist ordenado para el pase a producción, con responsable y forma de verificar cada paso: contenido y negocio, legal y RGPD, dominio, Resend, retirada del parche de verificación de email, Stripe real, R2, variables, migraciones, superusuario, datos de prueba, pruebas finales y plan de vuelta atrás.
- Parche temporal para probar Stripe sin correo: con `EMAIL_VERIFICATION_REQUIRED=false` en la API de development se puede tramitar un pedido sin haber confirmado el email (el aviso y «Reenviar correo» siguen en Mi cuenta). Por defecto se sigue exigiendo; la API no arranca con el parche en production ni con claves live. **Revertir antes de producción** (`docs/production-readiness.md` §5).
- Con sesión iniciada, la cabecera saluda con «Hola, <nombre>» encima de «Mi cuenta» (también en el menú móvil).
- `ng serve` en local usa la API de development en Railway, así registro e ingreso funcionan en localhost sin levantar la API (`npm start` sigue usando la API local).
- Contraseñas con «ojito»: en Registrarme, Ingresar y Crea una contraseña nueva un botón dentro del campo muestra u oculta lo escrito. Al registrarte hay que repetir la contraseña en «Confirmar contraseña»; si no coinciden aparece «Las contraseñas no coinciden» y no se envía el formulario. La API no cambia.
- Pago con Stripe en modo prueba (development): la página «Pago y resumen» muestra líneas y total calculados por la API y un aviso de modo prueba; «Pagar con Stripe» lleva a la página segura de Stripe; al volver, `/confirmacion` muestra el estado real del pedido (confirmado por el webhook firmado de Stripe) y vacía la cesta, y si se cancela, `/pago-cancelado` lo marca como cancelado tras confirmarlo con Stripe. «Mis pedidos» muestra los pedidos reales con su estado (pendiente, en proceso, pagado, fallido, cancelado). La API no arranca con claves live fuera de producción. Pendiente que el responsable ponga las claves de prueba en Railway (ADR-0009).
- Lista de pendientes para activar producción en `docs/production-readiness.md` (correo con Resend, migraciones, superusuario, imágenes y vídeo en R2 de producción, Stripe, contenido por validar).
- Verificación de email y recuperación de contraseña: al registrarte recibes un enlace para confirmar tu correo (sin confirmarlo puedes entrar en Mi cuenta, con aviso y botón «Reenviar correo», pero no tramitar pedidos); «¿Olvidaste tu contraseña?» en Ingresar envía un enlace de 30 minutos para crear una nueva y cierra todas las sesiones. El registro ya no revela si un email tiene cuenta. Correos con Resend; mientras no esté configurado, en desarrollo los enlaces salen en los logs (ADR-0008).
- Cuentas de cliente: "Ingresar" en la cabecera abre una pantalla con pestañas Ingresar y Registrarme; con sesión el botón pasa a "Mi cuenta", con saludo, pedidos, recetas favoritas, datos personales y direcciones de facturación y envío. Tramitar pedido exige cuenta y conserva la cesta. Roles `user` y `superuser` preparados para el futuro panel (ADR-0007).
- Fichas de receta, momento y aceite: título alineado con la foto, ingredientes con viñetas en lugar de casillas, "El aceite recomendado" más compacto y botón de volver en lima sin flecha.
- Un ~30 % menos de espacio entre la cabecera y la primera sección en Nuestros aceites, Nuestro origen, Nicoliva, Recetas y Contacto.
- Sistema de documentación versionada para incorporación, arquitectura, seguridad, despliegues, operaciones y continuidad de agentes.
- Configurado el Angular CLI MCP en modo seguro y añadido el skill oficial `angular-developer` al entorno de desarrollo.
- Preparadas las conexiones MCP oficiales de Railway, Netlify y Stripe, pendientes de autorización de las cuentas.
- Quitado el borde negro del botón flotante de volver arriba.
- Quitados los iconos de los botones, salvo la cesta y el botón de volver arriba.
- Fotos horizontales del Drive del cliente en las tarjetas de "Nuestros aceites", que ahora rellenan toda la tarjeta.
- Las tarjetas de aCero y Edición Limitada del catálogo usan las mismas fotos de producto en fondo blanco que el inicio.
- Más margen entre las tarjetas del catálogo y la nota de venta por cajas completas.
- La nota bajo las tarjetas del catálogo queda solo como "Venta por cajas completas.", sin la frase de precios orientativos.
- La foto de la sección "Ideal para" de las fichas de producto se ve completa, sin recortes, en escritorio y móvil.
- Las tarjetas de "La vida está para mojar pan." del inicio son clicables y llevan a Recetas con su categoría ya filtrada.
- Al pulsar la cesta sin productos aparece un modal "Aún no tienes ningún producto seleccionado" con el botón "Seguir comprando", que lleva a Nuestros aceites.
- La cesta Angular replica la fila del HTML de referencia con imagen, cajas editables, total, subtotal, eliminación y tramitación del pedido.
- Las fotos de las tarjetas de Recetas y momentos ocupan todo el ancho de la tarjeta, con proporción fija 3:2, sin hueco a la derecha.
- Los filtros de Recetas ya no parecen dos activos a la vez: el hover solo marca el borde y no se queda pegado en móvil.
- Generadas y publicadas en R2 development las imágenes editoriales de las cards de `/recetas`, `/momentos` y `/locuras`, manteniendo fallback local para el frontend.
- Cada tarjeta de Recetas y momentos abre su propia ficha (12 en total) y el enlace dice "Ver receta", "Ver momento" o "Ver aceite y otras locuras" según su categoría. Contenido pendiente de validación del cliente.

## [0.1.0] - 2026-12-16

- Creada la base Angular 22 SSR/híbrida en `apps/web`.
- Creada la API NestJS 12 en `apps/api`.
- Separados los entornos `development` y `production` en Railway, con PostgreSQL independiente.
- Preparados los sitios de frontend de desarrollo y producción en Netlify.
- Añadido CI/CD de GitHub Actions para verificar ambas aplicaciones y desplegar según `develop` o `main`.
- Añadido checkout de Stripe con resolución de precios en servidor, idempotencia y webhook firmado.
- Añadidas medidas iniciales de seguridad: Helmet, CORS explícito, validación estricta, rate limit de checkout, consultas parametrizadas y contenedor no root.

### Pendiente de esta versión

- Configurar los secretos de GitHub Actions para activar los despliegues automáticos.
- Configurar claves y webhook de Stripe antes de aceptar pagos reales.
- Completar la validación final de contenido, catálogo, imágenes, legales y formularios.
- Diseñar e implementar el panel de administración, autenticación, publicación, auditoría y almacenamiento de medios.
