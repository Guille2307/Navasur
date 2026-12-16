import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="editorial-hero"><div class="shell"><span class="eyebrow">Mi cuenta</span><h1>Tus caprichos, siempre a mano.</h1><p>Bienvenido a tu espacio Navasur.</p></div></section>
    <section class="section shell account-grid"><article><span class="eyebrow">Mis pedidos</span><h2>Consulta el estado y el historial de tus compras.</h2><p class="muted">La autenticación y los pedidos reales se conectarán al backend.</p></article><article><span class="eyebrow">Mis favoritos</span><h2>Guarda tus aceites y recetas favoritas.</h2><a class="button button-secondary" routerLink="/catalogo">Descubrir aceites <span aria-hidden="true">→</span></a></article></section>
  `,
})
export class AccountPage {}
