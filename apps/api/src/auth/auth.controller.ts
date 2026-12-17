import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AuthService, hashSessionToken } from './auth.service.js';
import { ClientHeaderGuard } from './guards.js';
import { LoginDto, RegisterDto } from './dto/auth.dto.js';
import { clearSessionCookie, readSessionToken, setSessionCookie } from './session-cookie.js';

@Controller('auth')
@UseGuards(ClientHeaderGuard)
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly config: ConfigService) {}

  @Post('register')
  async register(@Body() body: RegisterDto, @Res({ passthrough: true }) response: Response) {
    const { user, token } = await this.auth.register(body);
    setSessionCookie(response, this.config, token);
    response.setHeader('Cache-Control', 'no-store');
    return { user };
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
    return { user: session?.user ?? null };
  }
}
