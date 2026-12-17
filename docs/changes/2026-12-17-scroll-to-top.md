# Cambio: botón global para volver arriba

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: `develop`
- Estado: Desplegado en development
- PR/issue: `N/A`
- Tipo: `feat` / `ui`

## Objetivo

Facilitar la navegación en las páginas con mucho contenido mediante un control global que permita volver al inicio después de avanzar en el scroll.

## Alcance

- Incluido:
  - Botón flotante reutilizable desde el componente raíz de Angular.
  - Aparición después de superar 520 px de desplazamiento vertical.
  - Scroll suave al inicio mediante la API del navegador.
  - Etiqueta accesible y foco visible heredado de los estilos globales.
- No incluido:
  - Cambios en API, base de datos, contenido, rutas o panel de administración.
  - Persistencia del estado del scroll entre páginas.

## Archivos y áreas afectadas

- `apps/web/src/app/app.ts`: estado de visibilidad, escucha del scroll y acción de retorno.
- `apps/web/src/app/app.html`: marcado del botón global con icono de flecha.
- `apps/web/src/styles.scss`: posición fija, estilo visual y ajuste responsive.
- `apps/web/src/app/app.spec.ts`: pruebas de aparición, accesibilidad y acción de scroll.

## Documentación y decisiones

- Documentos actualizados: este registro.
- ADR relacionado: `N/A`; se reutiliza el componente raíz existente y no cambia la arquitectura.
- Referencia de contenido o diseño: el botón usa la paleta existente `--lime` / `--ink`.

## Seguridad

- Entradas externas, permisos y datos sensibles afectados: ninguno.
- Validaciones y controles: el botón solo modifica la posición de scroll del documento; no envía datos ni ejecuta navegación externa.
- ¿Cambia secretos, CORS, cookies, rate limits o webhooks?: No.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.
- Compatibilidad y rollback de datos: revertir los cambios del componente raíz, estilos y test; no hay datos persistentes.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npm run build:web`; Angular 22 compiló correctamente sin warnings de presupuesto. |
| Build API | `NO EJECUTADA` | Cambio limitado al frontend. |
| Tests | `OK` | `npm run test:web`; prueba de aplicación y comportamiento del botón. |
| Health/flujo funcional | `OK` | Web de development y rutas `/`, `/privacidad` y `/terminos` respondieron HTTP 200; el comportamiento del botón está cubierto por tests. |
| Revisión diff | `OK` | `git diff --check` sin incidencias. |

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: commit `8c3e499`; workflow `Navasur CI/CD` #11; frontend publicado en Netlify development.
- Verificaciones posteriores: comprobar botón en escritorio y móvil después de superar el umbral.
- Rollback: revertir el commit de este cambio o retirar el marcado, lógica y estilos documentados arriba.

## Riesgos y siguientes pasos

- Riesgos conocidos: la preferencia del navegador para reducir movimiento no se fuerza; el comportamiento nativo de scroll suave puede variar según navegador.
- Pendientes: verificación visual en el navegador local y despliegue en `development` cuando se solicite.
- Fecha o condición de cierre: tras revisión visual y despliegue intencionado.
