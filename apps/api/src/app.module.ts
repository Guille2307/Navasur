import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CheckoutController } from './checkout.controller.js';
import { CheckoutService } from './checkout.service.js';
import { DatabaseService } from './database.service.js';
import { ProductService } from './product.service.js';
import { StripeWebhookController } from './stripe-webhook.controller.js';
import { validateEnvironment } from './config/env.validation.js';
import { StorageModule } from './storage/storage.module.js';

@Module({
    imports: [ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnvironment }), StorageModule],
    controllers: [AppController, CheckoutController, StripeWebhookController],
  providers: [AppService, CheckoutService, DatabaseService, ProductService],
})
export class AppModule {}
