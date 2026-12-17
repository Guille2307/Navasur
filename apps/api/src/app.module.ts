import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AccountModule } from './account/account.module.js';
import { AdminModule } from './admin/admin.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { CheckoutController } from './checkout.controller.js';
import { CheckoutService } from './checkout.service.js';
import { DatabaseModule } from './database/database.module.js';
import { MailModule } from './mail/mail.module.js';
import { ProductService } from './product.service.js';
import { StripeWebhookController } from './stripe-webhook.controller.js';
import { validateEnvironment } from './config/env.validation.js';
import { STRIPE_GATEWAY, StripeSdkGateway } from './payments/stripe-gateway.js';
import { StorageModule } from './storage/storage.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnvironment }),
    DatabaseModule,
    MailModule,
    AuthModule,
    AccountModule,
    AdminModule,
    StorageModule,
  ],
  controllers: [AppController, CheckoutController, StripeWebhookController],
  providers: [AppService, CheckoutService, ProductService, { provide: STRIPE_GATEWAY, useClass: StripeSdkGateway }],
})
export class AppModule {}
