import { Controller, Get, UseGuards } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.constants.js';
import { CurrentUser, Roles, RolesGuard, SessionGuard } from '../auth/guards.js';

/**
 * Punto de entrada del futuro panel de administración. Todo controlador de admin debe
 * usar SessionGuard + RolesGuard con @Roles('superuser'). El panel aún no existe.
 */
@Controller('admin')
@UseGuards(SessionGuard, RolesGuard)
@Roles('superuser')
export class AdminController {
  @Get('status')
  status(@CurrentUser() user: AuthenticatedUser) {
    return { panel: 'pending', role: user.role };
  }
}
