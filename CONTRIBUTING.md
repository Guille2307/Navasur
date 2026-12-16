# Contribuir a Navasur

Navasur es un repositorio con dos aplicaciones independientes: Angular 22 en `apps/web` y NestJS 12 en `apps/api`. Comparten repositorio, pero no usamos Nx, Turborepo ni otro gestor de monorepo.

## Antes de empezar

1. Lee [`docs/README.md`](docs/README.md).
2. Comprueba que trabajas en `develop` para cambios de desarrollo. `main` representa producción.
3. Revisa [`docs/environments.md`](docs/environments.md) para no mezclar URLs, bases de datos o credenciales.
4. Si el cambio toca pagos, autenticación, datos personales o infraestructura, lee [`docs/security.md`](docs/security.md) y el documento técnico correspondiente.

## Desarrollo local

Los comandos de referencia están en [`docs/development.md`](docs/development.md). Los comandos raíz más usados son:

```bash
npm run dev:web
npm run dev:api
npm run build:web
npm run build:api
npm run test:web
npm run test:api
```

La política del proyecto es no instalar herramientas globales en el ordenador. Cuando no sea posible preparar un entorno local, la verificación remota de GitHub Actions es la referencia de compilación con Node 22.

## Flujo de cambios

- Crea una rama de trabajo a partir de `develop`.
- Mantén cada PR pequeña y con un objetivo claro.
- Usa mensajes de commit descriptivos, preferiblemente con formato Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).
- Actualiza la documentación en la misma PR que cambia el comportamiento.
- Completa [`docs/changes/_template.md`](docs/changes/_template.md) y enlázalo desde la PR.
- No despliegues producción como efecto colateral de una prueba.

## Revisión obligatoria

La PR debe permitir responder “sí” a estas preguntas:

- ¿La compilación y los tests relevantes pasan?
- ¿Se han revisado permisos, entradas, logs, secretos y CORS?
- ¿Se ha comprobado el impacto en base de datos y rollback?
- ¿Se ha actualizado `docs/` y `CHANGELOG.md` cuando corresponde?
- ¿El cambio sigue usando los entornos y proveedores aprobados: Railway, Netlify y Stripe?

La plantilla de PR contiene el checklist completo.

