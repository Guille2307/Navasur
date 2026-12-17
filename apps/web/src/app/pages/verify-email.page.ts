import { isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiClient } from '../api-client';
import { AuthStore } from '../account/auth.store';
import { readLinkToken } from '../account/link-token';
import { UiTexts } from '../ui-texts';

type State = 'working' | 'done' | 'invalid';

/** Destino del enlace de confirmación (/verificar-email#token=…). El token se envía por POST. */
@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    @let t = texts().verify;
    <section class="section narrow auth-page">
      <h1>{{ t.title }}</h1>
      <div class="panel auth-sent" role="status">
        @switch (state()) {
          @case ('working') { <p>{{ t.working }}</p> }
          @case ('done') {
            <p>{{ t.done }}</p>
            @if (auth.isSignedIn()) { <a class="button" routerLink="/cuenta">{{ t.goAccount }}</a> }
            @else { <a class="button" routerLink="/ingresar">{{ t.signIn }}</a> }
          }
          @case ('invalid') {
            <p>{{ t.invalid }}</p>
            <a class="button" [routerLink]="auth.isSignedIn() ? '/cuenta' : '/ingresar'">{{ auth.isSignedIn() ? t.goAccount : t.signIn }}</a>
          }
        }
      </div>
    </section>
  `,
})
export class VerifyEmailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly auth = inject(AuthStore);
  protected readonly texts = inject(UiTexts).account;
  protected readonly state = signal<State>('working');

  async ngOnInit(): Promise<void> {
    if (!this.isBrowser) return;
    const token = readLinkToken(this.route.snapshot.fragment);
    history.replaceState(history.state, '', location.pathname);
    void this.auth.ensureLoaded();
    if (!token) return this.state.set('invalid');
    try {
      await firstValueFrom(this.api.verifyEmail(token));
      await this.auth.ensureLoaded();
      this.auth.markEmailVerified();
      this.state.set('done');
    } catch {
      this.state.set('invalid');
    }
  }
}
