# Ajuste final de la panorámica de origen

## Motivo

La primera corrección eliminó el recorte con `object-fit: contain`, pero mantenía una altura fija en el bloque y podía generar espacio interno. El diseño original requiere que la imagen comience en el margen izquierdo de la columna y se muestre completa a su ancho natural.

## Implementación

- `.split > .origin-photo` usa `width: 100%` y `height: auto`.
- Se eliminan la altura mínima y el `object-fit` fijo para conservar la proporción real de `IMG_4295 2.jpg`.
- Se mantiene `align-self: start` en escritorio y móvil para que la imagen arranque pegada al margen superior/izquierdo de su columna.
- La regla se aplica tanto a la sección de origen de Inicio como a la página `/origen`.
- La prueba E2E comprueba que la proporción renderizada coincide con la proporción natural y que no se usa `object-fit: cover`.

## Entorno y seguridad

Cambio exclusivo de estilos y validación del frontend en `development`. No afecta a API, datos, credenciales, R2 ni producción.

## Validación

- `npm run build:web`: OK; Angular 22 compila correctamente.
- `npm run test:web`: OK; 1 fichero y 4 tests superados.
- E2E y comprobación visual publicada: OK; Inicio y `/origen` cargan la imagen desde R2, pegada al margen de la columna, con tamaño renderizado `633×354` y proporción natural conservada.
- CI/CD #29: OK; despliegue de development completado.
- `git diff --check`: OK.

## Estado

Implementado y desplegado en `development`. Producción no se ha modificado.
