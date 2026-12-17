export const ROLES = ['user', 'superuser'] as const;
export type Role = (typeof ROLES)[number];

export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
/** Con Secure se usa el prefijo __Host-: el navegador exige Path=/ y prohíbe Domain. */
export const SECURE_SESSION_COOKIE = '__Host-navasur_session';
export const INSECURE_SESSION_COOKIE = 'navasur_session';
/** Cabecera que la web envía en peticiones que modifican datos (defensa CSRF adicional a SameSite). */
export const CLIENT_HEADER = 'x-navasur-client';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: Role;
  emailVerified: boolean;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser;
    sessionTokenHash?: string;
  }
}
