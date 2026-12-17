import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Address } from './account.models';
import { AccountTexts } from '../ui-texts';

/** Campos de una dirección; el formulario y el botón los pone quien lo usa. */
@Component({
  selector: 'app-address-fields',
  standalone: true,
  imports: [FormsModule],
  template: `
    @let t = texts().address;
    <label>{{ kind() === 'billing' ? t.billingName : t.fullName }}<input type="text" [name]="prefix() + 'fullName'" [attr.autocomplete]="section() + ' name'" maxlength="120" [(ngModel)]="address().fullName" (ngModelChange)="changed.emit()" required /></label>
    @if (kind() === 'billing') {
      <label>{{ t.taxId }}<input type="text" [name]="prefix() + 'taxId'" maxlength="20" [(ngModel)]="address().taxId" (ngModelChange)="changed.emit()" /></label>
    }
    <label>{{ t.line1 }}<input type="text" [name]="prefix() + 'line1'" [attr.autocomplete]="section() + ' address-line1'" maxlength="160" [(ngModel)]="address().line1" (ngModelChange)="changed.emit()" required /></label>
    <label>{{ t.line2 }}<input type="text" [name]="prefix() + 'line2'" [attr.autocomplete]="section() + ' address-line2'" maxlength="160" [(ngModel)]="address().line2" (ngModelChange)="changed.emit()" /></label>
    <div class="form-row">
      <label>{{ t.postalCode }}<input type="text" [name]="prefix() + 'postalCode'" [attr.autocomplete]="section() + ' postal-code'" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" [(ngModel)]="address().postalCode" (ngModelChange)="changed.emit()" required /></label>
      <label>{{ t.city }}<input type="text" [name]="prefix() + 'city'" [attr.autocomplete]="section() + ' address-level2'" maxlength="80" [(ngModel)]="address().city" (ngModelChange)="changed.emit()" required /></label>
    </div>
    <div class="form-row">
      <label>{{ t.province }}<input type="text" [name]="prefix() + 'province'" [attr.autocomplete]="section() + ' address-level1'" maxlength="80" [(ngModel)]="address().province" (ngModelChange)="changed.emit()" required /></label>
      <label>{{ t.country }}<input type="text" [name]="prefix() + 'country'" [value]="t.countrySpain" readonly /></label>
    </div>
    @if (kind() === 'shipping') {
      <label>{{ t.phone }}<input type="tel" [name]="prefix() + 'phone'" [attr.autocomplete]="section() + ' tel'" maxlength="20" [(ngModel)]="address().phone" (ngModelChange)="changed.emit()" /></label>
    }
  `,
  styles: [':host { display: contents; }'],
})
export class AddressFieldsComponent {
  readonly address = model.required<Address>();
  readonly kind = input.required<'billing' | 'shipping'>();
  readonly texts = input.required<AccountTexts>();
  readonly changed = output<void>();
  protected readonly prefix = () => `${this.kind()}-`;
  protected readonly section = () => (this.kind() === 'billing' ? 'billing' : 'shipping');
}
