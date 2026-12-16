# Navasur database

The API creates the initial schema and seed catalog on startup. Railway injects
`DATABASE_URL` when the PostgreSQL service is referenced from the API service.

The runtime user must not receive database credentials in the browser. Only the
API reads `DATABASE_URL`; prices are resolved server-side before a Stripe
Checkout Session is created.
