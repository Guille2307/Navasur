# Despliegue

## Flujo normal

```mermaid
flowchart LR
    PR["Pull request"] --> Verify["Build Angular + NestJS"]
    Verify --> Develop["merge/push develop"]
    Develop --> DevAPI["Railway development"]
    Develop --> DevWeb["Netlify development"]
    DevAPI --> Review["Validación funcional"]
    DevWeb --> Review
    Review --> Main["merge/push main"]
    Main --> Approval["Aprobación GitHub production"]
    Approval --> ProdAPI["Railway production"]
    Approval --> ProdWeb["Netlify production"]
```

El workflow está en `.github/workflows/ci-cd.yml`:

- PR contra `main` o `develop`: compila Angular y NestJS.
- Push a `develop`: despliega API a `api-development` y frontend a Netlify development.
- Push a `main`: despliega API a `api` y frontend a Netlify production, con el entorno protegido de GitHub.

## Secretos de GitHub Actions

Configurar en el repositorio, nunca en el YAML ni en los logs:

```text
RAILWAY_TOKEN
NETLIFY_AUTH_TOKEN
NETLIFY_SITE_ID_DEVELOPMENT=681cdee7-1611-4ef7-b90f-bd6fcba20378
NETLIFY_SITE_ID_PRODUCTION=643f3db8-6dec-4f16-8161-42e746e37759
```

El token de Railway debe limitarse al proyecto Navasur. Los jobs fallan de forma esperada si `RAILWAY_TOKEN` no está configurado; no se debe solucionar copiando un token al repositorio.

## Despliegue manual de emergencia

Solo con autorización explícita y dejando un registro de cambio. El flujo manual usa las CLI ya disponibles en CI:

```bash
npx --yes @railway/cli@5.52.1 up ./apps/api --path-as-root --ci --detach --service <servicio> --environment <entorno> --project 27fe9a8b-d762-4af6-b4a4-203ad33cf84a
npx --yes netlify-cli@27.5.2 deploy --dir apps/web/dist/navasur-web/browser --no-build --prod --site <site-id> --auth <token>
```

No pegues tokens en el shell compartido ni en el registro de cambio.

## Verificación posterior

1. Comprueba `/api/health` del entorno desplegado.
2. Comprueba `GET /api/products` sin exponer datos internos.
3. Abre la web y verifica que carga `runtime-config.js` y que las llamadas usan el API del mismo entorno.
4. Revisa logs de Railway y el deploy de Netlify.
5. Para cambios de pago, verifica el evento Stripe y el estado del pedido.

## Rollback

- Frontend: redeploy del último deploy conocido bueno en Netlify.
- API: redeploy del commit anterior conocido bueno en Railway.
- Base de datos: no ejecutar rollback destructivo sin backup, migración inversa y autorización.
- Stripe: desactivar temporalmente el webhook o checkout solo si está contemplado en el runbook y se registra el incidente.

Tras un rollback, documenta causa, versión recuperada, impacto, datos afectados y plan de corrección.

