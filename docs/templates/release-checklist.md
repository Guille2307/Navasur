# Checklist de release

## Código y documentación

- [ ] PR revisada y checks de Angular/NestJS verdes.
- [ ] Registro en `docs/changes/` completado.
- [ ] ADR actualizado si aplica.
- [ ] `CHANGELOG.md` actualizado si el cambio es relevante.

## Seguridad y datos

- [ ] No hay secretos, datos personales ni dumps en el diff.
- [ ] Validación, autorización, rate limit, logs y CORS revisados.
- [ ] Migraciones y rollback documentados.
- [ ] Backups/restauración considerados.

## Development

- [ ] Deploy en `develop` completado.
- [ ] Health API y frontend comprobados.
- [ ] Flujo funcional relevante probado.

## Production

- [ ] Promoción a `main` aprobada explícitamente.
- [ ] Entorno GitHub `production` aprobado.
- [ ] Variables y secretos pertenecen al entorno correcto.
- [ ] Stripe live solo se activa si está autorizado y verificado.
- [ ] Rollback preparado.
- [ ] Health, logs y flujo crítico revisados después del deploy.

