# Estado actual de Navasur

- Última actualización: 2026-12-17
- Último commit conocido: `c9228b4` (`develop`, alineada con `origin/develop` al crear este estado)
- Entorno de trabajo: `development`
- Estado de coordinación: `HANDOFF_READY`
- Producción: no tocar; cualquier promoción requiere decisión explícita.

## Resumen

Navasur es una plataforma con frontend Angular y API NestJS en el mismo repositorio, sin gestor de monorepo. El frontend se sirve con Netlify; la API y PostgreSQL se operan en Railway. El almacenamiento de media se ha preparado por entornos con Cloudflare R2, manteniendo las credenciales únicamente en los proveedores.

## Estado por área

| Área | Estado | Evidencia o siguiente referencia |
| --- | --- | --- |
| Frontend Angular | Implementado | `apps/web`; Angular 22; rutas y estilos existentes. |
| API NestJS | Implementado/preparado | `apps/api`; revisar sus instrucciones cercanas antes de tocarla. |
| Netlify development | Preparado/operativo | `docs/environments.md` y `docs/deployment.md`. |
| Railway development | Preparado/operativo | `docs/environments.md` y `docs/deployment.md`. |
| PostgreSQL | Preparado por entorno | No compartir bases de datos entre entornos. |
| Cloudflare R2 | Implementado en API y media de desarrollo | `docs/storage-r2.md`; no añadir claves al repositorio. |
| Stripe | Preparado | No activar pagos reales sin configuración y validación específica. |
| Panel de administración | Pendiente | `docs/content-management.md`; no tratarlo como funcionalidad implementada. |
| Catálogo y contenido final | Pendiente de consolidación | `docs/project-context.md` y `docs/design-consolidation.md`. |

## Trabajo local pendiente de integrar

El worktree contiene cambios no confirmados pertenecientes al trabajo de la sesión anterior. No ejecutar `git reset`, `git checkout --` ni borrar archivos para “limpiarlo”. Antes de continuar, revisar el diff completo y agrupar el commit con autorización:

- legales: rutas, páginas y layout de privacidad y términos;
- footer: enlaces legales/contacto y ajustes de contenido;
- favicon del cliente;
- botón global de volver arriba, disponible desde el componente raíz;
- registros y ajustes de documentación asociados.

La lista exacta se debe confirmar con `git status --short` antes de editar.

## Últimas validaciones conocidas

- `npm run build:web`: OK.
- `npm run test:web`: OK; 3 tests pasaron en la última ejecución.
- `git diff --check`: OK.
- `http://localhost:4200/`, `/privacidad` y `/terminos`: HTTP 200 en la última comprobación.
- Build y tests de API: no ejecutados en esta sesión; las dependencias locales de API pueden no estar instaladas. Usar Docker o CI según `docs/development.md`.

## Siguiente paso seguro

1. Revisar el diff del worktree sin descartar cambios.
2. Ejecutar nuevamente las validaciones del frontend si se modifica algo.
3. Crear un commit descriptivo en `develop` cuando el usuario lo autorice.
4. Publicar en `origin/develop` y comprobar el despliegue de development.
5. No promover a `main` ni tocar producción en esta fase.
