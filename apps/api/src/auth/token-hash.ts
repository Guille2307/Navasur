import { createHash } from 'node:crypto';

/** SHA-256 de un token aleatorio (sesiones y enlaces de correo): en la base de datos nunca se guarda el token. */
export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
