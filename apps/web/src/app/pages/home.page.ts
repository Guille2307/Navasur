import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mediaUrl } from '../media-url';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="home-hero">
      <div class="home-hero-copy">
        <small>ACEITE DE OLIVA VIRGEN EXTRA</small>
        <h1>Tu capricho<br />cotidiano.</h1>
        <p>Hay pequeños placeres que hacen extraordinario cualquier día.</p>
        <a class="button" routerLink="/catalogo">Descubre nuestros aceites</a>
      </div>
      <img [src]="mediaUrl('Recursos_web/desayuno.webp')" alt="Desayuno mediterráneo" />
    </section>

    <section id="aceites" class="section home-collection">
      <h2>Nuestros aceites</h2>
      <p class="center">Tres formas de disfrutar. Una misma pasión.</p>
      <div class="cards">
        <article>
          <img class="collection-card-image" [src]="mediaUrl('drive/producto-edicion-limitada-white.png')" alt="Botella Navasur Edición Limitada sobre fondo blanco" loading="lazy" />
          <h3>Navasur Edición Limitada</h3>
          <p>Un pequeño lujo para cualquier día.</p>
          <a class="card-link" routerLink="/producto/limitada">Ver producto</a>
        </article>
        <article>
          <img class="collection-card-image" [src]="mediaUrl('drive/producto-acero-picual-white.png')" alt="Botella aCero Picual sobre fondo blanco" loading="lazy" />
          <h3>aCero Picual</h3>
          <p>El carácter de lo extraordinario.</p>
          <a class="card-link" routerLink="/producto/acero">Ver producto</a>
        </article>
        <article>
          <img class="collection-card-image" [src]="mediaUrl('drive/garrafas-5l.png')" alt="Tres garrafas Navasur de cinco litros para formatos familiares" loading="lazy" />
          <h3>Formatos familiares</h3>
          <p>Que nunca falte lo bueno.</p>
          <a class="card-link" routerLink="/producto/familia">Ver producto</a>
        </article>
      </div>
    </section>

    <section id="origen" class="split">
      <img class="origin-photo" [src]="mediaUrl('IMG_4295 2.jpg')" alt="Panorámica de los olivares de Navasur al atardecer" loading="lazy" />
      <div>
        <h2>Todo empieza en nuestra tierra.</h2>
        <p>En Jaén, el aceite es mucho más que un ingrediente. Es una forma de entender la gastronomía, de compartir y de disfrutar de la vida.</p>
        <a class="button" routerLink="/origen">Nuestro origen</a>
      </div>
    </section>

    <section id="nicoliva" class="split nico">
      <img [src]="mediaUrl('Recursos_web/nicoliva.webp')" alt="Logotipo Nicoliva" loading="lazy" />
      <div>
        <small>EL UNIVERSO NICOLIVA</small>
        <h2>El catador más exigente.</h2>
        <p>Hay gente a la que le gusta el aceite. Y luego está Nicoliva.</p>
        <p class="note">Vídeos y retratos pendientes de producción.</p>
        <a class="button" routerLink="/nicoliva">Universo Nicoliva</a>
      </div>
    </section>

    <section id="momentos" class="section home-moments">
      <h2>La vida está para mojar pan.</h2>
      <div class="cards">
        <article>
          <a class="moment-card-link" routerLink="/recetas" [queryParams]="{ categoria: 'momentos' }">
            <img [src]="mediaUrl('drive/acero-momento-28.jpg')" alt="aCero vertiendo aceite sobre pan" loading="lazy" />
            <h3>Momentos</h3>
            <p>Pequeños placeres cotidianos.</p>
          </a>
        </article>
        <article>
          <a class="moment-card-link" routerLink="/recetas" [queryParams]="{ categoria: 'recetas' }">
            <img [src]="mediaUrl('drive/acero-recetas-32.jpg')" alt="Pan con aceite de oliva aCero" loading="lazy" />
            <h3>Recetas</h3>
            <p>Ideas sencillas para disfrutar.</p>
          </a>
        </article>
        <article>
          <a class="moment-card-link" routerLink="/recetas" [queryParams]="{ categoria: 'locuras' }">
            <img [src]="mediaUrl('drive/bodegones-3-aceites-9.jpg')" alt="Tres aceites Navasur" loading="lazy" />
            <h3>Aceite y otras locuras</h3>
            <p>Combinaciones sorprendentes.</p>
          </a>
        </article>
      </div>
    </section>

    <div class="section center home-recipes-cta">
      <a class="button" routerLink="/recetas">Descubre recetas y momentos</a>
    </div>

    <section class="section professional">
      <h2>Las cosas buenas están para compartirlas.</h2>
      <p>Distribución, tiendas especializadas y hostelería.</p>
      <a class="button button-light" routerLink="/profesional">Contactar con Navasur</a>
    </section>
  `,
})
export class HomePage {
  protected readonly mediaUrl = mediaUrl;
}
