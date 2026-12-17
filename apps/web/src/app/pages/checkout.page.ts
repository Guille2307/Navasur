import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiClient } from '../api-client';
import { Address, addressPayload, emptyAddress, isAddressValid } from '../account/account.models';
import { AddressFieldsComponent } from '../account/address-form.component';
import { AuthStore } from '../account/auth.store';
import { VerifyNoticeComponent } from '../account/verify-notice.component';
import { CartStore } from '../cart.store';
import { UiTexts } from '../ui-texts';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, AddressFieldsComponent, VerifyNoticeComponent],
  template: `
    @let t = texts();
    @if (step === 'envio') {
      <section class="section narrow checkout-page">
        <p class="steps"><a routerLink="/cesta">Cesta</a> · <strong>Datos y envío</strong> · Pago y resumen</p>
        <h1>¿Dónde te enviamos tu capricho?</h1>
        @if (unverifiedEmail(); as email) {
          <app-verify-notice [email]="email" />
        } @else {
        <p>{{ t.checkout.intro }}</p>
        <form class="panel checkout-form" novalidate (ngSubmit)="continueToPayment()">
          <h3>{{ t.checkout.contact }}</h3>
          <label>{{ t.account.email }}<input type="email" name="email" [value]="auth.user()?.email ?? ''" readonly aria-readonly="true" /></label>
          <h3>{{ t.checkout.shipping }}</h3>
          <app-address-fields kind="shipping" [texts]="t" [(address)]="shipping" (changed)="status.set('')" />
          <label class="checkbox"><input type="checkbox" name="differentBilling" [(ngModel)]="differentBilling" /> {{ t.checkout.differentBilling }}</label>
          @if (differentBilling) {
            <h3>{{ t.account.billing }}</h3>
            <app-address-fields kind="billing" [texts]="t" [(address)]="billing" (changed)="status.set('')" />
          }
          <button class="button" type="submit" [disabled]="cart.count() === 0 || saving()">{{ saving() ? t.checkout.saving : t.checkout.continue }}</button>
          @if (status()) { <p class="form-status" role="status">{{ status() }}</p> }
        </form>
        }
      </section>
    } @else if (step === 'pago') {
      <section class="section narrow checkout-page">
        <p class="steps"><a routerLink="/cesta">Cesta</a> · <a routerLink="/envio">Datos y envío</a> · <strong>Pago y resumen</strong></p>
        <h1>Un último paso.</h1>
        @if (unverifiedEmail(); as email) {
          <app-verify-notice [email]="email" />
        } @else {
        <p class="note">El pago se realizará mediante Stripe. No introduzcas datos bancarios en esta aplicación.</p>
        <div class="panel summary-panel">
          <h3>Resumen de tu pedido</h3>
          <p>{{ cart.count() }} caja(s) preparada(s) para checkout.</p>
          <p class="note">El total definitivo, impuestos y transporte serán calculados y validados por la API.</p>
        </div>
        <form class="panel checkout-form" (ngSubmit)="startPayment()">
          <h3>Forma de pago</h3>
          <label class="checkbox"><input type="radio" name="method" value="stripe" [(ngModel)]="paymentMethod" required /> Pago seguro con Stripe</label>
          <label class="checkbox"><input type="checkbox" name="terms" [(ngModel)]="termsAccepted" required /> Acepto las condiciones de compra y la política de privacidad.</label>
          <button class="button" type="submit" [disabled]="cart.count() === 0 || !termsAccepted || loading()">{{ loading() ? 'Preparando pago…' : 'Continuar a Stripe' }}</button>
          @if (status()) { <p class="form-status" role="status">{{ status() }}</p> }
        </form>
        }
      </section>
    } @else {
      <section class="section narrow center checkout-page confirmation-page">
        <h1>Los buenos momentos están en camino.</h1>
        <div class="panel">
          <p>Gracias por confiar en Navasur.</p>
          <p class="note">La confirmación definitiva del pedido y su estado de pago deberán llegar desde la API y el webhook de Stripe.</p>
        </div>
        <a class="button" routerLink="/cuenta">Consultar mi pedido</a>
        <a class="text-link" routerLink="/catalogo">Seguir comprando</a>
      </section>
    }
  `,
})
export class CheckoutPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiClient);
  protected readonly auth = inject(AuthStore);
  protected readonly cart = inject(CartStore);
  protected readonly texts = inject(UiTexts).account;
  protected readonly step = this.route.snapshot.url[0]?.path ?? 'envio';
  protected readonly shipping = signal<Address>(emptyAddress());
  protected readonly billing = signal<Address>(emptyAddress());
  protected differentBilling = false;
  protected paymentMethod = 'stripe';
  protected termsAccepted = false;
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly status = signal('');
  /** Sin correo confirmado no se puede tramitar el pedido (la API también lo impide). */
  protected readonly unverifiedEmail = computed(() => {
    const user = this.auth.user();
    return user && !user.emailVerified ? user.email : null;
  });

  async ngOnInit(): Promise<void> {
    if (this.step !== 'envio') return;
    const user = await this.auth.ensureLoaded();
    if (!user) return;
    try {
      const { addresses } = await firstValueFrom(this.api.addresses());
      const savedShipping = addresses.find((a) => a.kind === 'shipping' && a.isDefault);
      const savedBilling = addresses.find((a) => a.kind === 'billing' && a.isDefault);
      this.shipping.set({ ...emptyAddress(), fullName: user.name, phone: user.phone, ...savedShipping });
      this.billing.set({ ...emptyAddress(), ...savedBilling });
      this.differentBilling = Boolean(savedBilling && savedShipping && (savedBilling.line1 !== savedShipping.line1 || savedBilling.fullName !== savedShipping.fullName || savedBilling.taxId));
    } catch {
      this.shipping.set({ ...emptyAddress(), fullName: user.name, phone: user.phone });
    }
    this.status.set('');
  }

  protected async continueToPayment(): Promise<void> {
    if (this.cart.count() === 0) return this.status.set('Añade al menos una caja antes de continuar.');
    if (!isAddressValid(this.shipping()) || (this.differentBilling && !isAddressValid(this.billing()))) return this.status.set(this.texts().address.invalid);
    this.saving.set(true);
    try {
      // Las direcciones quedan guardadas en la cuenta; la API las usa al crear el pedido.
      await firstValueFrom(this.api.saveAddress('shipping', addressPayload(this.shipping())));
      await firstValueFrom(this.api.saveAddress('billing', addressPayload(this.differentBilling ? this.billing() : { ...this.shipping(), taxId: this.billing().taxId })));
      await this.router.navigate(['/pago']);
    } catch {
      this.status.set(this.texts().account.saveFailed);
    } finally {
      this.saving.set(false);
    }
  }

  protected startPayment(): void {
    this.loading.set(true);
    this.status.set('');
    this.api.createCheckoutSession(this.cart.items()).subscribe({
      next: ({ url }) => window.location.assign(url),
      error: (error: { status?: number }) => {
        this.loading.set(false);
        if (error?.status === 403) this.auth.setUser(this.auth.user() && { ...this.auth.user()!, emailVerified: false });
        else this.status.set('No se pudo preparar el pago. Inténtalo de nuevo en unos segundos.');
      },
    });
  }
}
