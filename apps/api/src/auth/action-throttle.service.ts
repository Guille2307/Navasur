import { Injectable } from '@nestjs/common';

interface Window { count: number; start: number; }

/**
 * Límite de acciones que envían correo (reenviar verificación, recuperar contraseña) por
 * clave: como mucho MAX por WINDOW_MS. Al superarlo la API sigue respondiendo igual pero
 * no envía más correos, así no se revela nada ni se puede usar para inundar un buzón.
 * Vive en memoria, como LoginThrottleService (una réplica).
 */
@Injectable()
export class ActionThrottleService {
  static readonly MAX = 3;
  static readonly WINDOW_MS = 60 * 60 * 1000;
  private readonly windows = new Map<string, Window>();

  now: () => number = Date.now;

  /** Devuelve true si la acción está permitida y la cuenta. */
  consume(key: string): boolean {
    const now = this.now();
    const current = this.windows.get(key);
    const window = !current || now - current.start > ActionThrottleService.WINDOW_MS ? { count: 0, start: now } : current;
    if (window.count >= ActionThrottleService.MAX) return false;
    window.count += 1;
    this.windows.set(key, window);
    if (this.windows.size > 10_000) this.prune(now);
    return true;
  }

  private prune(now: number): void {
    for (const [key, window] of this.windows) if (now - window.start > ActionThrottleService.WINDOW_MS) this.windows.delete(key);
  }
}
