import { ForbiddenException, UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it } from 'vitest';
import { ClientHeaderGuard, ROLES_KEY, RolesGuard } from './guards.js';
import type { AuthenticatedUser } from './auth.constants.js';

function contextFor(request: Record<string, unknown>, roles?: string[]): ExecutionContext {
  const handler = () => undefined;
  if (roles) Reflect.defineMetadata(ROLES_KEY, roles, handler);
  return {
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

const user = (role: AuthenticatedUser['role']): AuthenticatedUser => ({ id: '1', email: 'a@b.es', name: 'Ana', phone: '', role, emailVerified: true });

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  it('lets a superuser into superuser routes', () => {
    expect(guard.canActivate(contextFor({ user: user('superuser') }, ['superuser']))).toBe(true);
  });

  it('forbids a regular user', () => {
    expect(() => guard.canActivate(contextFor({ user: user('user') }, ['superuser']))).toThrow(ForbiddenException);
  });

  it('requires a session', () => {
    expect(() => guard.canActivate(contextFor({}, ['superuser']))).toThrow(UnauthorizedException);
  });
});

describe('ClientHeaderGuard', () => {
  const guard = new ClientHeaderGuard();
  const request = (method: string, header?: string) => ({ method, header: (name: string) => (name === 'x-navasur-client' ? header : undefined) });

  it('allows safe methods without the header', () => {
    expect(guard.canActivate(contextFor(request('GET')))).toBe(true);
  });

  it('rejects writes without the web client header', () => {
    expect(() => guard.canActivate(contextFor(request('POST')))).toThrow(ForbiddenException);
    expect(guard.canActivate(contextFor(request('POST', 'web')))).toBe(true);
  });
});
