# ADR-0003: Netlify para frontend y Railway para API/BD

- Estado: Aceptado
- Fecha: 2026-12-16

## Contexto

El frontend necesita hosting estático/SSR sencillo y el backend necesita un servicio Node y PostgreSQL administrado, con dos entornos.

## Decisión

Angular se publica en Netlify. NestJS y PostgreSQL se provisionan en Railway. GitHub Actions coordina los despliegues según la rama.

## Consecuencias

- Cada proveedor tiene secretos, logs, dominios y rollback propios.
- CORS y URLs deben cambiar por entorno.
- Una caída de un proveedor puede afectar solo una parte o todo el flujo; los runbooks deben comprobar ambos.

