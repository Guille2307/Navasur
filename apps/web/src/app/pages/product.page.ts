import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CartStore } from '../cart.store';
import { getProduct, Product } from '../catalog.data';
import { mediaUrl } from '../media-url';

@Component({
  standalone: true,
  imports: [DecimalPipe, FormsModule, RouterLink],
  template: `
    <section class="product-detail shell section">
      <a class="breadcrumb" routerLink="/catalogo">Nuestros aceites <span aria-hidden="true">/</span> {{ product.shortTitle }}</a>
      <div class="product-detail-grid">
        <div class="product-gallery"><div class="product-main-image"><img [src]="mediaUrl(product.image)" [alt]="product.name" /></div><div class="gallery-note">Fotografía de producto · Navasur</div></div>
        <div class="product-summary"><span class="eyebrow">{{ product.eyebrow }}</span><h1>{{ product.name }}</h1><h2>{{ product.tagline }}</h2><p class="lead">{{ product.description }}</p><div class="detail-pills">@for (detail of product.details; track detail) { <span class="pill">{{ detail }}</span> }</div><div class="purchase-box"><label for="format">Elige tu formato</label><select id="format" [(ngModel)]="selectedOption">@for (option of product.options; track option.label; let i = $index) { <option [ngValue]="i">{{ option.label }} · {{ option.price | number:'1.2-2' }} €</option> }</select><div class="price-row"><div><strong>{{ product.options[selectedOption].price | number:'1.2-2' }} €</strong><small>{{ product.options[selectedOption].unitPrice }}</small></div><label class="quantity">Cantidad <input type="number" min="1" max="99" [(ngModel)]="quantity" /></label></div><button class="button" type="button" (click)="addToCart()">Añadir al carrito <span aria-hidden="true">→</span></button>@if (status) { <p class="form-status" role="status">{{ status }}</p> }</div><p class="muted">{{ product.shippingNote }}</p></div>
      </div>
    </section>
    <section class="section product-information">
      <div class="shell product-information-grid">
        <div>
          <span class="eyebrow">La historia de este aceite</span>
          <h2>{{ product.story }}</h2>
          <p class="muted">Datos comerciales, precios, stock y condiciones de envío quedan sujetos a validación antes de la publicación definitiva.</p>
        </div>
        <div class="product-specs">
          <h3>Ficha del producto</h3>
          <dl aria-label="Ficha técnica">
            @for (spec of product.specs; track spec.label) {
              <div class="product-spec-row"><dt>{{ spec.label }}</dt><dd>{{ spec.value }}</dd></div>
            }
          </dl>
        </div>
      </div>
    </section>
    <section class="product-callout"><div class="shell product-callout-grid"><div><span class="eyebrow">Ideal para</span><h2>{{ product.idealFor }}</h2></div><img [src]="mediaUrl('BODEGONES 3 ACEITES-aceite Navasur-9.jpg')" alt="Pan y aceite de oliva" loading="lazy" /></div></section>
    <section class="section shell"><div class="section-heading"><h2>También te puede interesar</h2></div><div class="product-grid">@for (related of relatedProducts; track related.slug) { <a class="product-card" [routerLink]="['/producto', related.slug]"><div class="product-card-image"><img [src]="mediaUrl(related.image)" [alt]="related.name" loading="lazy" /></div><h3>{{ related.name }}</h3><p>{{ related.tagline }}</p><span class="card-link">Descubrir <span aria-hidden="true">→</span></span></a> }</div></section>
  `,
})
export class ProductPage {
  private readonly route = inject(ActivatedRoute);
  private readonly cart = inject(CartStore);
  protected readonly product: Product = getProduct(this.route.snapshot.paramMap.get('slug'));
  protected readonly relatedProducts = [getProduct('limitada'), getProduct('acero'), getProduct('familia')].filter((product) => product.slug !== this.product.slug);
  protected selectedOption = 0;
  protected quantity = 1;
  protected status = '';
  protected readonly mediaUrl = mediaUrl;

  addToCart(): void {
    this.cart.add(this.product.slug, this.product.options[this.selectedOption].id, this.quantity);
    this.status = 'Añadido a tu cesta.';
  }
}
