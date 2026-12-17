import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { mediaUrl } from '../media-url';
import { CATEGORY_LABELS, EDITORIAL_ENTRIES, type EditorialCategory, editorialRoute } from '../recipes.data';

type RecipeCategory = 'todos' | EditorialCategory;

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
        @for (card of visibleCards(); track card.slug) {
          <article [attr.data-category]="card.category">
            <img [src]="mediaUrl(card.image)" [alt]="card.title" loading="lazy" />
            <h3>{{ card.title }}</h3>
            <a class="card-link" [routerLink]="routeFor(card)">{{ linkLabel(card.category) }}</a>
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
    return category === 'todos' ? EDITORIAL_ENTRIES : EDITORIAL_ENTRIES.filter((card) => card.category === category);
  });

  protected readonly routeFor = editorialRoute;

  protected linkLabel(category: EditorialCategory): string {
    return CATEGORY_LABELS[category].link;
  }

  protected selectCategory(category: RecipeCategory): void {
    this.category.set(category);
  }
}
