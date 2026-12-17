import { isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiClient, CheckoutOrder, CheckoutQuote } from '../api-client';
import { Address, addressPayload, emptyAddress, isAddressValid } from '../account/account.models';
import { AddressFieldsComponent } from '../account/address-form.component';
import { AuthStore } from '../account/auth.store';
import { VerifyNoticeComponent } from '../account/verify-notice.component';
import { CartStore } from '../cart.store';
import { UiTexts } from '../ui-texts';

type Outcome = 'loading' | 'pending' | 'paid' | 'failed' | 'cancelled' | 'missing';
const POLL_INTERVAL_MS = 2_000;
const POLL_ATTEMPTS = 15;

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
      @let p = t.payment;
      <section class="section narrow checkout-page">
        <p class="steps"><a routerLink="/cesta">Cesta</a> · <a routerLink="/envio">Datos y envío</a> · <strong>Pago y resumen</strong></p>
        <h1>{{ p.title }}</h1>
        @if (unverifiedEmail(); as email) {
          <app-verify-notice [email]="email" />
        } @else {
        <p class="note">{{ p.stripeNote }}</p>
        @if (quote()?.payments?.mode === 'test') { <p class="note payment-test-note" role="note">{{ p.testMode }}</p> }
        <div class="panel summary-panel">
          <h3>{{ p.summary }}</h3>
          @if (quote(); as q) {
            <ul class="order-lines">
              @for (line of q.lines; track line.optionId) {
                <li><span>{{ line.quantity }} × {{ line.productName }} · {{ line.optionLabel }}</span><strong>{{ formatPrice(line.unitAmountCents * line.quantity) }}</strong></li>
              }
              <li><span>{{ p.shippingLine }}</span><strong>{{ p.shippingFree }}</strong></li>
            </ul>
            <p class="order-total"><span>{{ p.total }}</span><strong>{{ formatPrice(q.totalCents) }}</strong></p>
          } @else if (quoteFailed()) {
            <p class="form-status" role="status">{{ p.summaryFailed }}</p>
          } @else {
            <p class="muted">{{ p.loadingSummary }}</p>
          }
        </div>
        @if (quote()?.payments?.enabled === false) {
          <p class="form-status" role="status">{{ p.disabled }}</p>
        } @else {
        <form class="panel checkout-form" (ngSubmit)="startPayment()">
          <h3>{{ p.method }}</h3>
          <label class="checkbox"><input type="radio" name="method" value="stripe" [(ngModel)]="paymentMethod" required /> {{ p.methodStripe }}</label>
          <label class="checkbox"><input type="checkbox" name="terms" [(ngModel)]="termsAccepted" required /> {{ p.terms }}</label>
          <button class="button" type="submit" [disabled]="cart.count() === 0 || !termsAccepted || !quote() || loading()">{{ loading() ? p.preparing : p.submit }}</button>
          @if (status()) { <p class="form-status" role="status">{{ status() }}</p> }
        </form>
        }
        }
      </section>
    } @else {
      @let c = t.confirmation;
      <section class="section narrow center checkout-page confirmation-page">
        @switch (outcome()) {
          @case ('paid') { <h1>{{ c.paidTitle }}</h1> }
          @case ('failed') { <h1>{{ c.failedTitle }}</h1> }
          @case ('cancelled') { <h1>{{ c.cancelledTitle }}</h1> }
          @case ('missing') { <h1>{{ c.notFound }}</h1> }
          @default { <h1>{{ c.pendingTitle }}</h1> }
        }
        @if (order(); as o) {
          <div class="panel">
            @switch (outcome()) {
              @case ('paid') { <p>{{ c.paidText }}</p> }
              @case ('failed') { <p>{{ c.failedText }}</p> }
              @case ('cancelled') { <p>{{ c.cancelledText }}</p> }
              @default { <p role="status">{{ slow() ? c.slowText : c.pendingText }}</p> }
            }
            <p class="order-summary-line">{{ c.reference }} <strong>#{{ o.reference }}</strong> · {{ c.status }}: <span class="pill">{{ statusLabel(o.status) }}</span> · {{ c.total }}: <strong>{{ formatPrice(o.totalCents) }}</strong></p>
          </div>
        }
        @switch (outcome()) {
          @case ('failed') { <a class="button" routerLink="/pago">{{ c.retry }}</a><a class="text-link" routerLink="/cesta">{{ c.backToBasket }}</a> }
          @case ('cancelled') { <a class="button" routerLink="/cesta">{{ c.backToBasket }}</a><a class="text-link" routerLink="/catalogo">{{ c.keepShopping }}</a> }
          @default { <a class="button" [routerLink]="['/cuenta']" [queryParams]="{ seccion: 'pedidos' }">{{ c.viewOrders }}</a><a class="text-link" routerLink="/catalogo">{{ c.keepShopping }}</a> }
        }
      </section>
    }
  `,
})
export class CheckoutPage implements OnInit, OnDestroy {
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
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly quote = signal<CheckoutQuote | null>(null);
  protected readonly quoteFailed = signal(false);
  protected readonly order = signal<CheckoutOrder | null>(null);
  protected readonly outcome = signal<Outcome>('loading');
  protected readonly slow = signal(false);
  private pollTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly priceFormatter = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  /** Sin correo confirmado no se puede tramitar el pedido (la API también lo impide). */
  protected readonly unverifiedEmail = computed(() => (this.auth.checkoutBlockedByEmail() ? this.auth.user()!.email : null));

  async ngOnInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.step === 'pago') return this.loadQuote();
    if (this.step === 'confirmacion' || this.step === 'pago-cancelado') return this.loadOrder();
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

  ngOnDestroy(): void {
    if (this.pollTimer) clearTimeout(this.pollTimer);
  }

  protected formatPrice(cents: number): string { return `${this.priceFormatter.format(cents / 100)} €`; }
  protected statusLabel(status: string): string { return this.texts().orderStatus[status] ?? status; }

  private loadQuote(): void {
    if (this.cart.count() === 0) return;
    this.api.checkoutQuote(this.cart.items()).subscribe({
      next: (quote) => this.quote.set(quote),
      error: () => this.quoteFailed.set(true),
    });
  }

  /** El estado sale siempre de la API (que lo recibe del webhook firmado de Stripe), nunca de la URL. */
  private async loadOrder(): Promise<void> {
    const orderId = this.route.snapshot.queryParamMap.get('pedido') ?? '';
    if (!orderId) return this.outcome.set('missing');
    try {
      const { order } = await firstValueFrom(this.step === 'pago-cancelado' ? this.api.cancelCheckoutOrder(orderId) : this.api.checkoutOrder(orderId));
      this.showOrder(order);
      if (this.step === 'confirmacion') this.poll(orderId, 1);
    } catch {
      this.outcome.set('missing');
    }
  }

  private poll(orderId: string, attempt: number): void {
    if (this.outcome() !== 'pending') return;
    if (attempt > POLL_ATTEMPTS) return this.slow.set(true);
    this.pollTimer = setTimeout(async () => {
      try { this.showOrder((await firstValueFrom(this.api.checkoutOrder(orderId))).order); } catch { /* se reintenta */ }
      this.poll(orderId, attempt + 1);
    }, POLL_INTERVAL_MS);
  }

  private showOrder(order: CheckoutOrder): void {
    this.order.set(order);
    const outcome: Outcome = order.status === 'paid' ? 'paid'
      : order.status === 'failed' ? 'failed'
        : ['cancelled', 'expired', 'payment_session_failed'].includes(order.status) ? 'cancelled' : 'pending';
    this.outcome.set(outcome);
    // El pedido ya está pagado (o Stripe lo está confirmando): la cesta se vacía.
    if (this.step === 'confirmacion' && (order.status === 'paid' || order.status === 'processing')) this.cart.clear();
  }

  protected startPayment(): void {
    this.loading.set(true);
    this.status.set('');
    this.api.createCheckoutSession(this.cart.items()).subscribe({
      next: ({ url }) => window.location.assign(url),
      error: (error: { status?: number }) => {
        this.loading.set(false);
        if (error?.status === 403) {
          this.auth.emailVerificationRequired.set(true);
          this.auth.setUser(this.auth.user() && { ...this.auth.user()!, emailVerified: false });
        } else this.status.set(this.texts().payment.startFailed);
      },
    });
  }
}
