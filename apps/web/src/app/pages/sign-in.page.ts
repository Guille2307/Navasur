import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { safeReturnUrl } from '../account/account.models';
import { AuthStore } from '../account/auth.store';
import { passwordConfirmError } from '../account/password-confirm';
import { PasswordFieldComponent } from '../account/password-field.component';
import { ApiClient } from '../api-client';
import { firstValueFrom } from 'rxjs';
import { fillText, UiTexts } from '../ui-texts';

type Mode = 'ingresar' | 'registro' | 'recuperar';
type Sent = 'registro' | 'recuperar' | null;

@Component({
  standalone: true,
  imports: [FormsModule, PasswordFieldComponent],
  template: `
    @let t = texts().auth;
    <section class="section narrow auth-page">
      @if (sent(); as kind) {
        <span class="eyebrow">{{ t.eyebrow }}</span>
        <h1>{{ kind === 'registro' ? t.registeredTitle : texts().recovery.sentTitle }}</h1>
        <div class="panel auth-sent" role="status">
          <p>{{ fill(kind === 'registro' ? t.registeredText : texts().recovery.sentText, { email: sentTo() }) }}</p>
          <button class="button" type="button" (click)="setMode('ingresar')">{{ t.registeredBack }}</button>
        </div>
      } @else if (mode() === 'recuperar') {
        @let r = texts().recovery;
        <span class="eyebrow">{{ t.eyebrow }}</span>
        <h1>{{ r.title }}</h1>
        <p>{{ r.intro }}</p>
        <form class="panel checkout-form auth-form" novalidate (ngSubmit)="requestReset()">
          <label>{{ t.email }}<input type="email" name="email" autocomplete="email" inputmode="email" maxlength="254" [(ngModel)]="email" required /></label>
          <button class="button" type="submit" [disabled]="busy()">{{ busy() ? t.working : r.submit }}</button>
          @if (error()) { <p class="form-status form-error" role="alert">{{ error() }}</p> }
        </form>
        <button class="button button-secondary auth-back" type="button" (click)="setMode('ingresar')">{{ r.back }}</button>
      } @else {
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
          <app-password-field inputId="signin-password" [label]="t.password" autocomplete="current-password" [(value)]="password" />
          <button class="button" type="submit" [disabled]="busy()">{{ busy() ? t.working : t.submitSignIn }}</button>
          <button class="auth-forgot" type="button" (click)="setMode('recuperar')">{{ t.forgotLink }}</button>
          @if (error()) { <p class="form-status form-error" role="alert">{{ error() }}</p> }
        </form>
      } @else {
        <form id="panel-registro" class="panel checkout-form auth-form" role="tabpanel" aria-labelledby="tab-registro" novalidate (ngSubmit)="register()">
          <label>{{ t.name }}<input type="text" name="name" autocomplete="given-name" maxlength="80" [(ngModel)]="name" required /></label>
          <label>{{ t.email }}<input type="email" name="email" autocomplete="email" inputmode="email" maxlength="254" [(ngModel)]="email" required /></label>
          <app-password-field inputId="register-password" [label]="t.password" autocomplete="new-password" [minlength]="10" describedBy="password-hint" [(value)]="password" />
          <p id="password-hint" class="note">{{ t.passwordHint }}</p>
          <app-password-field inputId="register-password-confirm" name="passwordConfirm" [label]="t.passwordConfirm" autocomplete="new-password"
            [invalid]="confirmMismatch()" [(value)]="passwordConfirm" />
          <button class="button" type="submit" [disabled]="busy()">{{ busy() ? t.working : t.submitRegister }}</button>
          @if (error()) { <p class="form-status form-error" role="alert">{{ error() }}</p> }
        </form>
      }
      }
    </section>
  `,
})
export class SignInPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthStore);
  private readonly api = inject(ApiClient);
  protected readonly texts = inject(UiTexts).account;

  protected readonly mode = signal<Mode>(this.initialMode());
  protected readonly sent = signal<Sent>(null);
  protected readonly sentTo = signal('');
  protected readonly fill = fillText;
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
  /** Solo se comprueba en el navegador; a la API no se envía, la API sigue validando la contraseña. */
  protected passwordConfirm = '';
  protected readonly confirmMismatch = signal(false);

  async ngOnInit(): Promise<void> {
    if (await this.auth.ensureLoaded()) void this.router.navigateByUrl(this.returnUrl, { replaceUrl: true });
  }

  private initialMode(): Mode {
    const mode = this.route.snapshot.queryParamMap.get('modo');
    return mode === 'registro' || mode === 'recuperar' ? mode : 'ingresar';
  }

  protected setMode(mode: Mode): void {
    this.mode.set(mode);
    this.sent.set(null);
    this.error.set('');
    this.passwordConfirm = '';
    this.confirmMismatch.set(false);
  }

  protected handleTabKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next: Mode = this.mode() === 'registro' ? 'ingresar' : 'registro';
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
    const confirmError = passwordConfirmError(this.password, this.passwordConfirm, t);
    this.confirmMismatch.set(!!confirmError);
    if (confirmError) return this.error.set(confirmError);
    await this.submit(() => this.auth.register(this.name.trim(), email, this.password), 'registro', email);
  }

  protected async requestReset(): Promise<void> {
    const email = this.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return this.error.set(this.texts().auth.emailInvalid);
    await this.submit(() => firstValueFrom(this.api.forgotPassword(email)), 'recuperar', email);
  }

  /** Sin «sent», al terminar vuelve a la página pedida; con él, muestra el aviso de revisar el correo. */
  private async submit(action: () => Promise<unknown>, sent: Sent = null, email = ''): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
      this.password = this.passwordConfirm = '';
      if (sent) {
        this.sentTo.set(email);
        this.sent.set(sent);
        return;
      }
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
    if (status === 429) return t.tooManyAttempts;
    if (status === 400) return t.invalidData;
    return t.unavailable;
  }
}
