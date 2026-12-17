import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { EDITORIAL_ENTRIES } from './recipes.data';
import { RecipesPage } from './pages/recipes.page';

describe('Recetas y momentos', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ providers: [provideRouter(routes)] }).compileComponents();
  });

  it('gives every card a detail page with unique slugs and content', () => {
    const slugs = EDITORIAL_ENTRIES.map((entry) => entry.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const entry of EDITORIAL_ENTRIES) {
      expect(entry.ingredients.length).toBeGreaterThan(0);
      expect(entry.steps.length).toBeGreaterThan(0);
    }
  });

  it('labels the card links by category', async () => {
    const fixture = TestBed.createComponent(RecipesPage);
    await fixture.whenStable();
    fixture.detectChanges();
    const links = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.editorial-cards article')).map((card) => ({
      category: card.getAttribute('data-category'),
      text: card.querySelector('.card-link')?.textContent?.trim(),
    }));
    expect(links).toHaveLength(EDITORIAL_ENTRIES.length);
    const expected = { recetas: 'Ver receta', momentos: 'Ver momento', locuras: 'Ver aceite y otras locuras' } as const;
    for (const link of links) {
      expect(link.text).toBe(expected[link.category as keyof typeof expected]);
    }
    expect(fixture.nativeElement.textContent).not.toContain('Contenido en preparación');
  });

  it('renders the detail page of a moment', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/recetas/placer-mojar-pan');
    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('El placer de mojar pan');
    expect(page.textContent).toContain('MOMENTOS · NAVASUR');
    expect(page.textContent).toContain('Cómo disfrutarlo');
  });

  it('keeps the original pasta salad URL and redirects unknown slugs', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/recetas/ensalada-pasta');
    expect((harness.routeNativeElement as HTMLElement).querySelector('h1')?.textContent).toContain('Ensalada de pasta mediterránea');
    await harness.navigateByUrl('/recetas/no-existe');
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
