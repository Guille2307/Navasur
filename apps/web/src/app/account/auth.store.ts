import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiClient } from '../api-client';
import { AccountUser } from './account.models';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly api = inject(ApiClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private loading: Promise<AccountUser | null> | null = null;

  readonly user = signal<AccountUser | null>(null);
  readonly loaded = signal(false);
  readonly isSignedIn = computed(() => this.user() !== null);
  readonly isSuperuser = computed(() => this.user()?.role === 'superuser');
  /**
   * Si la API exige email confirmado para comprar (por defecto sí). Solo es false mientras dure el
   * parche temporal EMAIL_VERIFICATION_REQUIRED=false de development; la API sigue decidiendo.
   */
  readonly emailVerificationRequired = signal(true);
  /** Sin email confirmado y con la verificación exigida: no puede tramitar pedidos. */
  readonly checkoutBlockedByEmail = computed(() => {
    const user = this.user();
    return !!user && !user.emailVerified && this.emailVerificationRequired();
  });

  /** Consulta la sesión una vez (solo en el navegador; la cookie no viaja al render del servidor). */
  ensureLoaded(): Promise<AccountUser | null> {
    if (!this.isBrowser) return Promise.resolve(null);
    if (this.loaded()) return Promise.resolve(this.user());
    this.loading ??= firstValueFrom(this.api.me())
      .then(({ user, emailVerificationRequired }) => { this.emailVerificationRequired.set(emailVerificationRequired !== false); return user; })
      .catch(() => null)
      .then((user) => { this.user.set(user); this.loaded.set(true); this.loading = null; return user; });
    return this.loading;
  }

  async login(email: string, password: string): Promise<AccountUser> {
    const { user } = await firstValueFrom(this.api.login(email, password));
    this.setUser(user);
    return user;
  }

  /** El registro no abre sesión: la cuenta se confirma por correo y luego se ingresa. */
  async register(name: string, email: string, password: string): Promise<void> {
    await firstValueFrom(this.api.register(name, email, password));
  }

  /** Tras confirmar el correo, refresca el usuario si hay sesión abierta. */
  markEmailVerified(): void {
    const user = this.user();
    if (user) this.user.set({ ...user, emailVerified: true });
  }

  async logout(): Promise<void> {
    try { await firstValueFrom(this.api.logout()); } finally { this.setUser(null); }
  }

  setUser(user: AccountUser | null): void {
    this.user.set(user);
    this.loaded.set(true);
  }
}

/** Exige sesión; si no la hay, lleva a /ingresar y vuelve después a la página pedida. */
export const requireSignedIn: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthStore);
  const router = inject(Router);
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;
  const user = await auth.ensureLoaded();
  return user ? true : router.createUrlTree(['/ingresar'], { queryParams: { volver: state.url } });
};
