import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="editorial-hero recipe-detail-hero"><div class="shell"><span class="eyebrow">Recetas · Navasur</span><h1>Ensalada de pasta mediterránea.</h1><p>Fresca, sencilla y con todo el sabor de las cosas buenas.</p></div></section>
    <section class="section shell recipe-detail-layout"><div><img class="recipe-detail-image" src="/assets/Recursos_web/desayuno.webp" alt="Ensalada de pasta mediterránea" /><p class="recipe-meta">20 minutos · 4 personas · Fácil</p><div class="recipe-actions"><button class="button button-secondary" type="button">♡ Guardar en favoritos</button><button class="button button-secondary" type="button">↗ Compartir</button></div></div><div class="recipe-content"><h2>Ingredientes</h2><ul><li>300 g de pasta</li><li>200 g de tomates cherry</li><li>150 g de mozzarella</li><li>80 g de aceitunas</li><li>Albahaca fresca</li><li>4 cucharadas de AOVE Navasur</li><li>Sal y pimienta</li></ul><h2>Preparación</h2><ol><li>Cuece la pasta y déjala enfriar.</li><li>Corta los tomates y la mozzarella.</li><li>Mezcla todos los ingredientes en un bol.</li><li>Añade la albahaca y aliña generosamente con AOVE Navasur.</li></ol><h3>El toque Navasur.</h3><p>Añade un último hilo de aceite justo antes de servir. El vídeo de elaboración se añadirá cuando esté validado el material audiovisual.</p></div></section>
    <section class="product-callout"><div class="shell product-callout-grid"><div><span class="eyebrow">El aceite recomendado</span><h2>Navasur Edición Limitada.</h2><a class="button" routerLink="/producto/limitada">Descubre este aceite <span aria-hidden="true">→</span></a></div><img src="/assets/Recursos_web/limitada.webp" alt="Navasur Edición Limitada" /></div></section>
  `,
})
export class RecipeDetailPage {}
