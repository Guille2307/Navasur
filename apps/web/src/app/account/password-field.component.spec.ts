import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PasswordFieldComponent } from './password-field.component';

@Component({
  standalone: true,
  imports: [PasswordFieldComponent],
  template: `<app-password-field inputId="test-password" label="Contraseña" autocomplete="new-password" [(value)]="password" />`,
})
class HostComponent {
  password = '';
}

describe('PasswordFieldComponent', () => {
  async function render() {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      input: element.querySelector('input') as HTMLInputElement,
      button: element.querySelector('button.password-toggle') as HTMLButtonElement,
      label: element.querySelector('label') as HTMLLabelElement,
    };
  }

  it('starts hidden and labels the input without the toggle text', async () => {
    const { input, button, label } = await render();
    expect(input.type).toBe('password');
    expect(label.htmlFor).toBe('test-password');
    expect(label.contains(button)).toBe(false);
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Mostrar contraseña');
  });

  it('toggles between showing and hiding the password', async () => {
    const { fixture, input, button } = await render();
    button.click();
    fixture.detectChanges();
    expect(input.type).toBe('text');
    expect(button.getAttribute('aria-label')).toBe('Ocultar contraseña');
    button.click();
    fixture.detectChanges();
    expect(input.type).toBe('password');
    expect(button.getAttribute('aria-label')).toBe('Mostrar contraseña');
  });

  it('writes what the user types back to the page', async () => {
    const { fixture, input } = await render();
    input.value = 'aceite-de-oliva';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.password).toBe('aceite-de-oliva');
  });
});
