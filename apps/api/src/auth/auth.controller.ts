import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AuthService, hashSessionToken } from './auth.service.js';
import type { AuthenticatedUser } from './auth.constants.js';
import { isEmailVerificationRequired } from './email-verification.js';
import { ClientHeaderGuard, CurrentUser, SessionGuard } from './guards.js';
import { EmailDto, LoginDto, RegisterDto, ResetPasswordDto, TokenDto } from './dto/auth.dto.js';
import { clearSessionCookie, readSessionToken, setSessionCookie } from './session-cookie.js';

@Controller('auth')
@UseGuards(ClientHeaderGuard)
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly config: ConfigService) {}

  /** Siempre 202 con la misma respuesta: no revela si el email ya tenía cuenta. */
  @Post('register')
  @HttpCode(202)
  async register(@Body() body: RegisterDto) {
    await this.auth.register(body);
    return { status: 'check-email' };
  }

  @Post('email/verify')
  @HttpCode(200)
  async verifyEmail(@Body() body: TokenDto) {
    await this.auth.verifyEmail(body.token);
    return { verified: true };
  }

  @Post('email/resend')
  @HttpCode(202)
  @UseGuards(SessionGuard)
  async resendVerification(@CurrentUser() user: AuthenticatedUser) {
    await this.auth.resendVerification(user);
    return { status: 'check-email' };
  }

  /** Siempre 202 con la misma respuesta exista o no la cuenta. */
  @Post('password/forgot')
  @HttpCode(202)
  async forgotPassword(@Body() body: EmailDto) {
    await this.auth.requestPasswordReset(body.email);
    return { status: 'check-email' };
  }

  /** Cambia la contraseña y cierra todas las sesiones, también la de este navegador. */
  @Post('password/reset')
  @HttpCode(200)
  async resetPassword(@Body() body: ResetPasswordDto, @Res({ passthrough: true }) response: Response) {
    await this.auth.resetPassword(body.token, body.password);
    clearSessionCookie(response, this.config);
    response.setHeader('Cache-Control', 'no-store');
    return { reset: true };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response) {
    const { user, token } = await this.auth.login(body);
    setSessionCookie(response, this.config, token);
    response.setHeader('Cache-Control', 'no-store');
    return { user };
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<void> {
    const token = readSessionToken(request, this.config);
    await this.auth.logout(token ? hashSessionToken(token) : undefined);
    clearSessionCookie(response, this.config);
  }

  /** Devuelve 200 con user: null sin sesión para no llenar la consola de 401 en cada visita. */
  @Get('me')
  async me(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    const token = readSessionToken(request, this.config);
    const session = token ? await this.auth.findUserBySessionToken(token) : null;
    if (!session && token) clearSessionCookie(response, this.config);
    // La web lo usa para no bloquear el checkout mientras dure el parche de EMAIL_VERIFICATION_REQUIRED.
    return { user: session?.user ?? null, emailVerificationRequired: isEmailVerificationRequired(this.config) };
  }
}
