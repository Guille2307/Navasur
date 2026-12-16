# Registro de cambios de desarrollo

Cada cambio material debe tener una página en esta carpeta. El registro no sustituye al commit ni a la PR: conecta intención, código, documentación, validación, despliegue y rollback.

## Nombre y ciclo

Usa `YYYY-MM-DD-descripcion-corta.md`, por ejemplo `2026-12-16-initial-platform.md`. Si hay varios cambios el mismo día, añade un sufijo descriptivo.

1. Copia [`_template.md`](_template.md).
2. Completa el registro durante el trabajo, no al final de memoria.
3. Enlaza PR, ADR, issue y documentos afectados.
4. Marca las validaciones como `OK`, `NO EJECUTADA` o `FALLIDA`, con motivo.
5. Actualiza `CHANGELOG.md` si el cambio es relevante para producto, infraestructura o release.

## Estados recomendados

- `En curso`: cambio abierto.
- `Validado`: código y documentación revisados.
- `Desplegado en development`: verificado en desarrollo.
- `Promovido a production`: desplegado y comprobado en producción.
- `Bloqueado`: existe una dependencia externa; documenta el siguiente paso.

