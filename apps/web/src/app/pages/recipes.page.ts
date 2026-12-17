import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { mediaUrl } from '../media-url';

type RecipeCategory = 'todos' | 'recetas' | 'momentos' | 'locuras';
interface EditorialCard {
  title: string;
  category: Exclude<RecipeCategory, 'todos'>;
  image?: string;
  route?: string;
}

const EDITORIAL_CARDS: EditorialCard[] = [
  { title: 'Ensalada de pasta mediterránea', category: 'recetas', image: 'recipes/ensalada-pasta-mediterranea.png', route: '/recetas/ensalada-pasta' },
  { title: 'Ensalada de tomate', category: 'recetas', image: 'recipes/ensalada-tomate.png' },
  { title: 'Migas tradicionales', category: 'recetas', image: 'recipes/migas-tradicionales.png' },
  { title: 'Salmorejo', category: 'recetas', image: 'recipes/salmorejo.png' },
  { title: 'Hummus casero', category: 'recetas', image: 'recipes/hummus-casero.png' },
  { title: 'Burrata con tomate', category: 'recetas', image: 'recipes/burrata-con-tomate.png' },
  { title: 'El desayuno perfecto', category: 'momentos', image: 'Recursos_web/desayuno.webp' },
  { title: 'El placer de mojar pan', category: 'momentos', image: 'recipes/placer-mojar-pan.png' },
  { title: 'Un aperitivo improvisado', category: 'momentos', image: 'recipes/aperitivo-improvisado.png' },
  { title: 'Helado de vainilla y AOVE', category: 'locuras', image: 'recipes/helado-vainilla-aove.png' },
  { title: 'Chocolate negro y AOVE', category: 'locuras', image: 'recipes/chocolate-negro-aove.png' },
  { title: 'AOVE y sal negra del Himalaya', category: 'locuras', image: 'recipes/aove-sal-negra.png' },
];

const RECIPE_CATEGORIES: RecipeCategory[] = ['todos', 'recetas', 'momentos', 'locuras'];

function initialCategory(value: string | null): RecipeCategory {
  return RECIPE_CATEGORIES.includes(value as RecipeCategory) ? (value as RecipeCategory) : 'todos';
}

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="intro">
      <div class="shell">
        <small>RECETAS Y MOMENTOS</small>
        <h1>La vida está para mojar pan.</h1>
        <p>Pequeños placeres. Grandes momentos.</p>
      </div>
    </section>
    <section class="section shell">
      <div class="filters" aria-label="Filtrar contenidos">
        @for (option of filterOptions; track option.value) {
          <button class="filter" type="button" [attr.aria-pressed]="category() === option.value" [class.is-active]="category() === option.value" (click)="selectCategory(option.value)">{{ option.label }}</button>
        }
      </div>
      <div class="cards editorial-cards">
        @for (card of visibleCards(); track card.title) {
          <article [attr.data-category]="card.category">
            @if (card.image) {
              <img [src]="mediaUrl(card.image)" [alt]="card.title" loading="lazy" />
            } @else {
              <div class="placeholder editorial-placeholder">Fotografía pendiente</div>
            }
            <h3>{{ card.title }}</h3>
            @if (card.route) {
              <a class="card-link" [routerLink]="card.route">Ver receta</a>
            } @else {
              <small>Contenido en preparación</small>
            }
          </article>
        }
      </div>
    </section>
  `,
})
export class RecipesPage {
  protected readonly mediaUrl = mediaUrl;
  protected readonly category = signal<RecipeCategory>(initialCategory(inject(ActivatedRoute).snapshot.queryParamMap.get('categoria')));
  protected readonly filterOptions: { value: RecipeCategory; label: string }[] = [
    { value: 'todos', label: 'Todos' },
    { value: 'recetas', label: 'Recetas' },
    { value: 'momentos', label: 'Momentos' },
    { value: 'locuras', label: 'Aceite y otras locuras' },
  ];
  protected readonly visibleCards = computed(() => {
    const category = this.category();
    return category === 'todos' ? EDITORIAL_CARDS : EDITORIAL_CARDS.filter((card) => card.category === category);
  });

  protected selectCategory(category: RecipeCategory): void {
    this.category.set(category);
  }
}
