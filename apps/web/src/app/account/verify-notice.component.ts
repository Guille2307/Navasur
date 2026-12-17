import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiClient } from '../api-client';
import { fillText, UiTexts } from '../ui-texts';

/** Aviso para cuentas sin correo confirmado, con botón para reenviar el enlace. */
@Component({
  selector: 'app-verify-notice',
  standalone: true,
  template: `
    @let t = texts().verify;
    <div class="panel verify-notice" role="status">
      <h2>{{ t.pendingTitle }}</h2>
      <p>{{ fill(t.pendingText, { email: email() }) }}</p>
      <button class="button" type="button" [disabled]="busy() || sent()" (click)="resend()">{{ t.resend }}</button>
      @if (status()) { <p class="form-status" [class.form-error]="failed()">{{ status() }}</p> }
    </div>
  `,
})
export class VerifyNoticeComponent {
  private readonly api = inject(ApiClient);
  protected readonly texts = inject(UiTexts).account;
  readonly email = input.required<string>();
  protected readonly busy = signal(false);
  protected readonly sent = signal(false);
  protected readonly failed = signal(false);
  protected readonly status = signal('');
  protected readonly fill = fillText;

  protected async resend(): Promise<void> {
    const t = this.texts().verify;
    this.busy.set(true);
    try {
      await firstValueFrom(this.api.resendVerification());
      this.sent.set(true);
      this.failed.set(false);
      this.status.set(t.resent);
    } catch (error) {
      this.failed.set(true);
      this.status.set(error instanceof HttpErrorResponse && error.status === 429 ? this.texts().auth.tooManyAttempts : t.resendFailed);
    } finally {
      this.busy.set(false);
    }
  }
}
