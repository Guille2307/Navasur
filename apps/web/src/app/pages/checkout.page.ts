import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiClient } from '../api-client';
import { CartStore } from '../cart.store';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    @if (step === 'envio') {
      <section class="section narrow checkout-page">
        <p class="steps"><a routerLink="/cesta">Cesta</a> · <strong>Datos y envío</strong> · Pago y resumen</p>
        <h1>¿Dónde te enviamos tu capricho?</h1>
        <p>Compra como invitado. La dirección se enviará a la API segura para preparar el checkout.</p>
        <form class="panel checkout-form" (ngSubmit)="continueToPayment()">
          <h3>Datos de contacto</h3>
          <label>Nombre y apellidos<input type="text" name="name" autocomplete="name" [(ngModel)]="shipping.name" required /></label>
          <label>Correo electrónico<input type="email" name="email" autocomplete="email" [(ngModel)]="shipping.email" required /></label>
          <label>Teléfono<input type="tel" name="phone" autocomplete="tel" [(ngModel)]="shipping.phone" required /></label>
          <h3>Dirección de envío</h3>
          <label>Dirección<input type="text" name="address" autocomplete="street-address" [(ngModel)]="shipping.address" required /></label>
          <label>Código postal<input type="text" name="postalCode" autocomplete="postal-code" [(ngModel)]="shipping.postalCode" required /></label>
          <label>Localidad<input type="text" name="city" autocomplete="address-level2" [(ngModel)]="shipping.city" required /></label>
          <label>Provincia<input type="text" name="province" autocomplete="address-level1" [(ngModel)]="shipping.province" required /></label>
          <label>País<select name="country" [(ngModel)]="shipping.country" required><option>España (Península, pendiente de validación)</option></select></label>
          <label class="checkbox"><input type="checkbox" name="differentBilling" [(ngModel)]="shipping.differentBilling" /> Dirección de facturación diferente</label>
          @if (shipping.differentBilling) {
            <label>Nombre fiscal<input type="text" name="billingName" [(ngModel)]="shipping.billingName" required /></label>
            <label>Dirección fiscal<input type="text" name="billingAddress" [(ngModel)]="shipping.billingAddress" required /></label>
            <label>Código postal fiscal<input type="text" name="billingPostalCode" [(ngModel)]="shipping.billingPostalCode" required /></label>
            <label>Localidad fiscal<input type="text" name="billingCity" [(ngModel)]="shipping.billingCity" required /></label>
          }
          <label>Información adicional<textarea name="extra" rows="3" [(ngModel)]="shipping.extra"></textarea></label>
          <button class="button" type="submit" [disabled]="cart.count() === 0">Continuar al pago</button>
          @if (status) { <p class="form-status" role="status">{{ status }}</p> }
        </form>
      </section>
    } @else if (step === 'pago') {
      <section class="section narrow checkout-page">
        <p class="steps"><a routerLink="/cesta">Cesta</a> · <a routerLink="/envio">Datos y envío</a> · <strong>Pago y resumen</strong></p>
        <h1>Un último paso.</h1>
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
          <button class="button" type="submit" [disabled]="cart.count() === 0 || !termsAccepted || loading">{{ loading ? 'Preparando pago…' : 'Continuar a Stripe' }} <span aria-hidden="true">→</span></button>
          @if (status) { <p class="form-status" role="status">{{ status }}</p> }
        </form>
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
export class CheckoutPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiClient);
  protected readonly cart = inject(CartStore);
  protected readonly step = this.route.snapshot.url[0]?.path ?? 'envio';
  protected readonly shipping = {
    name: '', email: '', phone: '', address: '', postalCode: '', city: '', province: '', country: 'España (Península, pendiente de validación)',
    differentBilling: false, billingName: '', billingAddress: '', billingPostalCode: '', billingCity: '', extra: '',
  };
  protected paymentMethod = 'stripe';
  protected termsAccepted = false;
  protected loading = false;
  protected status = '';

  protected continueToPayment(): void {
    if (this.cart.count() === 0) {
      this.status = 'Añade al menos una caja antes de continuar.';
      return;
    }
    this.router.navigate(['/pago']);
  }

  protected startPayment(): void {
    this.loading = true;
    this.status = '';
    this.api.createCheckoutSession(this.cart.items(), this.shipping.email || undefined).subscribe({
      next: ({ url }) => window.location.assign(url),
      error: () => { this.loading = false; this.status = 'No se pudo preparar el pago. Inténtalo de nuevo en unos segundos.'; },
    });
  }
}
