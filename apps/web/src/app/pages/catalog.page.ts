import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartStore } from '../cart.store';
import { PRODUCTS } from '../catalog.data';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="catalog-intro">
      <div class="shell catalog-intro-inner">
        <div><span class="eyebrow">Tienda Navasur</span><h1>Nuestros aceites.</h1><p>Aceite de oliva virgen extra, con el carácter de nuestra tierra.</p></div>
        <img src="/assets/Recursos_web/productos.webp" alt="Aceites Navasur" />
      </div>
    </section>

    <section class="trust-strip catalog-trust">
      <div class="shell trust-grid"><div><span class="trust-icon" aria-hidden="true">◌</span><strong>Cosecha propia</strong></div><div><span class="trust-icon" aria-hidden="true">⌂</span><strong>Origen Jaén</strong></div><div><span class="trust-icon" aria-hidden="true">◯</span><strong>Calidad garantizada</strong></div><div><span class="trust-icon" aria-hidden="true">▱</span><strong>Envío gratuito en la Península</strong></div></div>
    </section>

    <section class="section shell">
      <div class="catalog-toolbar"><div><span class="eyebrow">Selección Navasur</span><h2>Cada momento tiene su aceite.</h2></div><span class="muted">Venta por cajas completas</span></div>
      <div class="catalog-list">
        @for (product of PRODUCTS; track product.slug) {
          <article class="catalog-card">
            <a class="catalog-card-image" [routerLink]="['/producto', product.slug]"><img [src]="product.image" [alt]="product.name" loading="lazy" /></a>
            <div class="catalog-card-body"><span class="eyebrow">{{ product.eyebrow }}</span><h3>{{ product.name }}</h3><p>{{ product.description }}</p><div class="option-list"><span class="option" *ngFor="let option of product.options">{{ option.label }} · {{ option.price | number:'1.2-2' }} €</span></div><div class="catalog-actions"><a class="card-link" [routerLink]="['/producto', product.slug]">Ver ficha completa <span aria-hidden="true">→</span></a><button class="button" type="button" (click)="addToCart(product.slug, product.options[0].id)">Añadir al carrito <span aria-hidden="true">→</span></button></div></div>
          </article>
        }
      </div>
    </section>
  `,
})
export class CatalogPage {
  private readonly cart = inject(CartStore);
  protected readonly PRODUCTS = PRODUCTS;

  addToCart(productSlug: string, optionId: string): void {
    this.cart.add(productSlug, optionId);
  }
}
