import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiClient } from '../api-client';
import { AuthStore } from '../account/auth.store';
import { readLinkToken } from '../account/link-token';
import { passwordConfirmError } from '../account/password-confirm';
import { PasswordFieldComponent } from '../account/password-field.component';
import { UiTexts } from '../ui-texts';

/** Destino del enlace de recuperación (/restablecer-contrasena#token=…). */
@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, PasswordFieldComponent],
  template: `
    @let r = texts().recovery;
    @let t = texts().auth;
    <section class="section narrow auth-page">
      <h1>{{ r.resetTitle }}</h1>
      @if (done()) {
        <div class="panel auth-sent" role="status">
          <p>{{ r.resetDone }}</p>
          <a class="button" routerLink="/ingresar">{{ r.signIn }}</a>
        </div>
      } @else if (invalid()) {
        <div class="panel auth-sent" role="alert">
          <p>{{ r.invalidLink }}</p>
          <a class="button" routerLink="/ingresar" [queryParams]="{ modo: 'recuperar' }">{{ r.requestNew }}</a>
        </div>
      } @else {
        <p>{{ r.resetIntro }}</p>
        <form class="panel checkout-form auth-form" novalidate (ngSubmit)="save()">
          <app-password-field inputId="reset-password" [label]="r.newPassword" autocomplete="new-password" [minlength]="10" describedBy="password-hint" [(value)]="password" />
          <p id="password-hint" class="note">{{ t.passwordHint }}</p>
          <app-password-field inputId="reset-password-repeat" name="repeat" [label]="r.repeatPassword" autocomplete="new-password"
            [invalid]="confirmMismatch()" [(value)]="repeat" />
          <button class="button" type="submit" [disabled]="busy()">{{ busy() ? t.working : r.resetSubmit }}</button>
          @if (error()) { <p class="form-status form-error" role="alert">{{ error() }}</p> }
        </form>
      }
    </section>
  `,
})
export class ResetPasswordPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiClient);
  private readonly auth = inject(AuthStore);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly texts = inject(UiTexts).account;
  protected readonly busy = signal(false);
  protected readonly done = signal(false);
  protected readonly invalid = signal(false);
  protected readonly error = signal('');
  protected password = '';
  protected repeat = '';
  protected readonly confirmMismatch = signal(false);
  private token: string | null = null;

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.token = readLinkToken(this.route.snapshot.fragment);
    history.replaceState(history.state, '', location.pathname);
    if (!this.token) this.invalid.set(true);
  }

  protected async save(): Promise<void> {
    if (this.password.length < 10) return this.error.set(this.texts().auth.passwordTooShort);
    const confirmError = passwordConfirmError(this.password, this.repeat, this.texts().auth);
    this.confirmMismatch.set(!!confirmError);
    if (confirmError) return this.error.set(confirmError);
    this.busy.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.api.resetPassword(this.token!, this.password));
      this.password = this.repeat = '';
      // La API ha cerrado todas las sesiones, también la de este navegador.
      this.auth.setUser(null);
      this.done.set(true);
    } catch (error) {
      const status = error instanceof HttpErrorResponse ? error.status : 0;
      if (status === 400) this.invalid.set(true);
      else this.error.set(status === 429 ? this.texts().auth.tooManyAttempts : this.texts().auth.unavailable);
    } finally {
      this.busy.set(false);
    }
  }
}
