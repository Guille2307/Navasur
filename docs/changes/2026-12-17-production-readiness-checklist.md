# Cambio: checklist ordenado para el pase a producción

- Fecha: 2026-12-17
- Autor/agente: Claude (hilo «Integrar Stripe de prueba en la compra»)
- Rama: develop
- Estado: Aplicado en local (G:\navasur), pendiente de commit con el visto bueno de Guillermo
- PR/issue: N/A
- Tipo: `docs`

## Objetivo

Tras confirmar Guillermo que el registro y el pago con Stripe sandbox funcionan en development, dejar documentado en orden todo lo que hay que hacer para pasar a producción, con quién lo hace y cómo se comprueba.

## Alcance

- Incluido: reescritura de `docs/production-readiness.md` en 14 bloques (cliente, legal y RGPD, dominio, Resend, parche `EMAIL_VERIFICATION_REQUIRED`, Stripe real, R2, variables de Railway, GitHub y Netlify, proxy `/api`, cookies `__Host-`, backup y migraciones 001–005, superusuario, datos de prueba, despliegue y pruebas finales con una compra real y su reembolso, vuelta atrás y después de abrir). Referencias de sección corregidas en `CHANGELOG.md`, `payments-stripe.md` y el registro del parche.
- No incluido: cambios de código ni de configuración.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Build web/API | `NO EJECUTADA` | Solo documentación |
| Tests | `NO EJECUTADA` | Solo documentación |
| Flujo funcional | `OK` | Registro y pago con Stripe sandbox confirmados por Guillermo en development (2026-12-17) |

## Riesgos y siguientes pasos

- La lista depende de decisiones del cliente (envío, IVA, legales) y del acceso al DNS.
