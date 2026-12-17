# Cambio: imágenes editoriales para las cards de recetas

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: develop
- Estado: Desplegado en development
- PR/issue: N/A
- Tipo: `feat`

## Objetivo

Completar las cards visuales de `/recetas` y sus filtros `Momentos` y `Aceite y otras locuras`, sustituyendo los placeholders por imágenes horizontales coherentes con la dirección editorial de Navasur.

## Alcance

- Incluido: 11 imágenes gastronómicas editoriales, referencia Angular, copias locales y publicación en R2 público de development bajo `recipes/`.
- No incluido: publicación en production, cambios de catálogo/precios, CMS, favoritos persistentes ni generación de vídeo.

## Archivos y áreas afectadas

- `apps/web/src/app/pages/recipes.page.ts`: asigna una imagen a cada card que no tenía recurso.
- `apps/web/public/assets/recipes/`: fallback local de las imágenes generadas.
- `docs/design-consolidation.md`, `docs/storage-r2.md`, `CHANGELOG.md`: documentación de contenido y almacenamiento.
- `docs/changes/2026-12-17-recipes-card-images.md`: este registro.

No se añade un test unitario específico para las imágenes: son referencias estáticas de contenido sin lógica nueva; el mapeo se valida con el build, la suite web existente, la comprobación de los 11 objetos en R2 y la revisión funcional de la ruta desplegada.

## Documentación y decisiones

- Las imágenes son horizontales, sin texto ni logotipos, con fotografía gastronómica editorial, luz natural cálida y fondos marfil.
- La fuente pública de development es `https://pub-df274f39365c41c08d199f8a9dbd2880.r2.dev/recipes/`.
- Se conserva la estrategia existente de `mediaUrl()`: R2 cuando está configurado en development y asset local cuando no lo está.
- ADR relacionado: N/A; no cambia la arquitectura ni el modelo de contenido.

## Seguridad

- No se manejan datos personales, pagos ni entradas externas nuevas.
- No se añadieron credenciales, tokens ni URLs firmadas al código.
- La publicación se hizo únicamente en el bucket público de `development`; production permanece intacta.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: Ninguna.
- Compatibilidad y rollback de datos: retirar las referencias de `recipes.page.ts` o vaciar `NAVASUR_PUBLIC_MEDIA_BASE_URL_DEVELOPMENT` devuelve el frontend al fallback local; no es necesario borrar objetos para revertir el código.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `OK` | `npm run build:web` — Angular 22 compila correctamente.
| Build API | `NO EJECUTADA` | No hay cambios en la API; la validación completa de API queda para CI.
| Tests | `OK` | `npm run test:web` — 2 archivos y 7 tests superados.
| R2 development | `OK` | Cloudflare R2 muestra las 11 imágenes dentro de `recipes/`.
| Health/flujo funcional | `PENDIENTE` | Se comprueba `/recetas` en Netlify development tras el push.

## Despliegue

- Entorno previsto: `development`
- Commit/deploy: Pendiente de commit y push de `develop`.
- Verificaciones posteriores: abrir `https://navasur-development.netlify.app/recetas` y comprobar que no aparecen placeholders ni errores de carga.
- Rollback: redeploy del commit anterior o vaciar la variable pública de media de development; production no se toca.

## Riesgos y siguientes pasos

- Las imágenes PNG pesan aproximadamente 2–3 MB cada una; conviene optimizarlas a WebP/AVIF cuando exista una herramienta aprobada en CI, sin instalar herramientas globales en el equipo.
- Validar con diseño y cliente el uso editorial de las imágenes antes de promover contenido a production.
