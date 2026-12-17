# Cambio: panorámica de olivares en la Home

- Fecha: 2026-12-17
- Autor/agente: Codex
- Rama: `develop`
- Estado: Implementado en development
- Tipo: `content` / `feat`

## Objetivo

Usar la imagen `IMG_4295 2.jpg` de Drive en el espacio visual de la sección “Todo empieza en nuestra tierra” de la Home.

## Implementación

- Se descargó la imagen original desde Drive y se incorporó como `apps/web/public/assets/IMG_4295 2.jpg` para el fallback local.
- `apps/web/src/app/pages/home.page.ts` la referencia mediante `mediaUrl()`, de modo que local usa `/assets/` y development usa R2.
- Se actualizó la prueba visual para comprobar la nueva referencia.
- La imagen se publicó en `navasur-development-public` con la clave `IMG_4295 2.jpg`.

## Seguridad y entornos

- Solo se publicó en el bucket público de `development`.
- No se añadieron credenciales, URLs firmadas ni secretos al repositorio.
- Production no se modificó.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Imagen fuente | OK | `IMG_4295 2.jpg`, JPEG, 224177 bytes; verificada visualmente como panorámica de olivares al atardecer. |
| R2 development | OK | HTTP 200 desde `https://pub-df274f39365c41c08d199f8a9dbd2880.r2.dev/IMG_4295%202.jpg`; `image/jpeg`, 224177 bytes. |
| Referencia Angular | OK | `npm run build:web` finaliza correctamente; `npm run test:web` pasa 4 tests y `git diff --check` no detecta incidencias. |

## Siguientes pasos

- Revisar visualmente la sección en Netlify development después del despliegue.
- Revisar la sección en Netlify development después del despliegue.
