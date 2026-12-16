import { Body, Controller, Headers, Post } from '@nestjs/common';
import { CheckoutService } from './checkout.service.js';
import { CreateCheckoutSessionDto } from './dto/create-checkout-session.dto.js';

@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService) {}

  @Post('session')
  createSession(@Body() body: CreateCheckoutSessionDto, @Headers('idempotency-key') idempotencyKey?: string) {
    return this.checkout.createSession(body, idempotencyKey);
  }
}
