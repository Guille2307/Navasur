import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mediaUrl } from '../media-url';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="intro">
      <div class="shell">
        <small>RECETAS · NAVASUR</small>
        <h1>Ensalada de pasta mediterránea.</h1>
        <p>Fresca, sencilla y con todo el sabor de las cosas buenas.</p>
      </div>
    </section>
    <section class="section shell recipe-detail-section">
      <div class="placeholder editorial-placeholder recipe-media">Fotografía y vídeo de receta · pendientes</div>
      <p class="recipe-meta">20 min · 4 personas · Fácil</p>
      <div class="filters recipe-actions">
        <button class="filter" type="button" [attr.aria-pressed]="favorite()" (click)="favorite.update((saved) => !saved)">{{ favorite() ? 'Favorito guardado' : 'Guardar favorito' }}</button>
        <button class="filter" type="button" (click)="share()">Compartir receta</button>
        @if (shareStatus()) { <span role="status">{{ shareStatus() }}</span> }
      </div>
      <div class="recipe-grid">
        <aside>
          <h2>Ingredientes</h2>
          @for (ingredient of ingredients; track ingredient) {
            <label class="ingredient"><input type="checkbox" /> {{ ingredient }}</label>
          }
        </aside>
        <article>
          <h2>Preparación</h2>
          <ol><li>Cuece la pasta y déjala enfriar.</li><li>Corta los tomates y la mozzarella.</li><li>Mezcla todos los ingredientes en un bol.</li><li>Añade la albahaca y aliña generosamente con AOVE Navasur.</li></ol>
          <h3>El toque Navasur.</h3>
          <p>Añade un último hilo de aceite justo antes de servir.</p>
        </article>
      </div>
    </section>
    <section class="split recipe-recommendation">
      <img class="recommended" [src]="mediaUrl('Recursos_web/limitada.webp')" alt="Navasur Edición Limitada" loading="lazy" />
      <div><small>EL ACEITE RECOMENDADO</small><h2>Navasur Edición Limitada</h2><a class="button" routerLink="/producto/limitada">Descubre este aceite</a></div>
    </section>
    <section class="section center"><a routerLink="/recetas">← Volver a recetas y momentos</a></section>
  `,
})
export class RecipeDetailPage {
  protected readonly mediaUrl = mediaUrl;
  protected readonly favorite = signal(false);
  protected readonly shareStatus = signal('');
  protected readonly ingredients = ['300 g de pasta', '200 g de tomates cherry', '150 g de mozzarella', '80 g de aceitunas', 'Albahaca fresca', '4 cucharadas de AOVE Navasur', 'Sal y pimienta'];

  protected share(): void {
    this.shareStatus.set('Enlace listo para compartir.');
  }
}
