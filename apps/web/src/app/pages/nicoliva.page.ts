import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="nicoliva-hero"><div class="shell nicoliva-hero-inner"><div><span class="eyebrow">Bienvenidos al universo Nicoliva</span><h1>El catador más exigente.</h1><p>Hay gente a la que le gusta el aceite. Hay gente a la que le encanta el aceite. Y luego estoy yo.</p><a class="button" href="#cine">Descubre mi universo <span aria-hidden="true">→</span></a></div><img src="/assets/Recursos_web/nicoliva.webp" alt="Nicoliva" /></div></section>
    <section id="cine" class="section shell"><div class="section-heading"><h2>Mucho cine. Mucho aceite.</h2></div><div class="video-grid"><article><div class="video-placeholder">Casablanca</div><h3>Una historia con carácter</h3><p class="muted">La galería de vídeos y reels se conectará desde el panel editorial.</p></article><article><div class="video-placeholder">Titanic</div><h3>Un capricho épico</h3><p class="muted">Pendiente de incorporar el material original aprobado.</p></article><article><div class="video-placeholder">El silencio de los olivos</div><h3>El origen de todo</h3><p class="muted">Pendiente de vídeo, retrato y logo original de Nicoliva.</p></article></div></section>
    <section class="nicoliva-rule"><div class="shell"><span class="eyebrow">Nicoliva Rules</span><h2>Más vale aceite en mano que pájaro volando.</h2><a class="button button-secondary" routerLink="/recetas">Descubre mis locuras <span aria-hidden="true">→</span></a></div></section>
  `,
})
export class NicolivaPage {}
