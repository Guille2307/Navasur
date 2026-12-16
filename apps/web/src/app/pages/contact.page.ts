import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mediaUrl } from '../media-url';

type ContactForm = 'particular' | 'profesional' | null;

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="contact-hero">
      <div class="shell contact-hero-inner contact-hero-static">
        <img [src]="mediaUrl('Recursos_web/productos.webp')" alt="Aceites Navasur" />
        <div>
          <h1>Hablemos de buen aceite.</h1>
          <p>Nos encantará hablar contigo.</p>
          <button class="button" type="button" (click)="open('particular')">Soy particular</button>
          <button class="button button-secondary" type="button" (click)="open('profesional')">Soy profesional</button>
        </div>
      </div>
    </section>

    @if (activeForm(); as form) {
      <div class="dialog-backdrop" role="presentation" (click)="close()">
        <section class="dialog-panel" role="dialog" aria-modal="true" [attr.aria-labelledby]="form + '-title'" (click)="$event.stopPropagation()">
          <button class="dialog-close" type="button" aria-label="Cerrar" (click)="close()">×</button>
          @if (form === 'particular') {
            <h2 id="particular-title">¿En qué podemos ayudarte?</h2>
            <form (ngSubmit)="submit()">
              <label>Nombre y apellidos<input type="text" name="name" required /></label>
              <label>Correo electrónico<input type="email" name="email" required /></label>
              <label>Teléfono<input type="tel" name="phone" /></label>
              <label>Mensaje<textarea name="message" required rows="4"></textarea></label>
              <label class="checkbox"><input type="checkbox" required /> Acepto la política de privacidad (pendiente de integración).</label>
              <label class="checkbox"><input type="checkbox" /> Deseo recibir comunicaciones comerciales.</label>
              <button class="button" type="submit">Enviar mensaje de prueba</button>
            </form>
          } @else {
            <h2 id="profesional-title">Hagamos grandes cosas juntos.</h2>
            <form (ngSubmit)="submit()">
              <label>Nombre y apellidos<input type="text" name="name" required /></label>
              <label>Empresa<input type="text" name="company" required /></label>
              <label>Actividad<select name="activity" required><option value="">Selecciona</option><option>Distribución</option><option>Hostelería</option><option>Tienda especializada</option><option>Otros</option></select></label>
              <label>Zona geográfica<input type="text" name="zone" required /></label>
              <label>Volumen estimado<input type="text" name="volume" /></label>
              <label>Correo electrónico<input type="email" name="email" required /></label>
              <label>Teléfono<input type="tel" name="phone" /></label>
              <label>Mensaje<textarea name="message" required rows="4"></textarea></label>
              <label class="checkbox"><input type="checkbox" required /> Acepto la política de privacidad (pendiente de integración).</label>
              <label class="checkbox"><input type="checkbox" /> Deseo recibir comunicaciones comerciales.</label>
              <button class="button" type="submit">Enviar mensaje de prueba</button>
            </form>
          }
          @if (status()) { <p class="form-status" role="status">{{ status() }}</p> }
        </section>
      </div>
    }
  `,
})
export class ContactPage {
  protected readonly mediaUrl = mediaUrl;
  protected readonly activeForm = signal<ContactForm>(null);
  protected readonly status = signal('');

  protected open(form: Exclude<ContactForm, null>): void {
    this.status.set('');
    this.activeForm.set(form);
  }

  protected close(): void {
    this.activeForm.set(null);
  }

  protected submit(): void {
    this.status.set('Mensaje preparado para la integración con el backend.');
  }
}
