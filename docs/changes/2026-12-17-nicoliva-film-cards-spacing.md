# Cambio: margen entre recuadro y título en las tarjetas de cine de Nicoliva

- Fecha: 2026-12-17
- Autor/agente: Claude (a petición de Guillermo)
- Rama: develop
- Estado: Aprobado por Guillermo en localhost; desplegando a development
- PR/issue: N/A
- Tipo: `fix`

## Objetivo

En /nicoliva, sección «Mucho cine. Mucho aceite.», los títulos (Casablanca, Titanic, El silencio de los olivos) quedaban pegados al recuadro del vídeo y parecían montarse sobre él. Resuelto cuando el título queda separado del recuadro, con aire, en escritorio, tablet y móvil.

## Alcance

- Incluido: margen superior del título solo en estas tres tarjetas (1,5rem; 1,25rem en móvil).
- No incluido: otras tarjetas (`.cards` del inicio, recetas, catálogo), alturas del recuadro.

## Archivos y áreas afectadas

- `apps/web/src/app/pages/nicoliva.page.ts`: clase `nicoliva-film-cards` en la rejilla.
- `apps/web/src/styles.scss`: regla `.nicoliva-film-cards article h3`.

Causa: no había solapamiento real (sin márgenes negativos ni posición absoluta); el `h3` tiene `margin-top: 0` global e interlineado 1.05, así que las mayúsculas en cursiva tocaban el recuadro.

## Documentación y decisiones

- Documentos actualizados: CHANGELOG.md
- ADR relacionado: N/A
- Referencia de contenido o diseño: maqueta 07_Universo Nicoliva

## Seguridad

- Sin cambios.

## Datos y configuración

- Migración necesaria: No.
- Variables nuevas o modificadas: ninguna.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web | `NO EJECUTADA` | cambio CSS acotado; se compila al desplegar |
| Build API | `NO EJECUTADA` | no afecta |
| Tests | `NO EJECUTADA` | no afecta |
| Health/flujo funcional | `OK` | revisado por Guillermo en localhost:4200/nicoliva |

## Despliegue

- Entorno previsto: `development`, solo tras el visto bueno de Guillermo.
- Commit/deploy: pendiente.
- Rollback: revertir el commit.

## Riesgos y siguientes pasos

- Riesgos conocidos: ninguno; la clase solo existe en esta sección.
- Pendientes: revisión visual y despliegue a development si se aprueba.
