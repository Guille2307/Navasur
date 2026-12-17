import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mediaUrl } from '../media-url';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="intro">
      <div class="shell">
        <small>NUESTRO ORIGEN</small>
        <h1>Todo empieza en nuestra tierra.</h1>
        <p>Hay cosas que solo pueden nacer aquí.</p>
      </div>
    </section>
    <section class="split origin-split">
      <img class="origin-photo" [src]="mediaUrl('IMG_4295 2.jpg')" alt="Panorámica de los olivares de Navasur al atardecer" loading="lazy" />
      <div>
        <h2>El origen de todo.</h2>
        <p>En Jaén, el aceite de oliva forma parte de nuestra manera de entender la vida. De nuestra gastronomía, de nuestras costumbres y de nuestra forma de compartir.</p>
        <p>La tierra, el olivo, el clima y el tiempo. Cada uno aporta algo diferente al carácter de nuestros aceites.</p>
      </div>
    </section>
    <section class="section origin-process-section">
      <h2>Del olivo a tu mesa.</h2>
      <video
        class="origin-video"
        [src]="mediaUrl('navasur-v1.mp4')"
        controls
        preload="metadata"
        playsinline
        aria-label="Vídeo corporativo de Navasur: del olivo a tu mesa."
      >
        Tu navegador no admite la reproducción de vídeo.
      </video>
      <p class="center">Detrás de cada botella hay una historia de trabajo, conocimiento y respeto por el producto.</p>
      <div class="center"><a class="button" routerLink="/catalogo">Conoce nuestros aceites</a></div>
    </section>
  `,
})
export class OriginPage {
  protected readonly mediaUrl = mediaUrl;
}
