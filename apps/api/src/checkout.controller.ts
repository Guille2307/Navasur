import { Body, Controller, Get, Header, Headers, HttpCode, Param, Post, UseGuards } from '@nestjs/common';
import type { AuthenticatedUser } from './auth/auth.constants.js';
import { ClientHeaderGuard, CurrentUser, SessionGuard } from './auth/guards.js';
import { CheckoutService } from './checkout.service.js';
import { CreateCheckoutSessionDto } from './dto/create-checkout-session.dto.js';

@Controller('checkout')
@UseGuards(ClientHeaderGuard)
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService) {}

  /** Resumen con precios del catálogo de la API, para la página «Pago y resumen». */
  @Post('quote')
  @HttpCode(200)
  quote(@Body() body: CreateCheckoutSessionDto) {
    return this.checkout.quote(body.items);
  }

  /** El checkout exige cuenta: el pedido queda asociado al usuario y usa sus direcciones guardadas. */
  @Post('session')
  @UseGuards(SessionGuard)
  createSession(@CurrentUser() user: AuthenticatedUser, @Body() body: CreateCheckoutSessionDto, @Headers('idempotency-key') idempotencyKey?: string) {
    return this.checkout.createSession(body, user, idempotencyKey);
  }

  @Get('orders/:id')
  @Header('Cache-Control', 'no-store')
  @UseGuards(SessionGuard)
  async order(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return { order: await this.checkout.getOrder(id, user) };
  }

  @Post('orders/:id/cancel')
  @Header('Cache-Control', 'no-store')
  @HttpCode(200)
  @UseGuards(SessionGuard)
  async cancel(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return { order: await this.checkout.cancelOrder(id, user) };
  }
}
