import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../account/auth.store';
import { CartStore } from '../cart.store';
import { UiTexts } from '../ui-texts';
import { getProduct } from '../catalog.data';
import { mediaUrl } from '../media-url';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="section basket-page">
      <div class="shell basket-page-content">
        <h1>Tus caprichos.</h1>
        <p>Ya queda menos para disfrutar de un buen aceite.</p>
      @if (cart.count() > 0) {
        <div class="basket-items">
          @for (item of cart.items(); track item.optionId) {
            @let product = productFor(item.productSlug);
            @let option = optionFor(item.productSlug, item.optionId);
            <article class="basket-row">
              <img [src]="mediaUrl(product.image)" [alt]="product.name" width="80" height="100" />
              <div class="basket-item-details"><strong>{{ product.name }}</strong><span>{{ option.label }}</span></div>
              <label class="basket-quantity">Cajas <input type="number" min="1" max="20" [value]="item.quantity" (input)="updateQuantity(item.productSlug, item.optionId, $any($event.target).value)" /></label>
              <strong class="basket-item-total">{{ formatPrice(itemTotal(option.price, item.quantity)) }}</strong>
              <button class="basket-remove" type="button" (click)="remove(item.productSlug, item.optionId)">Eliminar</button>
            </article>
          }
          <p class="basket-subtotal">Subtotal: <strong>{{ formatPrice(subtotal()) }}</strong></p>
        </div>
        <div class="basket-checkout">
          <p class="note">El envío y el total definitivo se calcularán y validarán al tramitar el pedido.</p>
          @if (!auth.isSignedIn()) { <p class="note">{{ texts().basket.signInRequired }}</p> }
          <a class="button" routerLink="/envio">Tramitar pedido</a>
        </div>
      } @else {
        <p class="basket-empty">Todavía no tienes ningún capricho en tu cesta.</p>
      }
      <p class="basket-continue"><a class="button button-secondary" routerLink="/catalogo">Seguir comprando</a></p>
      </div>
    </section>
  `,
})
export class BasketPage {
  protected readonly cart = inject(CartStore);
  protected readonly auth = inject(AuthStore);
  protected readonly texts = inject(UiTexts).account;
  protected readonly mediaUrl = mediaUrl;
  private readonly numberFormatter = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  productFor(slug: string) { return getProduct(slug); }
  optionFor(slug: string, optionId: string) { return getProduct(slug).options.find((option) => option.id === optionId) ?? getProduct(slug).options[0]; }
  remove(slug: string, optionId: string): void { this.cart.remove(slug, optionId); }
  updateQuantity(slug: string, optionId: string, quantity: number): void { this.cart.updateQuantity(slug, optionId, quantity); }
  itemTotal(price: number, quantity: number): number { return price * quantity; }
  formatPrice(price: number): string { return `${this.numberFormatter.format(price)} €`; }
  subtotal(): number { return this.cart.items().reduce((total, item) => total + this.itemTotal(this.optionFor(item.productSlug, item.optionId).price, item.quantity), 0); }
}
