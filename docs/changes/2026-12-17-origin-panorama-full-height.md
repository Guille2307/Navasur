# Mostrar completa la panorámica de Nuestro origen

## Objetivo

Evitar que la fotografía panorámica de olivares de la sección “El origen de todo” se recorte por arriba y por abajo.

## Causa

La regla global de `.origin-photo` utilizaba `object-fit: cover`, que llenaba el bloque visual recortando la imagen cuando la proporción del contenedor no coincidía con la proporción original.

## Implementación

- Cambiado `object-fit` de `.split > .origin-photo` a `contain`.
- Añadido el fondo `var(--ivory)` para integrar cualquier espacio sobrante sin alterar la composición.
- Aplicado el mismo comportamiento responsive en los dos puntos de ruptura móvil.

## Entorno y seguridad

Cambio exclusivo de estilos del frontend en `development`. No afecta a API, datos, credenciales, R2 ni producción.

## Validación

- `npm run build:web`: OK; Angular 22 compila correctamente.
- `npm run test:web`: OK; 1 fichero y 4 tests superados.
- Comprobación visual publicada: OK; `/origen` carga la imagen desde R2 con dimensiones naturales `1124×629` y `object-fit: contain`.
- `git diff --check`: OK.

## Estado

Implementado y desplegado en `development`. Producción no se ha modificado.
