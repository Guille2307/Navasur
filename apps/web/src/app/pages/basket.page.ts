import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartStore } from '../cart.store';
import { getProduct } from '../catalog.data';

@Component({
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  template: `
    <section class="editorial-hero basket-hero"><div class="shell"><span class="eyebrow">Tu cesta</span><h1>Tus caprichos.</h1><p>Ya queda menos para disfrutar de un buen aceite.</p></div></section>
    <section class="section shell basket-panel">
      @if (cart.count() > 0) {
        <h2>{{ cart.count() }} producto(s) en tu cesta.</h2>
        <div class="basket-items">
          @for (item of cart.items(); track item.optionId) {
            @let product = productFor(item.productSlug);
            @let option = optionFor(item.productSlug, item.optionId);
            <article class="basket-item"><div><strong>{{ product.name }}</strong><span>{{ option.label }} · {{ option.price | number:'1.2-2' }} €</span></div><span>× {{ item.quantity }}</span><button type="button" (click)="remove(item.productSlug, item.optionId)">Quitar</button></article>
          }
        </div>
        <div class="basket-actions"><a class="button button-secondary" routerLink="/catalogo">Seguir comprando <span aria-hidden="true">→</span></a><a class="button" routerLink="/envio">Continuar <span aria-hidden="true">→</span></a></div>
      } @else { <h2>Todavía no tienes ningún capricho en tu cesta.</h2><p>Descubre nuestros aceites y elige tu favorito.</p><a class="button" routerLink="/catalogo">Ver nuestros aceites <span aria-hidden="true">→</span></a> }
    </section>
  `,
})
export class BasketPage {
  protected readonly cart = inject(CartStore);

  productFor(slug: string) { return getProduct(slug); }
  optionFor(slug: string, optionId: string) { return getProduct(slug).options.find((option) => option.id === optionId) ?? getProduct(slug).options[0]; }
  remove(slug: string, optionId: string): void { this.cart.remove(slug, optionId); }
}
