import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import { INSECURE_SESSION_COOKIE, SECURE_SESSION_COOKIE, SESSION_TTL_MS } from './auth.constants.js';
import { readCookie } from './cookies.js';

/** Cookie segura cuando la web pública se sirve por HTTPS (development y production en Netlify). */
export function isSecureCookie(config: ConfigService): boolean {
  return /^https:\/\//i.test(config.get<string>('PUBLIC_WEB_URL') ?? '');
}

export function sessionCookieName(config: ConfigService): string {
  return isSecureCookie(config) ? SECURE_SESSION_COOKIE : INSECURE_SESSION_COOKIE;
}

function baseOptions(config: ConfigService): CookieOptions {
  return { httpOnly: true, secure: isSecureCookie(config), sameSite: 'lax', path: '/' };
}

export function setSessionCookie(response: Response, config: ConfigService, token: string): void {
  response.cookie(sessionCookieName(config), token, { ...baseOptions(config), maxAge: SESSION_TTL_MS });
}

export function clearSessionCookie(response: Response, config: ConfigService): void {
  response.clearCookie(sessionCookieName(config), baseOptions(config));
}

export function readSessionToken(request: Request, config: ConfigService): string | undefined {
  return readCookie(request, sessionCookieName(config));
}
