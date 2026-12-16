# Home: integración de imágenes reales

Fecha: 2026-12-16

## Alcance

Se revisó la Home Angular contra `NAVASUR_WEB_ENTREGA_COMPLETA/NAVASUR_WEB_PROJECT/07_DESARROLLO_WEB/index.html` y se mantuvo su estructura, copy, navegación y orden de secciones.

## Recursos incorporados

Desde la carpeta de recursos de Google Drive se añadieron al frontend estos assets:

- `apps/web/public/assets/origen-fabrica.jpg`: fotografía histórica de maquinaria de la almazara para la sección “Todo empieza en nuestra tierra”.
- `apps/web/public/assets/receta-pan-con-tomate.jpg`: fotografía gastronómica para la tarjeta “Recetas”.
- `apps/web/public/assets/drive/acero-recetas-32.jpg`: imagen horizontal localizada en Google Drive y usada en la tarjeta “Recetas”.
- `apps/web/public/assets/momento-acero.jpg`: fotografía anterior conservada en el repositorio.
- `apps/web/public/assets/drive/acero-momento-28.jpg`: imagen horizontal localizada en Google Drive y usada en la tarjeta “Momentos”.
- `apps/web/public/assets/drive/garrafas-5l.png`: imagen de tres garrafas Navasur de cinco litros usada en la tarjeta “Formatos familiares”.
- `apps/web/public/assets/drive/bodegon-limitada.png`: recurso anterior conservado en el repositorio.
- `apps/web/public/assets/drive/bodegon-acero-picual.png`: recurso anterior conservado en el repositorio.
- `apps/web/public/assets/drive/producto-edicion-limitada-white.png`: versión de producto sobre fondo blanco usada en la tarjeta “Navasur Edición Limitada”.
- `apps/web/public/assets/drive/producto-acero-picual-white.png`: versión de producto sobre fondo blanco usada en la tarjeta “aCero Picual”.
- `apps/web/public/assets/drive/producto-tres-aceites-white.png`: composición anterior conservada en el repositorio.
- `apps/web/public/assets/drive/bodegones-3-aceites-9.jpg`: bodegón horizontal localizado en Google Drive y usado en “Aceite y otras locuras”.
- `apps/web/public/assets/drive/bodegon-formatos-familiares.png`: recorte del formato familiar Navasur sobre el mismo bodegón.

Los assets existentes del baseline (`desayuno.webp`, `productos.webp` y `nicoliva.webp`) se conservaron para mantener la composición original de la entrega HTML.

## Verificación

- Se eliminaron los placeholders de imagen de la Home.
- Se eliminó de la Home la imagen grande de tres garrafas; la sección conserva las tres tarjetas individuales como entrada visual principal.
- La tarjeta “Formatos familiares” utiliza el archivo `GARRAFAS 5L.PNG` localizado en Google Drive.
- La tarjeta “Navasur Edición Limitada” utiliza la versión blanca preparada a partir del original de Drive `EDICION ESPECIAL-aceite Navasur-5.jpg`.
- La tarjeta “aCero Picual” utiliza la versión blanca preparada a partir del original de Drive `ACERO aceite Navasur-2.jpg`.
- Se añadieron textos alternativos descriptivos y carga diferida en las imágenes no críticas.
- `npm run build:web` finaliza correctamente.
- Los assets de Drive se copian al bundle `apps/web/dist/navasur-web/browser/assets`.
- Se añadió una prueba visual y E2E en `tests/e2e/home-visual.cjs`, ejecutada exclusivamente dentro de Docker con `mcr.microsoft.com/playwright:v1.66.0-noble`; no se instaló Playwright en el equipo anfitrión.
- El helper E2E fuerza la carga de las imágenes diferidas antes de validar `naturalWidth`, evitando bloqueos falsos en viewport móvil.
- La prueba compara el HTML baseline y Angular, captura ambas páginas y valida respuestas HTTP 200, errores de consola, errores de página e imágenes rotas.
- En escritorio (1440 px) la Home Angular quedó validada con: cabecera 85 px, hero 560 px, aceites 588 px, origen 338 px, Nicoliva 405 px, momentos 553 px, profesional 275 px y footer 87 px.
- En móvil (390 px) la Home Angular quedó validada con: cabecera 77 px, hero 659 px, aceites 1.370 px, origen 590 px, Nicoliva 665 px, momentos 1.322 px, profesional 274 px y footer 221 px.
- El hero usa `object-fit: contain` y fondo `var(--ivory)` para mostrar la fotografía y la botella completas, sin recortes verticales.
- Las tres tarjetas de “Nuestros aceites” usan recortes de una misma composición de Drive, con lienzos homogéneos de 1000 × 800 px, fondo blanco y `object-fit: contain`.
- Las tarjetas conservan la proporción completa de cada producto y comparten altura y fondo para mantener la alineación visual entre columnas.
- Las imágenes de las tarjetas ya no muestran borde y aumentaron su área un 15%: de 180 a 207 px en escritorio y de 200 a 230 px en móvil.
- Tras retirar la imagen grande, las tarjetas ocupan el espacio principal de la sección: 361 px en escritorio y 1.199 px en móvil por su disposición vertical.
- La nueva imagen se verificó visualmente en la tarjeta sin reintroducir la imagen grande independiente.
- La imagen de aCero se verificó visualmente en la tarjeta en escritorio y móvil.
- La imagen de Navasur Edición Limitada se verificó visualmente en la tarjeta en escritorio y móvil.
- La tarjeta “Aceite y otras locuras” utiliza la composición regenerada de los tres productos sobre fondo blanco y se verificó en escritorio y móvil.
- Las imágenes de “Momentos” y “Aceite y otras locuras” usan las imágenes horizontales solicitadas de Drive y el mismo tratamiento visual que “Recetas”, con `object-fit: cover` y una altura homogénea en cada breakpoint.
- Se verificó que el asset de “Momentos” corresponde a `ACERO MOMENTO-aceite Navasur-28.jpg` y el de “Aceite y otras locuras” a `BODEGONES 3 ACEITES-aceite Navasur-9.jpg`; ambos se comprobaron visualmente en escritorio y móvil.
- Se verificó que el asset de “Recetas” corresponde a `ACERO MOMENTO-aceite Navasur-32.jpg` y mantiene el mismo tratamiento horizontal que las otras dos tarjetas.
- El hero inicial se centró mejor en escritorio mediante un margen interior horizontal, desplazando ligeramente el bloque de texto y la imagen hacia el centro sin modificar la composición responsive móvil.
- Los tres enlaces “Ver producto” de la sección “Nuestros aceites” conservan su navegación y muestran solo el texto, sin el icono de flecha.

## Ejecución de la comparación

Con los servidores HTML y Angular activos:

```powershell
powershell -ExecutionPolicy Bypass -File tests/e2e/run-home-visual.ps1 -ViewportWidth 1440 -ViewportHeight 1100
powershell -ExecutionPolicy Bypass -File tests/e2e/run-home-visual.ps1 -ViewportWidth 390 -ViewportHeight 1000
```

Las capturas y el informe se generan en `tmp/e2e/home-comparison/`, directorio ignorado por Git.
