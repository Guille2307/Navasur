import { BadRequestException, HttpException, HttpStatus, Inject, Injectable, Logger, OnApplicationBootstrap, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes, randomUUID } from 'node:crypto';
import { DatabaseService } from '../database.service.js';
import { MAILER, MailMessage, type Mailer } from '../mail/mailer.js';
import { existingAccountEmail, passwordResetEmail, verificationEmail } from '../mail/templates.js';
import { AccountTokensService, TOKEN_TTL_MS } from './account-tokens.service.js';
import { ActionThrottleService } from './action-throttle.service.js';
import { AuthenticatedUser, Role, SESSION_TTL_MS } from './auth.constants.js';
import { LoginThrottleService } from './login-throttle.service.js';
import { getDummyHash, hashPassword, verifyPassword } from './password.js';
import { hashSessionToken } from './token-hash.js';
import { LoginDto, RegisterDto } from './dto/auth.dto.js';

export { hashSessionToken };

interface UserRow { id: string; email: string; name: string; phone: string; role: Role; password_hash: string; email_verified_at: Date | null; }

export const INVALID_CREDENTIALS = 'Email o contraseña incorrectos.';
export const TOO_MANY_ATTEMPTS = 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
export const INVALID_LINK = 'El enlace no es válido o ha caducado. Pide uno nuevo.';

const USER_COLUMNS = 'id, email, name, phone, role, password_hash, email_verified_at';
export const PUBLIC_USER_COLUMNS = 'id, email, name, phone, role, email_verified_at';

export function toPublicUser(row: Pick<UserRow, 'id' | 'email' | 'name' | 'phone' | 'role' | 'email_verified_at'>): AuthenticatedUser {
  return { id: row.id, email: row.email, name: row.name, phone: row.phone ?? '', role: row.role, emailVerified: Boolean(row.email_verified_at) };
}

