import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { safeReturnUrl } from '../account/account.models';
import { AuthStore } from '../account/auth.store';
import { UiTexts } from '../ui-texts';

type Mode = 'ingresar' | 'registro';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    @let t = texts().auth;
    <section class="section narrow auth-page">
      <span class="eyebrow">{{ t.eyebrow }}</span>
      <h1>{{ t.title }}</h1>
      <p>{{ introText() }}</p>

      <div class="auth-tabs" role="tablist" [attr.aria-label]="t.eyebrow">
        <button id="tab-ingresar" class="filter" type="button" role="tab" aria-controls="panel-ingresar"
          [class.is-active]="mode() === 'ingresar'" [attr.aria-selected]="mode() === 'ingresar'" [attr.tabindex]="mode() === 'ingresar' ? 0 : -1"
          (click)="setMode('ingresar')" (keydown)="handleTabKey($event)">{{ t.tabSignIn }}</button>
        <button id="tab-registro" class="filter" type="button" role="tab" aria-controls="panel-registro"
          [class.is-active]="mode() === 'registro'" [attr.aria-selected]="mode() === 'registro'" [attr.tabindex]="mode() === 'registro' ? 0 : -1"
          (click)="setMode('registro')" (keydown)="handleTabKey($event)">{{ t.tabRegister }}</button>
      </div>

      @if (mode() === 'ingresar') {
        <form id="panel-ingresar" class="panel checkout-form auth-form" role="tabpanel" aria-labelledby="tab-ingresar" novalidate (ngSubmit)="signIn()">
          <label>{{ t.email }}<input type="email" name="email" autocomplete="email" inputmode="email" maxlength="254" [(ngModel)]="email" required /></label>
          <label>{{ t.password }}<input type="password" name="password" autocomplete="current-password" maxlength="128" [(ngModel)]="password" required /></label>
          <button class="button" type="submit" [disabled]="busy()">{{ busy() ? t.working : t.submitSignIn }}</button>
          @if (error()) { <p class="form-status form-error" role="alert">{{ error() }}</p> }
        </form>
      } @else {
        <form id="panel-registro" class="panel checkout-form auth-form" role="tabpanel" aria-labelledby="tab-registro" novalidate (ngSubmit)="register()">
          <label>{{ t.name }}<input type="text" name="name" autocomplete="given-name" maxlength="80" [(ngModel)]="name" required /></label>
          <label>{{ t.email }}<input type="email" name="email" autocomplete="email" inputmode="email" maxlength="254" [(ngModel)]="email" required /></label>
          <label>{{ t.password }}<input type="password" name="password" autocomplete="new-password" minlength="10" maxlength="128" aria-describedby="password-hint" [(ngModel)]="password" required /></label>
          <p id="password-hint" class="note">{{ t.passwordHint }}</p>
          <button class="button" type="submit" [disabled]="busy()">{{ busy() ? t.working : t.submitRegister }}</button>
          @if (error()) { <p class="form-status form-error" role="alert">{{ error() }}</p> }
        </form>
      }
    </section>
  `,
})
export class SignInPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthStore);
  protected readonly texts = inject(UiTexts).account;

  protected readonly mode = signal<Mode>(this.route.snapshot.queryParamMap.get('modo') === 'registro' ? 'registro' : 'ingresar');
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  private readonly returnUrl = safeReturnUrl(this.route.snapshot.queryParamMap.get('volver'));
  protected readonly introText = computed(() => {
    const t = this.texts().auth;
    if (this.returnUrl.startsWith('/envio') || this.returnUrl.startsWith('/pago')) return t.checkoutIntro;
    if (this.returnUrl.startsWith('/recetas/')) return t.favoriteIntro;
    return t.intro;
  });
  protected name = '';
  protected email = '';
  protected password = '';

  async ngOnInit(): Promise<void> {
    if (await this.auth.ensureLoaded()) void this.router.navigateByUrl(this.returnUrl, { replaceUrl: true });
  }

  protected setMode(mode: Mode): void {
    this.mode.set(mode);
    this.error.set('');
  }

  protected handleTabKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next: Mode = this.mode() === 'ingresar' ? 'registro' : 'ingresar';
    this.setMode(next);
    (event.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>(`#tab-${next}`)?.focus();
  }

  protected async signIn(): Promise<void> {
    const t = this.texts().auth;
    const email = this.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return this.error.set(t.emailInvalid);
    if (!this.password) return this.error.set(t.passwordRequired);
    await this.submit(() => this.auth.login(email, this.password));
  }

  protected async register(): Promise<void> {
    const t = this.texts().auth;
    const email = this.email.trim();
    if (!this.name.trim()) return this.error.set(t.nameRequired);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return this.error.set(t.emailInvalid);
    if (this.password.length < 10) return this.error.set(t.passwordTooShort);
    await this.submit(() => this.auth.register(this.name.trim(), email, this.password));
  }

  private async submit(action: () => Promise<unknown>): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
      this.password = '';
      await this.router.navigateByUrl(this.returnUrl, { replaceUrl: true });
    } catch (error) {
      this.error.set(this.messageFor(error));
    } finally {
      this.busy.set(false);
    }
  }

  private messageFor(error: unknown): string {
    const t = this.texts().auth;
    const status = error instanceof HttpErrorResponse ? error.status : 0;
    if (status === 401) return t.invalidCredentials;
    if (status === 409) return t.registrationFailed;
    if (status === 429) return t.tooManyAttempts;
    if (status === 400) return t.invalidData;
    return t.unavailable;
  }
}
