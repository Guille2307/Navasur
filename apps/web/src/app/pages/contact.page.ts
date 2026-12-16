import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="contact-hero"><div class="shell contact-hero-inner"><div><span class="eyebrow">Contacto</span><h1>Hablemos de buen aceite.</h1><p>¿Tienes alguna duda sobre nuestros aceites? ¿Quieres llevar Navasur a tu negocio?</p></div><img src="/assets/BODEGONES 3 ACEITES-aceite Navasur-9.jpg" alt="Aceite Navasur" /></div></section>
    <section class="section shell contact-grid"><article class="contact-panel"><span class="eyebrow">Soy particular</span><h2>¿En qué podemos ayudarte?</h2><form (ngSubmit)="submit()"><label>Nombre y apellidos<input required /></label><label>Correo electrónico<input type="email" required /></label><label>Mensaje<textarea rows="4" required></textarea></label><label class="checkbox"><input type="checkbox" required /> He leído y acepto la política de privacidad.</label><button class="button" type="submit">Enviar mensaje <span aria-hidden="true">→</span></button></form></article><article class="contact-panel contact-panel-dark"><span class="eyebrow">Soy profesional</span><h2>Hagamos grandes cosas juntos.</h2><p>Distribución, tiendas especializadas y hostelería.</p><a class="button button-light" routerLink="/profesional">Solicitar información comercial <span aria-hidden="true">→</span></a></article></section>
    @if (status) { <p class="shell form-status" role="status">{{ status }}</p> }
  `,
})
export class ContactPage {
  protected status = '';
  submit(): void { this.status = 'Gracias. El formulario está listo para conectarlo con el backend.'; }
}
