import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartStore } from '../cart.store';
import { ApiClient } from '../api-client';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="editorial-hero checkout-hero"><div class="shell"><span class="eyebrow">Compra segura</span><h1>Tu pedido, paso a paso.</h1><p>La dirección y el pago se completan en Stripe. Navasur no almacena datos de tarjeta.</p></div></section>
    <section class="section shell checkout-grid"><article><span class="eyebrow">1 · Datos y envío</span><h2>¿Dónde te enviamos tu capricho?</h2><p>Compra como invitado. Stripe recogerá los datos de entrega de forma segura.</p><label for="email">Email para recibir la confirmación</label><input id="email" type="email" autocomplete="email" [(ngModel)]="email" placeholder="tu@email.com" /><button class="button" type="button" [disabled]="cart.count() === 0 || loading" (click)="startPayment()">{{ loading ? 'Preparando pago…' : 'Continuar al pago' }} <span aria-hidden="true">→</span></button>@if (status) { <p class="form-status" role="status">{{ status }}</p> }</article><article><span class="eyebrow">2 · Pago</span><h2>Un último paso.</h2><p>El importe se calcula y valida en el servidor a partir del catálogo de Navasur. El navegador nunca decide el precio.</p><a class="button button-secondary" routerLink="/cesta">Revisar cesta <span aria-hidden="true">→</span></a></article></section>
  `,
})
export class CheckoutPage {
  private readonly api = inject(ApiClient);
  protected readonly cart = inject(CartStore);
  protected email = '';
  protected loading = false;
  protected status = '';

  startPayment(): void {
    this.loading = true;
    this.status = '';
    this.api.createCheckoutSession(this.cart.items(), this.email || undefined).subscribe({
      next: ({ url }) => window.location.assign(url),
      error: () => { this.loading = false; this.status = 'No se pudo preparar el pago. Inténtalo de nuevo en unos segundos.'; },
    });
  }
}
