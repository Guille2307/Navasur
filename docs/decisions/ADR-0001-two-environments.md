# ADR-0001: Mantener dos entornos operativos

- Estado: Aceptado
- Fecha: 2026-12-16

## Contexto

El proyecto necesita desarrollo aislado y producción controlada, pero no requiere un entorno staging independiente.

## Decisión

Se mantienen únicamente `development` y `production`. `develop` despliega a development y `main` despliega a production. Los deploy previews no se consideran entorno operativo.

## Consecuencias

- Menos coste y menor complejidad operativa.
- Development debe ser suficientemente seguro para pruebas de integración.
- Cambios destructivos necesitan especial cuidado porque no existe staging intermedio.
- La promoción a `main` requiere revisión y protección del entorno.

## Alternativas descartadas

Crear un entorno staging completo. Podrá reconsiderarse con un ADR si el volumen de cambios o riesgo lo justifica.

