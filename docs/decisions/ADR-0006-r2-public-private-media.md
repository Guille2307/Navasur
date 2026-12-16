# ADR-0006: separar media privado y publicado en Cloudflare R2

- Estado: Aceptado
- Fecha: 2026-12-16
- Decisores: Equipo Navasur

## Contexto

La aplicación necesita servir imágenes públicas desde Netlify/R2 y, al mismo tiempo, preparar un panel para que la agencia suba originales, edite contenido y previsualice borradores. Hacer público el bucket que contiene originales mezclaría dos niveles de acceso y aumentaría el riesgo de publicar material no aprobado.

## Decisión

Cada entorno tendrá dos buckets R2:

- `navasur-development` y `navasur-production`: privados, para originales, borradores y operaciones de administración.
- `navasur-development-public` y `navasur-production-public`: solo para media aprobado y publicado.

La API NestJS conserva las credenciales R2 y emite URLs firmadas para operaciones privadas. El frontend consume el media publicado desde una base URL de runtime (`NAVASUR_PUBLIC_MEDIA_BASE_URL`). Mientras no haya migración, Angular usa los assets locales versionados como fallback.

En development se habilita temporalmente la URL gestionada `r2.dev`. En production el bucket público queda creado pero desactivado hasta conectar un dominio propio de Cloudflare.

## Consecuencias

- Los originales y borradores no quedan expuestos por una URL pública.
- Las imágenes publicadas tienen URLs estables y se pueden cachear sin depender de una URL firmada por imagen.
- La publicación requiere una futura operación explícita del panel/API para copiar o versionar el objeto aprobado.
- La migración puede hacerse sin downtime: primero se suben los objetos, luego se configura la base URL y se conserva el fallback de Netlify.
- Se administran cuatro buckets en vez de dos, con mayor claridad y menor riesgo de exposición accidental.

## Alternativas descartadas

1. Hacer públicos `navasur-development` y `navasur-production`: descartado porque expondría originales y borradores.
2. Usar URLs firmadas para todas las imágenes públicas: descartado porque añade expiración, dependencia de la API y complejidad de caché para contenido editorial público.
3. Mantener todos los assets en Netlify: descartado como solución definitiva porque el futuro panel necesita storage gestionable sin redeploy del frontend.

## Seguridad

- No se incorporan credenciales R2 ni `STORAGE_ADMIN_API_KEY` al bundle Angular.
- CORS se limita a los orígenes conocidos por entorno; no se usa `*`.
- `r2.dev` se limita a development y no se usa como dominio de producción.
- La autenticación final del panel debe sustituir la clave interna temporal por usuarios, roles, MFA y auditoría.
