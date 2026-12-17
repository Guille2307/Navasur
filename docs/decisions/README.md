# Architecture Decision Records

Los ADR registran decisiones que sería costoso o peligroso reinterpretar desde el código. Un ADR debe explicar contexto, decisión, consecuencias y alternativas.

## Índice

- [`ADR-0001-two-environments.md`](ADR-0001-two-environments.md): solo development y production.
- [`ADR-0002-application-layout.md`](ADR-0002-application-layout.md): dos aplicaciones en un repositorio sin gestor de monorepo.
- [`ADR-0003-netlify-railway.md`](ADR-0003-netlify-railway.md): separación de hosting entre frontend y backend.
- [`ADR-0004-security-and-payments.md`](ADR-0004-security-and-payments.md): API como autoridad para pagos y controles de seguridad.
- [`ADR-0005-admin-content-management.md`](ADR-0005-admin-content-management.md): dirección del futuro panel editorial.
- [`ADR-0006-r2-public-private-media.md`](ADR-0006-r2-public-private-media.md): separación de media privado y publicado en R2.
- [`ADR-0007-customer-accounts-and-sessions.md`](ADR-0007-customer-accounts-and-sessions.md): cuentas de cliente, roles, sesión en cookie y proxy `/api` en Netlify.
- [`ADR-0008-email-verification-and-password-reset.md`](ADR-0008-email-verification-and-password-reset.md): verificación de email, recuperación de contraseña y envío de correo con Resend.
- [`ADR-0009-stripe-test-checkout.md`](ADR-0009-stripe-test-checkout.md): Stripe Checkout alojado, estados del pedido, webhook idempotente y claves de prueba reutilizables entre proyectos.

Para una nueva decisión, copia la estructura de uno existente, usa el siguiente número y enlázalo desde el registro de cambio.
