import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="editorial-hero"><div class="shell"><span class="eyebrow">Nuestro origen</span><h1>Todo empieza en nuestra tierra.</h1><p>Hay cosas que solo pueden nacer aquí.</p></div></section>
    <section class="origin-story shell section"><div class="origin-story-image"><img src="/assets/hero_navasur.jpg" alt="Paisaje de olivos de Jaén" /></div><div><span class="eyebrow">El origen de todo</span><h2>Hay cosas que solo pueden nacer aquí.</h2><p>En Jaén, el aceite de oliva forma parte de nuestra manera de entender la vida. De nuestra gastronomía, de nuestras costumbres y de nuestra forma de compartir.</p><p>Navasur nace de esa tierra, de sus olivos y de una forma de hacer las cosas basada en el cuidado, el conocimiento y el respeto por el producto.</p><a class="button" routerLink="/catalogo">Conoce nuestros aceites <span aria-hidden="true">→</span></a></div></section>
    <section class="origin-process"><div class="shell"><span class="eyebrow">Nuestra forma de hacer las cosas</span><h2>Del olivo a tu mesa, con respeto por cada paso.</h2><p>La historia, las instalaciones y los procesos de la almazara deben completarse con material corporativo validado antes de publicar.</p><a class="button button-light" routerLink="/catalogo">Descubre nuestros aceites <span aria-hidden="true">→</span></a></div></section>
  `,
})
export class OriginPage {}
