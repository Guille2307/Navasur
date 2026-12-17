import { ConflictException, HttpException, HttpStatus, Injectable, Logger, OnApplicationBootstrap, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { DatabaseService } from '../database.service.js';
import { AuthenticatedUser, Role, SESSION_TTL_MS } from './auth.constants.js';
import { LoginThrottleService } from './login-throttle.service.js';
import { getDummyHash, hashPassword, verifyPassword } from './password.js';
import { LoginDto, RegisterDto } from './dto/auth.dto.js';

interface UserRow { id: string; email: string; name: string; phone: string; role: Role; password_hash: string; }

export const INVALID_CREDENTIALS = 'Email o contraseña incorrectos.';
export const TOO_MANY_ATTEMPTS = 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
export const REGISTRATION_FAILED = 'No hemos podido completar el registro con esos datos. Si ya tienes cuenta, ingresa con tu email.';

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function toPublicUser(row: Pick<UserRow, 'id' | 'email' | 'name' | 'phone' | 'role'>): AuthenticatedUser {
  return { id: row.id, email: row.email, name: row.name, phone: row.phone ?? '', role: row.role };
}

@Injectable()
export class AuthService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly config: ConfigService,
    private readonly throttle: LoginThrottleService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.ensureInitialSuperuser();
  }

  async register(dto: RegisterDto): Promise<{ user: AuthenticatedUser; token: string }> {
    this.requireDatabase();
    const passwordHash = await hashPassword(dto.password);
    const id = randomUUID();
    const { rows } = await this.database.query<UserRow>(
      `INSERT INTO users (id, email, password_hash, name, role) VALUES ($1, $2, $3, $4, 'user')
       ON CONFLICT (LOWER(email)) DO NOTHING
       RETURNING id, email, name, phone, role, password_hash`,
      [id, dto.email, passwordHash, dto.name],
    );
    // No se distingue en el texto si el email existe; ver docs/security.md (enumeración en registro).
    if (rows.length === 0) throw new ConflictException(REGISTRATION_FAILED);
    const token = await this.createSession(rows[0].id);
    return { user: toPublicUser(rows[0]), token };
  }

  async login(dto: LoginDto): Promise<{ user: AuthenticatedUser; token: string }> {
    this.requireDatabase();
    const key = dto.email;
    if (this.throttle.isLocked(key)) throw new HttpException(TOO_MANY_ATTEMPTS, HttpStatus.TOO_MANY_REQUESTS);
    const { rows } = await this.database.query<UserRow>(
      'SELECT id, email, name, phone, role, password_hash FROM users WHERE LOWER(email) = $1',
      [dto.email],
    );
    const user = rows[0];
    // Se verifica siempre un hash (real o ficticio) para que el tiempo de respuesta no delate si existe la cuenta.
    const valid = await verifyPassword(dto.password, user?.password_hash ?? (await getDummyHash()));
    if (!user || !valid) {
      this.throttle.registerFailure(key);
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }
    this.throttle.reset(key);
    await this.database.query('DELETE FROM user_sessions WHERE user_id = $1 AND expires_at < NOW()', [user.id]);
    const token = await this.createSession(user.id);
    return { user: toPublicUser(user), token };
  }

  async logout(tokenHash: string | undefined): Promise<void> {
    if (!tokenHash || !this.database.isConfigured) return;
    await this.database.query('DELETE FROM user_sessions WHERE token_hash = $1', [tokenHash]);
  }

  async findUserBySessionToken(token: string): Promise<{ user: AuthenticatedUser; tokenHash: string } | null> {
    if (!this.database.isConfigured || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
    const tokenHash = hashSessionToken(token);
    const { rows } = await this.database.query<UserRow>(
      `SELECT u.id, u.email, u.name, u.phone, u.role FROM user_sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
      [tokenHash],
    );
    return rows[0] ? { user: toPublicUser(rows[0]), tokenHash } : null;
  }

  private async createSession(userId: string): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    await this.database.query(
      'INSERT INTO user_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
      [hashSessionToken(token), userId, new Date(Date.now() + SESSION_TTL_MS)],
    );
    return token;
  }

  /**
   * Crea el primer superusuario desde SUPERUSER_EMAIL y SUPERUSER_PASSWORD (variables del
   * proveedor, nunca en el repositorio). Solo crea la cuenta si el email no existe: nunca
   * promociona una cuenta registrada por otra persona ni cambia su contraseña.
   */
  async ensureInitialSuperuser(): Promise<'created' | 'exists' | 'skipped'> {
    const email = String(this.config.get<string>('SUPERUSER_EMAIL') ?? '').trim().toLowerCase();
    const password = String(this.config.get<string>('SUPERUSER_PASSWORD') ?? '');
    if (!email || !password || !this.database.isConfigured) return 'skipped';
    const existing = await this.database.query<{ role: Role }>('SELECT role FROM users WHERE LOWER(email) = $1', [email]);
    if (existing.rows[0]) {
      if (existing.rows[0].role !== 'superuser') this.logger.warn('SUPERUSER_EMAIL belongs to a regular account; it was not promoted.');
      return 'exists';
    }
    await this.database.query(
      `INSERT INTO users (id, email, password_hash, name, role) VALUES ($1, $2, $3, $4, 'superuser') ON CONFLICT (LOWER(email)) DO NOTHING`,
      [randomUUID(), email, await hashPassword(password), String(this.config.get<string>('SUPERUSER_NAME') ?? 'Administración').trim() || 'Administración'],
    );
    this.logger.log('Initial superuser created from environment.');
    return 'created';
  }

  private requireDatabase(): void {
    if (!this.database.isConfigured) throw new ServiceUnavailableException('Las cuentas no están disponibles todavía.');
  }
}
