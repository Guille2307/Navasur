import { Controller, Headers, HttpCode, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { CheckoutService } from './checkout.service.js';

type RawBodyRequest = Request & { rawBody?: Buffer };

@Controller('stripe')
export class StripeWebhookController {
  constructor(private readonly checkout: CheckoutService) {}

  @Post('webhook')
  @HttpCode(200)
  handleWebhook(@Req() request: RawBodyRequest, @Headers('stripe-signature') signature?: string) {
    return this.checkout.handleWebhook(request.rawBody, signature);
  }
}
