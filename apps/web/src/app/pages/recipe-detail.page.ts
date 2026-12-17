import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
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
          <button class="filter" type="button" [attr.aria-pressed]="favorite()" (click)="favorite.update((saved) => !saved)">{{ favorite() ? 'Favorito guardado' : 'Guardar favorito' }}</button>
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
  protected readonly shareStatus = signal('');

  private readonly slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('slug'))), { initialValue: null });
  protected readonly entry = computed(() => getEditorialEntry(this.slug()));
  protected readonly labels = computed(() => CATEGORY_LABELS[this.entry()?.category ?? 'recetas']);
  protected readonly product = computed(() => RECOMMENDED_PRODUCTS[this.entry()?.product ?? 'limitada']);
  protected readonly related = computed(() => {
    const current = this.entry();
    return current ? EDITORIAL_ENTRIES.filter((card) => card.category === current.category && card.slug !== current.slug).slice(0, 3) : [];
  });

  protected share(): void {
    this.shareStatus.set('Enlace listo para compartir.');
  }
}
