import { Body, Controller, Headers, Post, UseGuards } from '@nestjs/common';
import type { AuthenticatedUser } from './auth/auth.constants.js';
import { ClientHeaderGuard, CurrentUser, SessionGuard } from './auth/guards.js';
import { CheckoutService } from './checkout.service.js';
import { CreateCheckoutSessionDto } from './dto/create-checkout-session.dto.js';

/** El checkout exige cuenta: el pedido queda asociado al usuario y usa sus direcciones guardadas. */
@Controller('checkout')
@UseGuards(ClientHeaderGuard, SessionGuard)
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService) {}

  @Post('session')
  createSession(@CurrentUser() user: AuthenticatedUser, @Body() body: CreateCheckoutSessionDto, @Headers('idempotency-key') idempotencyKey?: string) {
    return this.checkout.createSession(body, user, idempotencyKey);
  }
}
