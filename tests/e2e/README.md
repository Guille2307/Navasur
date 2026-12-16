# Prueba visual E2E de la Home

La prueba compara la Home HTML de `07_DESARROLLO_WEB` con la Home Angular en la misma resolución, comprueba respuestas HTTP e imágenes rotas, registra las cajas de las secciones y genera capturas completas.

## Requisitos

- Docker Desktop arrancado.
- Servidor HTML en `http://localhost:8000/`.
- Servidor Angular en `http://localhost:4200/`.

Playwright se instala únicamente dentro del contenedor temporal; no se añade ninguna dependencia al `node_modules` del equipo.

## Ejecución

Desde la raíz del repositorio:

```powershell
powershell -ExecutionPolicy Bypass -File tests/e2e/run-home-visual.ps1
```

Los resultados se guardan en `tmp/e2e/home-comparison/`:

- `home-html-1440.png`
- `home-angular-1440.png`
- `home-report.json`
