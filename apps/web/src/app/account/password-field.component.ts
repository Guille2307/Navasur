import { Component, inject, input, model, signal } from '@angular/core';
import { UiTexts } from '../ui-texts';

/**
 * Campo de contraseña con botón para mostrar u ocultar lo escrito (el «ojito»).
 * Es la única excepción a la regla de no poner iconos en botones (además de la cesta y volver arriba).
 * La etiqueta va con for/id y el botón fuera de ella, para que el nombre accesible del campo
 * sea solo su etiqueta y el botón se anuncie con su propio aria-label.
 */
@Component({
  selector: 'app-password-field',
  standalone: true,
  host: { class: 'password-field-group' },
  template: `
    <label [for]="inputId()">{{ label() }}</label>
    <span class="password-field">
      <input
        [id]="inputId()"
        [type]="visible() ? 'text' : 'password'"
        [name]="name()"
        [attr.autocomplete]="autocomplete()"
        [attr.minlength]="minlength()"
        maxlength="128"
        autocapitalize="off"
        spellcheck="false"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [value]="value()"
        (input)="onInput($event)"
        required
      />
      <button
        class="password-toggle"
        type="button"
        [attr.aria-label]="visible() ? texts().auth.hidePassword : texts().auth.showPassword"
        [attr.aria-controls]="inputId()"
        (click)="toggle()"
      >
        @if (visible()) {
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 3l18 18" /><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6 0 9.5 7 9.5 7a16.6 16.6 0 0 1-3 3.8M6.6 6.6C3.9 8.3 2.5 12 2.5 12S6 19 12 19c1.8 0 3.4-.6 4.8-1.5" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
        } @else {
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="3" /></svg>
        }
      </button>
    </span>
  `,
})
export class PasswordFieldComponent {
  protected readonly texts = inject(UiTexts).account;

  readonly inputId = input.required<string>();
  readonly label = input.required<string>();
  readonly name = input('password');
  readonly autocomplete = input<'current-password' | 'new-password'>('current-password');
  readonly minlength = input<number | null>(null);
  readonly describedBy = input<string | null>(null);
  readonly invalid = input(false);
  readonly value = model('');

  protected readonly visible = signal(false);

  protected toggle(): void {
    this.visible.update((visible) => !visible);
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
