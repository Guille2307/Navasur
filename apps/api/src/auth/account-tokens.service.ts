import { Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { DatabaseService } from '../database.service.js';
import { hashSessionToken } from './token-hash.js';

export type TokenPurpose = 'verify_email' | 'reset_password';

export const TOKEN_TTL_MS: Record<TokenPurpose, number> = {
  verify_email: 24 * 60 * 60 * 1000,
  reset_password: 30 * 60 * 1000,
};

/** Formato de los tokens de enlace: 32 bytes aleatorios en base64url (43 caracteres). */
export const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/**
 * Tokens de un solo uso para enlaces enviados por correo. En la base de datos solo se
 * guarda su SHA-256: quien lea la tabla no puede usar los enlaces.
 */
@Injectable()
export class AccountTokensService {
  constructor(private readonly database: DatabaseService) {}

  /** Crea un token nuevo e invalida los anteriores del mismo tipo para ese usuario. */
  async issue(userId: string, purpose: TokenPurpose): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    await this.database.query('DELETE FROM user_tokens WHERE user_id = $1 AND purpose = $2', [userId, purpose]);
    await this.database.query(
      'INSERT INTO user_tokens (token_hash, user_id, purpose, expires_at) VALUES ($1, $2, $3, $4)',
      [hashSessionToken(token), userId, purpose, new Date(Date.now() + TOKEN_TTL_MS[purpose])],
    );
    return token;
  }

  /** Marca el token como usado en una sola sentencia (no se puede usar dos veces) y devuelve su usuario. */
  async consume(token: string, purpose: TokenPurpose): Promise<string | null> {
    if (!TOKEN_PATTERN.test(token)) return null;
    const { rows } = await this.database.query<{ user_id: string }>(
      `UPDATE user_tokens SET used_at = NOW()
       WHERE token_hash = $1 AND purpose = $2 AND used_at IS NULL AND expires_at > NOW()
       RETURNING user_id`,
      [hashSessionToken(token), purpose],
    );
    return rows[0]?.user_id ?? null;
  }

  async revokeAll(userId: string, purpose: TokenPurpose): Promise<void> {
    await this.database.query('DELETE FROM user_tokens WHERE user_id = $1 AND purpose = $2', [userId, purpose]);
  }
}
