import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException, createParamDecorator } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AuthenticatedUser, CLIENT_HEADER, Role } from './auth.constants.js';
import { AuthService } from './auth.service.js';
import { readSessionToken } from './session-cookie.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Defensa CSRF complementaria a SameSite=Lax: las peticiones que modifican datos deben
 * llevar la cabecera X-Navasur-Client, que un formulario de otro sitio no puede añadir
 * sin pasar por CORS.
 */
@Injectable()
export class ClientHeaderGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (SAFE_METHODS.has(request.method)) return true;
    if (request.header(CLIENT_HEADER) !== 'web') throw new ForbiddenException('Petición no permitida.');
    return true;
  }
}

/** Exige una sesión válida y deja el usuario en request.user. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService, private readonly config: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = readSessionToken(request, this.config);
    const session = token ? await this.auth.findUserBySessionToken(token) : null;
    if (!session) throw new UnauthorizedException('Necesitas ingresar en tu cuenta.');
    request.user = session.user;
    request.sessionTokenHash = session.tokenHash;
    return true;
  }
}

export const ROLES_KEY = 'navasur:roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/** Comprueba el rol en la API. Debe ir después de SessionGuard. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (!required?.length) return true;
    const user = context.switchToHttp().getRequest<Request>().user;
    if (!user) throw new UnauthorizedException('Necesitas ingresar en tu cuenta.');
    if (!required.includes(user.role)) throw new ForbiddenException('No tienes permiso para esta acción.');
    return true;
  }
}

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): AuthenticatedUser => {
  const user = context.switchToHttp().getRequest<Request>().user;
  if (!user) throw new UnauthorizedException('Necesitas ingresar en tu cuenta.');
  return user;
});
