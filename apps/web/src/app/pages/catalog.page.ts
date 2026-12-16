import { Component } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PRODUCTS } from '../catalog.data';
import { mediaUrl } from '../media-url';

@Component({
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  template: `
    <section class="intro">
      <div class="shell">
        <small>TIENDA NAVASUR</small>
        <h1>Cada momento tiene su aceite.</h1>
        <p>Hay días que merecen algo especial. Y pequeños momentos que merecen convertirse en especiales.</p>
      </div>
    </section>

    <section class="section shell catalog-page-section">
      <div class="cards">
        @for (product of catalogProducts; track product.slug) {
          <article class="product-card">
            <a [routerLink]="['/producto', product.slug]">
              <img [src]="mediaUrl(product.image)" [alt]="product.name" loading="lazy" />
              <small>{{ product.eyebrow }}</small>
              <h3>{{ product.name }}</h3>
            </a>
            <p>{{ product.tagline }}</p>
            <p>Desde <strong>{{ product.options[0].price | number:'1.2-2' }} €</strong> / caja</p>
            <a class="button" [routerLink]="['/producto', product.slug]">Ver producto <span aria-hidden="true">→</span></a>
          </article>
        }
      </div>
      <p class="note center">Venta por cajas completas. Precios orientativos pendientes de confirmación.</p>
    </section>
  `,
})
export class CatalogPage {
  protected readonly catalogProducts = [PRODUCTS[1], PRODUCTS[0], PRODUCTS[2]];
  protected readonly mediaUrl = mediaUrl;
}
