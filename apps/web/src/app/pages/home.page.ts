import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRODUCTS } from '../catalog.data';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="home-hero">
      <div class="shell home-hero-copy">
        <span class="eyebrow">Aceite de oliva virgen extra</span>
        <h1>Tu capricho cotidiano.</h1>
        <p>Hay pequeños placeres que hacen extraordinario cualquier día.</p>
        <a class="button" routerLink="/catalogo">Descubre nuestros aceites <span aria-hidden="true">→</span></a>
      </div>
    </section>

    <section class="trust-strip" aria-label="Ventajas de Navasur">
      <div class="shell trust-grid">
        <div><span class="trust-icon" aria-hidden="true">◌</span><strong>Cosecha propia</strong></div>
        <div><span class="trust-icon" aria-hidden="true">⌂</span><strong>Origen Jaén</strong></div>
        <div><span class="trust-icon" aria-hidden="true">◯</span><strong>Calidad garantizada</strong></div>
        <div><span class="trust-icon" aria-hidden="true">▱</span><strong>Envío gratuito en la Península</strong></div>
      </div>
    </section>

    <section class="section shell">
      <div class="section-heading"><h2>Tres formas de disfrutar. Una misma pasión.</h2></div>
      <div class="product-grid">
        @for (product of PRODUCTS; track product.slug) {
          <a class="product-card" [routerLink]="['/producto', product.slug]">
            <div class="product-card-image"><img [src]="product.image" [alt]="product.name" loading="lazy" /></div>
            <span class="eyebrow">{{ product.eyebrow }}</span>
            <h3>{{ product.name }}</h3>
            <p>{{ product.tagline }}</p>
            <span class="card-link">Descubrir <span aria-hidden="true">→</span></span>
          </a>
        }
      </div>
    </section>

    <section class="origin-feature">
      <div class="origin-feature-image"><img src="/assets/BODEGONES 3 ACEITES-aceite Navasur-9.jpg" alt="Aceite Navasur sobre pan en un paisaje mediterráneo" loading="lazy" /></div>
      <div class="origin-feature-copy">
        <span class="eyebrow">Nuestro origen</span>
        <h2>Todo empieza en nuestra tierra.</h2>
        <p>En Jaén, el aceite es mucho más que un ingrediente. Es una forma de entender la gastronomía, de compartir y de disfrutar de la vida.</p>
        <a class="button" routerLink="/origen">Conoce nuestro origen <span aria-hidden="true">→</span></a>
      </div>
    </section>

    <section class="nicoliva-feature shell">
      <img src="/assets/Recursos_web/nicoliva.webp" alt="Nicoliva" loading="lazy" />
      <div>
        <span class="eyebrow">El universo Nicoliva</span>
        <h2>El catador más exigente.</h2>
        <p>Hay gente a la que le gusta el aceite. Hay gente a la que le encanta el aceite. Y luego está Nicoliva.</p>
        <a class="button button-secondary" routerLink="/nicoliva">Entra en su universo <span aria-hidden="true">→</span></a>
      </div>
    </section>

    <section class="section shell">
      <div class="section-heading"><h2>Pequeños caprichos. Grandes sabores.</h2></div>
      <div class="moment-grid">
        <a class="moment-card" routerLink="/recetas"><img src="/assets/Recursos_web/desayuno.webp" alt="Desayuno con aceite de oliva" loading="lazy" /><span>Momentos <b aria-hidden="true">→</b></span></a>
        <a class="moment-card" routerLink="/recetas"><img src="/assets/BODEGONES 3 ACEITES-aceite Navasur-9.jpg" alt="Recetas mediterráneas con aceite" loading="lazy" /><span>Recetas <b aria-hidden="true">→</b></span></a>
        <a class="moment-card" routerLink="/recetas"><img src="/assets/Recursos_web/productos.webp" alt="Productos Navasur" loading="lazy" /><span>Aceite y otras locuras <b aria-hidden="true">→</b></span></a>
      </div>
    </section>

    <section class="professional-banner">
      <div class="shell professional-banner-inner">
        <div><span class="eyebrow">Para profesionales</span><h2>Las cosas buenas están para compartirlas.</h2></div>
        <a class="button button-light" routerLink="/profesional">Hablemos <span aria-hidden="true">→</span></a>
      </div>
    </section>
  `,
})
export class HomePage {
  protected readonly PRODUCTS = PRODUCTS;
}
