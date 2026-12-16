import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="editorial-hero"><div class="shell"><span class="eyebrow">Nuestro origen</span><h1>Todo empieza en nuestra tierra.</h1><p>Hay cosas que solo pueden nacer aquí.</p></div></section>
    <section class="origin-story shell section"><div class="origin-story-image"><img src="/assets/Recursos_web/productos.webp" alt="Aceites Navasur de nuestra tierra" /></div><div><span class="eyebrow">El origen de todo</span><h2>La tierra, el olivo, el clima y el tiempo.</h2><p>En Jaén, el aceite de oliva forma parte de nuestra manera de entender la vida. De nuestra gastronomía, de nuestras costumbres y de nuestra forma de compartir.</p><p>Navasur nace de esa cultura y de la pasión por hacer un buen aceite.</p><a class="button" routerLink="/catalogo">Conoce nuestros aceites <span aria-hidden="true">→</span></a></div></section>
    <section class="origin-process"><div class="shell"><span class="eyebrow">Del olivo a tu mesa</span><h2>Detrás de cada botella hay una historia.</h2><p>Una historia de trabajo, conocimiento y respeto por el producto.</p></div></section>
  `,
})
export class OriginPage {}
