# Desarrollo local y validación

## Requisitos

- Node.js 22, alineado con CI y Railway.
- npm incluido con Node.
- Docker solo si se necesita un PostgreSQL local y el daemon está iniciado.
- No se requiere ni se permite instalar un gestor global para el monorepo: no usamos Nx ni Turborepo.

## Estructura

```text
apps/web/       Angular 22
apps/api/       NestJS 12
docs/           documentación versionada
.github/        workflows y plantillas de colaboración
```

## Instalación de dependencias

En una máquina autorizada para instalar dependencias:

```bash
npm install --prefix apps/web
npm install --prefix apps/api
```

En el flujo actual de trabajo del usuario no se instalan herramientas en el ordenador. Si no existen dependencias locales, usa Docker o la CI remota; no cambies el proyecto para sortear esa restricción.

## Ejecutar aplicaciones

```bash
# Terminal 1
npm run dev:api

# Terminal 2
npm run dev:web
```

La web local usa normalmente `http://localhost:4200` y la API `http://localhost:3001` cuando se configura así. Carga las variables desde `apps/api/.env.example` sin copiar secretos al repositorio.

Hay dos proxies de `/api` para la web local:

- `ng serve` (sin opciones, desde `apps/web`): usa `proxy.railway-dev.conf.json` y manda `/api` a la API de **development** en Railway. Sirve para probar la web en localhost sin levantar la API; las cuentas, sesiones y pedidos son los de development. La cookie `__Host-navasur_session` funciona en `http://localhost` porque los navegadores tratan localhost como origen seguro.
- `npm start` (en `apps/web`): usa `proxy.conf.json` y manda `/api` a la API local en `http://localhost:3001`.

## PostgreSQL local

Docker es opcional. Si el daemon no está disponible, no conviertas ese fallo en una modificación de código: utiliza Railway development para comprobaciones de integración autorizadas o registra la limitación.

## Validaciones

```bash
npm run build:web
npm run build:api
npm run build:api:docker
npm run test:web
npm run test:api
```

La CI ejecuta `npm ci` y compila ambas aplicaciones con Node 22 en cada pull request. `build:api` requiere que `apps/api/node_modules` exista; si el equipo no debe instalar dependencias localmente, usa `build:api:docker`, que ejecuta `npm ci` y el build dentro de la imagen definida por `apps/api/Dockerfile`.

## Reglas de higiene

- No subas `node_modules`, `dist`, `.env`, claves, dumps ni materiales de referencia grandes.
- No uses datos reales de clientes para pruebas.
- No pruebes webhooks de producción desde una máquina local sin autorización y sin un plan de rollback.
- Deja en `docs/changes/` el comando ejecutado y su resultado, incluso cuando una validación no pueda ejecutarse.
