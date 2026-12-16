import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="editorial-hero professional-hero"><div class="shell"><span class="eyebrow">Navasur para profesionales</span><h1>Las cosas buenas están para compartirlas.</h1><p>Hagamos grandes cosas con un gran aceite.</p></div></section>
    <section class="section shell"><div class="professional-cards"><article><span>01</span><h2>Distribución</h2><p>Lleva nuestros aceites a nuevos mercados y acerca Navasur a más consumidores.</p></article><article><span>02</span><h2>Tiendas especializadas</h2><p>Una propuesta con personalidad y carácter gastronómico.</p></article><article><span>03</span><h2>Hostelería y restauración</h2><p>Detrás de un gran plato siempre hay buenos ingredientes.</p></article></div></section>
    <section class="section shell narrow-form"><span class="eyebrow">Hablemos de tu negocio</span><h2>Cuéntanos qué estás buscando.</h2><form><div class="form-row"><label>Nombre y apellidos<input required /></label><label>Empresa<input required /></label></div><div class="form-row"><label>Correo electrónico<input type="email" required /></label><label>Teléfono<input type="tel" /></label></div><label>Mensaje<textarea rows="5" required></textarea></label><label class="checkbox"><input type="checkbox" required /> He leído y acepto la política de privacidad.</label><button class="button" type="submit">Solicitar información comercial <span aria-hidden="true">→</span></button></form></section>
  `,
})
export class ProfessionalPage {}