@Injectable()
export class AuthService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly config: ConfigService,
    private readonly throttle: LoginThrottleService,
    private readonly tokens: AccountTokensService,
    private readonly actions: ActionThrottleService,
    @Inject(MAILER) private readonly mailer: Mailer,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.ensureInitialSuperuser();
  }

  /**
   * Respuesta siempre igual exista o no el email (no revela cuentas). Si es nuevo se crea
   * sin verificar y se envía el enlace; si ya existe se avisa a su dueño por correo.
   * No abre sesión: la persona ingresa después con su contraseña.
   */
  async register(dto: RegisterDto): Promise<void> {
    this.requireDatabase();
    const passwordHash = await hashPassword(dto.password);
    const { rows } = await this.database.query<UserRow>(
      `INSERT INTO users (id, email, password_hash, name, role) VALUES ($1, $2, $3, $4, 'user')
       ON CONFLICT (LOWER(email)) DO NOTHING
       RETURNING ${USER_COLUMNS}`,
      [randomUUID(), dto.email, passwordHash, dto.name],
    );
    if (rows[0]) {
      const token = await this.tokens.issue(rows[0].id, 'verify_email');
      this.sendInBackground(verificationEmail(rows[0].email, rows[0].name, this.link('/verificar-email', token), TOKEN_TTL_MS.verify_email / 3_600_000));
    } else if (this.actions.consume(`register:${dto.email}`)) {
      this.sendInBackground(existingAccountEmail(dto.email, this.link('/ingresar')));
    }
  }

  async verifyEmail(token: string): Promise<void> {
    this.requireDatabase();
    const userId = await this.tokens.consume(token, 'verify_email');
    if (!userId) throw new BadRequestException(INVALID_LINK);
    await this.database.query('UPDATE users SET email_verified_at = COALESCE(email_verified_at, NOW()), updated_at = NOW() WHERE id = $1', [userId]);
  }

  /** Reenvía el enlace a la cuenta con sesión abierta. Limitado; la respuesta no cambia. */
  async resendVerification(user: AuthenticatedUser): Promise<void> {
    this.requireDatabase();
    if (user.emailVerified || !this.actions.consume(`verify:${user.id}`)) return;
    const token = await this.tokens.issue(user.id, 'verify_email');
    this.sendInBackground(verificationEmail(user.email, user.name, this.link('/verificar-email', token), TOKEN_TTL_MS.verify_email / 3_600_000));
  }

  /** Respuesta idéntica exista o no el email; límite de 3 correos por hora y email. */
  async requestPasswordReset(email: string): Promise<void> {
    this.requireDatabase();
    const { rows } = await this.database.query<{ id: string; email: string }>('SELECT id, email FROM users WHERE LOWER(email) = $1', [email]);
    if (!rows[0] || !this.actions.consume(`reset:${email}`)) return;
    const token = await this.tokens.issue(rows[0].id, 'reset_password');
    this.sendInBackground(passwordResetEmail(rows[0].email, this.link('/restablecer-contrasena', token), TOKEN_TTL_MS.reset_password / 60_000));
  }

  /**
   * Fija la contraseña nueva, cierra todas las sesiones, invalida cualquier otro enlace de
   * recuperación y desbloquea el login. Haber recibido el enlace prueba que el email es suyo,
   * así que también lo marca como verificado.
   */
  async resetPassword(token: string, password: string): Promise<void> {
    this.requireDatabase();
    const userId = await this.tokens.consume(token, 'reset_password');
    if (!userId) throw new BadRequestException(INVALID_LINK);
    const { rows } = await this.database.query<{ email: string }>(
      `UPDATE users SET password_hash = $1, email_verified_at = COALESCE(email_verified_at, NOW()), updated_at = NOW()
       WHERE id = $2 RETURNING email`,
      [await hashPassword(password), userId],
    );
    await this.database.query('DELETE FROM user_sessions WHERE user_id = $1', [userId]);
    await this.tokens.revokeAll(userId, 'reset_password');
    if (rows[0]) this.throttle.reset(rows[0].email.toLowerCase());
  }

  async login(dto: LoginDto): Promise<{ user: AuthenticatedUser; token: string }> {
    this.requireDatabase();
    const key = dto.email;
    if (this.throttle.isLocked(key)) throw new HttpException(TOO_MANY_ATTEMPTS, HttpStatus.TOO_MANY_REQUESTS);
    const { rows } = await this.database.query<UserRow>(
      `SELECT ${USER_COLUMNS} FROM users WHERE LOWER(email) = $1`,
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
      `SELECT u.id, u.email, u.name, u.phone, u.role, u.email_verified_at FROM user_sessions s JOIN users u ON u.id = s.user_id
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
      `INSERT INTO users (id, email, password_hash, name, role, email_verified_at) VALUES ($1, $2, $3, $4, 'superuser', NOW()) ON CONFLICT (LOWER(email)) DO NOTHING`,
      [randomUUID(), email, await hashPassword(password), String(this.config.get<string>('SUPERUSER_NAME') ?? 'Administración').trim() || 'Administración'],
    );
    this.logger.log('Initial superuser created from environment.');
    return 'created';
  }

  /** Los enlaces llevan el token en el fragmento (#token=…): no viaja al servidor ni en Referer. */
  private link(path: string, token?: string): string {
    const base = String(this.config.get<string>('PUBLIC_WEB_URL') ?? '').replace(/\/$/, '');
    return token ? `${base}${path}#token=${token}` : `${base}${path}`;
  }

  /** El envío no se espera: así el tiempo de respuesta no delata qué rama se ha seguido. */
  private sendInBackground(message: MailMessage): void {
    this.mailer.send(message).catch(() => this.logger.error(`No se pudo enviar el correo "${message.subject}".`));
  }

  private requireDatabase(): void {
    if (!this.database.isConfigured) throw new ServiceUnavailableException('Las cuentas no están disponibles todavía.');
  }
}
