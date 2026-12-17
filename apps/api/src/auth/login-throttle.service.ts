import { Injectable } from '@nestjs/common';

interface Attempt { failures: number; windowStart: number; lockedUntil: number; }

/**
 * Límite de intentos fallidos por email, independiente de la IP. Se aplica igual exista
 * o no la cuenta, así que no revela si un email está registrado. Vive en memoria: con
 * varias réplicas habría que moverlo a PostgreSQL o Redis (ver docs/security.md).
 */
@Injectable()
export class LoginThrottleService {
  static readonly MAX_FAILURES = 5;
  static readonly WINDOW_MS = 15 * 60 * 1000;
  static readonly LOCK_MS = 15 * 60 * 1000;
  private readonly attempts = new Map<string, Attempt>();

  /** Reloj inyectable en tests. */
  now: () => number = Date.now;

  isLocked(key: string): boolean {
    const attempt = this.attempts.get(key);
    return Boolean(attempt && attempt.lockedUntil > this.now());
  }

  registerFailure(key: string): void {
    const now = this.now();
    const current = this.attempts.get(key);
    const attempt = !current || now - current.windowStart > LoginThrottleService.WINDOW_MS
      ? { failures: 0, windowStart: now, lockedUntil: 0 }
      : current;
    attempt.failures += 1;
    if (attempt.failures >= LoginThrottleService.MAX_FAILURES) attempt.lockedUntil = now + LoginThrottleService.LOCK_MS;
    this.attempts.set(key, attempt);
    if (this.attempts.size > 10_000) this.prune(now);
  }

  reset(key: string): void { this.attempts.delete(key); }

  private prune(now: number): void {
    for (const [key, attempt] of this.attempts) {
      if (attempt.lockedUntil < now && now - attempt.windowStart > LoginThrottleService.WINDOW_MS) this.attempts.delete(key);
    }
  }
}
