import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  const config = app.get(ConfigService);
  const allowedOrigins = config.get<string[]>('CORS_ORIGINS') ?? [];
  const httpServer = app.getHttpAdapter().getInstance();
  httpServer.set('trust proxy', 1);
  app.use(helmet());
  app.enableCors({
    credentials: false,
    origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origin not allowed by CORS'), false);
    },
  });
  app.use('/api/checkout/session', rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false }));
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    disableErrorMessages: config.get('NODE_ENV') === 'production',
  }));
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  await app.listen(config.get<number>('PORT') ?? 3001, '0.0.0.0');
}

await bootstrap();
