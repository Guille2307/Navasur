# ADR-0002: Dos aplicaciones en un repositorio sin gestor de monorepo

- Estado: Aceptado
- Fecha: 2026-12-16

## Contexto

Se necesita trabajar con frontend y backend juntos, pero sin incorporar la complejidad de Nx, Turborepo u otro orquestador.

## Decisión

El repositorio mantiene `apps/web` y `apps/api` como proyectos independientes. Los scripts raíz delegan mediante `npm --prefix` y cada aplicación conserva su propio lockfile.

## Consecuencias

- Onboarding sencillo y límites claros.
- La CI debe instalar y compilar cada aplicación por separado.
- Las versiones compartidas y tareas transversales requieren disciplina documental.

