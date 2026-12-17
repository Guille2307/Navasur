import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Express, Request } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import helmet from 'helmet';

/** Configuración HTTP común a main.ts y a los tests e2e. */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);
  const allowedOrigins = config.get<string[]>('CORS_ORIGINS') ?? [];
  const httpServer = app.getHttpAdapter().getInstance() as Express;
  httpServer.set('trust proxy', 1);
  app.use(helmet());
  // La web usa la API desde su mismo origen (proxy /api de Netlify), así que CORS sigue
  // sin credenciales: ningún otro origen puede leer respuestas con la cookie de sesión.
  app.enableCors({
    credentials: false,
    origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origin not allowed by CORS'), false);
    },
  });
  // Detrás del proxy de Netlify la IP real del visitante llega en x-nf-client-connection-ip.
  const clientKey = (request: Request) => ipKeyGenerator(String(request.header('x-nf-client-connection-ip') ?? request.ip ?? 'unknown'));
  const limiter = (windowMs: number, limit: number) => rateLimit({
    windowMs, limit, standardHeaders: 'draft-8', legacyHeaders: false, keyGenerator: clientKey,
    message: { statusCode: 429, message: 'Demasiadas peticiones. Espera unos minutos e inténtalo de nuevo.' },
  });
  app.use('/api/checkout/session', limiter(60_000, 20));
  app.use('/api/checkout/orders', limiter(60_000, 60));
  app.use('/api/checkout/quote', limiter(60_000, 60));
  app.use(['/api/auth/login', '/api/auth/register'], limiter(15 * 60_000, 30));
  // Enlaces de correo: frena la prueba de tokens y el envío masivo desde una misma IP.
  app.use(['/api/auth/email', '/api/auth/password'], limiter(15 * 60_000, 30));
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    disableErrorMessages: config.get('NODE_ENV') === 'production',
  }));
  app.setGlobalPrefix('api');
}
