import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mediaUrl } from '../media-url';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero nicoliva-page-hero">
      <div>
        <small>UNIVERSO NICOLIVA</small>
        <h1>El catador más exigente.</h1>
        <p>Hay gente a la que le gusta el aceite. Hay gente a la que le encanta el aceite. Y luego estoy yo.</p>
        <a class="button" href="#cine">Descubre mi universo</a>
      </div>
      <img class="nico-logo" [src]="mediaUrl('Recursos_web/nicoliva.webp')" alt="Logotipo original Nicoliva" />
    </section>
    <section class="section shell" id="cine">
      <h2>Mucho cine. Mucho aceite.</h2>
      <div class="cards nicoliva-film-cards">
        <article><div class="placeholder editorial-placeholder">Vídeo pendiente</div><h3>Casablanca</h3></article>
        <article><div class="placeholder editorial-placeholder">Vídeo pendiente</div><h3>Titanic</h3></article>
        <article><div class="placeholder editorial-placeholder">Vídeo pendiente</div><h3>El silencio de los olivos</h3></article>
      </div>
    </section>
    <section class="split nicoliva-rules">
      <div><h2>Nicoliva Rules.</h2><p>Más vale aceite en mano que pájaro volando.</p></div>
      <div class="placeholder editorial-placeholder">Retrato de Nicoliva · pendiente</div>
    </section>
    <section class="section center">
      <h2>Mis pequeñas grandes locuras.</h2>
      <p>Experimentos y combinaciones imposibles.</p>
      <a class="button" routerLink="/recetas">Descubre mis locuras</a>
      <a class="button button-secondary" routerLink="/catalogo">Mis aceites favoritos</a>
    </section>
  `,
})
export class NicolivaPage {
  protected readonly mediaUrl = mediaUrl;
}
