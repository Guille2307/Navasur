import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="recipes-hero"><div class="shell"><span class="eyebrow">Recetas y momentos</span><h1>La vida está para mojar pan.</h1><p>Pequeños placeres. Grandes momentos.</p></div></section>
    <section class="section shell"><div class="filter-row" aria-label="Filtrar contenidos"><span class="pill">Todos</span><span class="pill">Recetas</span><span class="pill">Momentos</span><span class="pill">Aceite y otras locuras</span></div><div class="recipe-grid-cards"><a class="recipe-card" routerLink="/recetas/ensalada-pasta"><img src="/assets/Recursos_web/desayuno.webp" alt="Ensalada de pasta mediterránea" /><strong>Ensalada de pasta mediterránea</strong></a><a class="recipe-card" href="#"><img src="/assets/BODEGONES 3 ACEITES-aceite Navasur-9.jpg" alt="Tostada con tomate y AOVE" /><strong>Tostada con tomate y AOVE</strong></a><a class="recipe-card" href="#"><img src="/assets/Recursos_web/productos.webp" alt="Migas tradicionales" /><strong>Migas tradicionales</strong></a><a class="recipe-card" href="#"><img src="/assets/Recursos_web/acero.webp" alt="Bacalao con AOVE" /><strong>Bacalao con AOVE y pimientos</strong></a></div></section>
  `,
})
export class RecipesPage {}
