# Cambio: páginas legales y enlaces en el footer

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: `develop`
- Estado: Desplegado en development; pendiente de revisión jurídica
- PR/issue: `N/A`
- Tipo: `feat` / `docs`

## Objetivo

Hacer accesibles desde el footer la política de privacidad y los términos y condiciones facilitados por el equipo, sin saturar el footer con el texto legal completo.

## Alcance

- Incluido:
  - Ruta Angular `/privacidad` con privacidad, consentimiento, marketing, cookies, estadísticas, terceros y comprobación de datos.
  - Ruta Angular `/terminos` con venta, pedidos, atención al cliente, envíos, facturación y garantía.
  - Enlaces con navegación accesible desde el footer.
  - Estilos responsive para lectura legal en móvil y escritorio.
- No incluido:
  - Asesoramiento o validación jurídica.
  - Banner o gestor de consentimiento de cookies.
  - Envío real de formularios, baja de marketing o gestión de derechos desde la API.
  - Edición de legales desde el futuro panel de administración.

## Archivos y áreas afectadas

- `apps/web/src/app/pages/privacy.page.ts`: página de política de privacidad.
- `apps/web/src/app/pages/terms.page.ts`: página de términos y condiciones.
- `apps/web/src/app/app.routes.ts`: rutas y títulos documentales.
- `apps/web/src/app/app.html`: enlaces del footer.
- `apps/web/src/app/app.spec.ts`: prueba de creación del shell y enlaces legales del footer.
- `apps/web/src/styles.scss`: estilos de lectura de páginas legales.
- `docs/README.md`: estado general de pendientes legales.
- `docs/content-management.md`: estado actual y reglas para futuros cambios legales.
- `docs/design-consolidation.md`: actualización de pendientes editoriales y legales.
- `docs/project-context.md`: estado del alcance legal.

## Documentación y decisiones

- Documentos actualizados: `content-management.md`, `design-consolidation.md`, `project-context.md`.
- ADR relacionado: ninguno; no cambia la arquitectura, el modelo de datos ni el flujo de publicación.
- Referencia de contenido o diseño: texto legal facilitado por el equipo en la conversación; estilo del shell Angular y manual de estilos de Navasur.

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: no se añaden entradas ni endpoints; el contenido es estático y no contiene secretos.
- Validaciones y controles: navegación mediante Angular Router, estructura semántica y enlaces de footer con nombre accesible.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: No. La mención de cookies forma parte del texto informativo; todavía no implementa consentimiento técnico.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: Ninguna.
- Compatibilidad y rollback de datos: rollback de código eliminando las dos rutas, páginas y enlaces; no hay datos persistidos.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npm run build:web`; Angular 22 compiló browser y server bundles. |
| Build API | `NO APLICA` | No se modifica la API. |
| Tests | `OK` | `npm run test:web`; 1 archivo y 2 tests pasaron. |
| Health/flujo funcional | `OK` | `http://localhost:4200/privacidad` y `/terminos` respondieron HTTP 200. |

## Despliegue

- Entorno previsto: `development`.
- Commit/deploy: commit `8c3e499`; workflow `Navasur CI/CD` #11; frontend publicado en Netlify development. No se toca `production`.
- Verificaciones posteriores: `/privacidad` y `/terminos` respondieron HTTP 200 en development.
- Rollback: revertir el cambio de código en `develop` y redeployar el frontend de development.

## Riesgos y siguientes pasos

- Riesgos conocidos: el texto procede de una versión facilitada por el equipo y contiene afirmaciones que deben revisar asesoría jurídica y negocio; el correo y la denominación social deben confirmarse.
- Pendientes: confirmar datos mercantiles, email, política de cookies/analítica, plazos de devolución, envíos y garantías; implementar consentimiento y enlazar los checkboxes de checkout/contacto a las páginas finales.
- Fecha o condición de cierre: no promover a `production` hasta la aprobación legal y comercial.
