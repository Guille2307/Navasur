import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom, map } from 'rxjs';
import { ApiClient } from '../api-client';
import { AuthStore } from '../account/auth.store';
import { UiTexts } from '../ui-texts';
import { mediaUrl } from '../media-url';
import { CATEGORY_LABELS, EDITORIAL_ENTRIES, RECOMMENDED_PRODUCTS, editorialRoute, getEditorialEntry } from '../recipes.data';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (entry(); as entry) {
      <section class="intro recipe-detail-intro">
        <div class="shell">
          <small>{{ labels().kicker }}</small>
          <h1>{{ entry.title }}.</h1>
          <p>{{ entry.subtitle }}</p>
        </div>
      </section>
      <section class="section shell recipe-detail-section">
        <img class="recipe-media recipe-photo" [src]="mediaUrl(entry.image)" [alt]="entry.title" />
        <p class="recipe-meta">{{ entry.meta.join(' · ') }}</p>
        <div class="filters recipe-actions">
          <button class="filter" type="button" [attr.aria-pressed]="favorite()" [disabled]="favoriteBusy()" (click)="toggleFavorite()">{{ favorite() ? texts().favorites.saved : texts().favorites.save }}</button>
          <button class="filter" type="button" (click)="share()">{{ labels().share }}</button>
          @if (shareStatus()) { <span role="status">{{ shareStatus() }}</span> }
        </div>
        @if (entry.intro) {
          <p class="recipe-intro">{{ entry.intro }}</p>
        }
        <div class="recipe-grid">
          <aside>
            <h2>{{ labels().ingredients }}</h2>
            <ul class="ingredient-list">
              @for (ingredient of entry.ingredients; track ingredient) {
                <li>{{ ingredient }}</li>
              }
            </ul>
          </aside>
          <article>
            <h2>{{ labels().steps }}</h2>
            <ol>
              @for (step of entry.steps; track step) {
                <li>{{ step }}</li>
              }
            </ol>
            <h3>{{ entry.tipTitle }}</h3>
            <p>{{ entry.tip }}</p>
          </article>
        </div>
      </section>
      <section class="shell recipe-recommendation">
        <img class="recommended" [src]="mediaUrl(product().image)" [alt]="product().name" loading="lazy" />
        <div><small>EL ACEITE RECOMENDADO</small><h2>{{ product().name }}</h2><a class="button" [routerLink]="'/producto/' + entry.product">Descubre este aceite</a></div>
      </section>
      @if (related().length) {
        <section class="section shell">
          <h2>También te puede gustar</h2>
          <div class="cards editorial-cards related-cards">
            @for (card of related(); track card.slug) {
              <article [attr.data-category]="card.category">
                <img [src]="mediaUrl(card.image)" [alt]="card.title" loading="lazy" />
                <h3>{{ card.title }}</h3>
                <a class="card-link" [routerLink]="routeFor(card)">{{ labels().link }}</a>
              </article>
            }
          </div>
        </section>
      }
      <section class="section center"><a class="button" routerLink="/recetas" [queryParams]="{ categoria: entry.category }">{{ labels().back }}</a></section>
    }
  `,
})
export class RecipeDetailPage {
  protected readonly mediaUrl = mediaUrl;
  protected readonly routeFor = editorialRoute;
  protected readonly favorite = signal(false);
  protected readonly favoriteBusy = signal(false);
  protected readonly shareStatus = signal('');
  protected readonly texts = inject(UiTexts).account;
  private readonly auth = inject(AuthStore);
  private readonly api = inject(ApiClient);
  private readonly router = inject(Router);
  private favoriteSlugs: Promise<string[]> | null = null;

  private readonly slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('slug'))), { initialValue: null });
  protected readonly entry = computed(() => getEditorialEntry(this.slug()));
  protected readonly labels = computed(() => CATEGORY_LABELS[this.entry()?.category ?? 'recetas']);
  protected readonly product = computed(() => RECOMMENDED_PRODUCTS[this.entry()?.product ?? 'limitada']);
  protected readonly related = computed(() => {
    const current = this.entry();
    return current ? EDITORIAL_ENTRIES.filter((card) => card.category === current.category && card.slug !== current.slug).slice(0, 3) : [];
  });

  constructor() {
    // El estado de favorito se lee de la cuenta cuando hay sesión.
    effect(() => {
      const slug = this.entry()?.slug;
      const user = this.auth.user();
      this.favorite.set(false);
      if (!slug || !user) return;
      this.favoriteSlugs ??= firstValueFrom(this.api.favoriteRecipes()).then(({ recipes }) => recipes).catch(() => []);
      void this.favoriteSlugs.then((slugs) => { if (this.entry()?.slug === slug) this.favorite.set(slugs.includes(slug)); });
    });
  }

  protected async toggleFavorite(): Promise<void> {
    const slug = this.entry()?.slug;
    if (!slug) return;
    if (!(await this.auth.ensureLoaded())) {
      await this.router.navigate(['/ingresar'], { queryParams: { volver: this.router.url } });
      return;
    }
    const next = !this.favorite();
    this.favoriteBusy.set(true);
    this.shareStatus.set('');
    try {
      await firstValueFrom(next ? this.api.addFavoriteRecipe(slug) : this.api.removeFavoriteRecipe(slug));
      this.favorite.set(next);
      this.favoriteSlugs = null;
    } catch {
      this.shareStatus.set(this.texts().favorites.failed);
    } finally {
      this.favoriteBusy.set(false);
    }
  }

  protected share(): void {
    this.shareStatus.set('Enlace listo para compartir.');
  }
}
