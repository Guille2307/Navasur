import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom, map } from 'rxjs';
import { ApiClient } from '../api-client';
import { AccountOrder, Address, AddressKind, addressPayload, emptyAddress, isAddressValid } from '../account/account.models';
import { AddressFieldsComponent } from '../account/address-form.component';
import { AuthStore } from '../account/auth.store';
import { VerifyNoticeComponent } from '../account/verify-notice.component';
import { mediaUrl } from '../media-url';
import { EditorialEntry, editorialRoute, getEditorialEntry } from '../recipes.data';
import { fillText, UiTexts } from '../ui-texts';

type Section = 'pedidos' | 'datos' | 'direcciones' | 'favoritos';
const SECTIONS: Section[] = ['pedidos', 'datos', 'direcciones', 'favoritos'];

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, AddressFieldsComponent, VerifyNoticeComponent],
  template: `
    @let t = texts().account;
    <section class="section shell account-page">
      @if (auth.user(); as user) {
        <header class="account-header">
          <h1>{{ greeting() }}</h1>
          <p>{{ t.intro }}</p>
        </header>
        @if (!user.emailVerified) { <app-verify-notice [email]="user.email" /> }
        <div class="account-layout">
          <nav class="account-nav" [attr.aria-label]="t.navLabel">
            @for (item of sections; track item) {
              <a class="filter" [routerLink]="[]" [queryParams]="{ seccion: item }" [class.is-active]="section() === item" [attr.aria-current]="section() === item ? 'page' : null">{{ labelFor(item) }}</a>
            }
            <button class="button button-secondary account-signout" type="button" (click)="signOut()">{{ t.signOut }}</button>
          </nav>

          <div class="account-content">
            @switch (section()) {
              @case ('pedidos') {
                <h2>{{ t.orders }}</h2>
                <p class="muted">{{ t.ordersIntro }}</p>
                @if (orders() === null) {
                  <p>{{ loadError() || t.loading }}</p>
                } @else if (orders()!.length === 0) {
                  <div class="panel account-empty"><p>{{ t.ordersEmpty }}</p><a class="button" routerLink="/catalogo">{{ t.ordersCta }}</a></div>
                } @else {
                  <div class="account-table-wrap">
                    <table class="account-table">
                      <thead><tr><th scope="col">{{ t.orderReference }}</th><th scope="col">{{ t.orderDate }}</th><th scope="col">{{ t.orderItems }}</th><th scope="col">{{ t.orderTotal }}</th><th scope="col">{{ t.orderStatus }}</th></tr></thead>
                      <tbody>
                        @for (order of orders(); track order.id) {
                          <tr>
                            <td>#{{ order.reference }}</td>
                            <td>{{ formatDate(order.createdAt) }}</td>
                            <td>{{ order.itemCount }}</td>
                            <td>{{ formatPrice(order.totalCents) }}</td>
                            <td><span class="pill">{{ statusLabel(order.status) }}</span></td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                }
              }
              @case ('datos') {
                <h2>{{ t.profile }}</h2>
                <p class="muted">{{ t.profileIntro }}</p>
                <form class="panel checkout-form" novalidate (ngSubmit)="saveProfile()">
                  <label>{{ t.name }}<input type="text" name="name" autocomplete="name" maxlength="80" [(ngModel)]="profile.name" (ngModelChange)="profileStatus.set('')" required /></label>
                  <label>{{ t.phone }}<input type="tel" name="phone" autocomplete="tel" maxlength="20" [(ngModel)]="profile.phone" (ngModelChange)="profileStatus.set('')" /></label>
                  <label>{{ t.email }}<input type="email" name="email" [value]="user.email" readonly aria-readonly="true" /></label>
                  <button class="button" type="submit" [disabled]="savingProfile()">{{ t.save }}</button>
                  @if (profileStatus()) { <p class="form-status" role="status">{{ profileStatus() }}</p> }
                </form>
              }
              @case ('direcciones') {
                <h2>{{ t.addresses }}</h2>
                <p class="muted">{{ t.addressesIntro }}</p>
                @if (!addressesLoaded()) {
                  <p>{{ loadError() || t.loading }}</p>
                } @else {
                  <div class="account-addresses">
                    <form class="panel checkout-form" novalidate (ngSubmit)="saveAddress('billing')">
                      <h3>{{ t.billing }}</h3>
                      <app-address-fields kind="billing" [texts]="texts()" [(address)]="billing" (changed)="setAddressStatus('billing', '')" />
                      <button class="button" type="submit" [disabled]="savingAddress() === 'billing'">{{ t.saveBilling }}</button>
                      @if (addressStatus().billing) { <p class="form-status" role="status">{{ addressStatus().billing }}</p> }
                    </form>
                    <form class="panel checkout-form" novalidate (ngSubmit)="saveAddress('shipping')">
                      <h3>{{ t.shipping }}</h3>
                      <app-address-fields kind="shipping" [texts]="texts()" [(address)]="shipping" (changed)="setAddressStatus('shipping', '')" />
                      <button class="button" type="submit" [disabled]="savingAddress() === 'shipping'">{{ t.saveShipping }}</button>
                      @if (addressStatus().shipping) { <p class="form-status" role="status">{{ addressStatus().shipping }}</p> }
                    </form>
                  </div>
                }
              }
              @case ('favoritos') {
                <h2>{{ t.favorites }}</h2>
                <p class="muted">{{ t.favoritesIntro }}</p>
                @if (favorites() === null) {
                  <p>{{ loadError() || t.loading }}</p>
                } @else if (favorites()!.length === 0) {
                  <div class="panel account-empty"><p>{{ t.favoritesEmpty }}</p><a class="button" routerLink="/recetas">{{ t.favoritesCta }}</a></div>
                } @else {
                  <div class="cards editorial-cards account-favorites">
                    @for (entry of favorites(); track entry.slug) {
                      <article>
                        <img [src]="mediaUrl(entry.image)" [alt]="entry.title" loading="lazy" />
                        <h3>{{ entry.title }}</h3>
                        <div class="account-favorite-actions">
                          <a class="button" [routerLink]="routeFor(entry)">{{ t.favoriteView }}</a>
                          <button class="button button-secondary" type="button" (click)="removeFavorite(entry.slug)">{{ t.favoriteRemove }}</button>
                        </div>
                      </article>
                    }
                  </div>
                }
              }
            }
          </div>
        </div>
      } @else {
        <p>{{ t.loading }}</p>
      }
    </section>
  `,
})
export class AccountPage implements OnInit {
  protected readonly auth = inject(AuthStore);
  private readonly api = inject(ApiClient);
  private readonly router = inject(Router);
  protected readonly texts = inject(UiTexts).account;
  protected readonly mediaUrl = mediaUrl;
  protected readonly routeFor = editorialRoute;
  protected readonly sections = SECTIONS;

  protected readonly section = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((params) => {
      const value = params.get('seccion') as Section | null;
      return value && SECTIONS.includes(value) ? value : 'pedidos';
    })),
    { initialValue: 'pedidos' as Section },
  );
  protected readonly greeting = computed(() => fillText(this.texts().account.greeting, { name: this.auth.user()?.name.split(' ')[0] ?? '' }));

  protected readonly orders = signal<AccountOrder[] | null>(null);
  protected readonly favoriteSlugs = signal<string[] | null>(null);
  protected readonly favorites = computed(() => this.favoriteSlugs()?.map((slug) => getEditorialEntry(slug)).filter((entry): entry is EditorialEntry => Boolean(entry)) ?? null);
  protected readonly addressesLoaded = signal(false);
  protected readonly loadError = signal('');
  protected readonly billing = signal<Address>(emptyAddress());
  protected readonly shipping = signal<Address>(emptyAddress());
  protected readonly addressStatus = signal({ billing: '', shipping: '' });
  protected readonly savingAddress = signal<AddressKind | null>(null);
  protected profile = { name: '', phone: '' };
  protected readonly profileStatus = signal('');
  protected readonly savingProfile = signal(false);
  private readonly numberFormatter = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  private readonly dateFormatter = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });

  async ngOnInit(): Promise<void> {
    const user = await this.auth.ensureLoaded();
    if (!user) return;
    this.profile = { name: user.name, phone: user.phone };
    try {
      const [orders, addresses, favorites] = await Promise.all([
        firstValueFrom(this.api.orders()),
        firstValueFrom(this.api.addresses()),
        firstValueFrom(this.api.favoriteRecipes()),
      ]);
      this.orders.set(orders.orders);
      this.billing.set({ ...emptyAddress(), ...addresses.addresses.find((a) => a.kind === 'billing' && a.isDefault) });
      this.shipping.set({ ...emptyAddress(), ...addresses.addresses.find((a) => a.kind === 'shipping' && a.isDefault) });
      this.addressesLoaded.set(true);
      this.favoriteSlugs.set(favorites.recipes);
    } catch {
      this.loadError.set(this.texts().account.loadFailed);
    }
  }

  protected labelFor(section: Section): string {
    const t = this.texts().account;
    return { pedidos: t.orders, datos: t.profile, direcciones: t.addresses, favoritos: t.favorites }[section];
  }

  protected statusLabel(status: string): string { return this.texts().orderStatus[status] ?? status; }
  protected formatPrice(cents: number): string { return `${this.numberFormatter.format(cents / 100)} €`; }
  protected formatDate(iso: string): string { return this.dateFormatter.format(new Date(iso)); }

  protected async saveProfile(): Promise<void> {
    const t = this.texts().account;
    if (!this.profile.name.trim()) return this.profileStatus.set(t.saveFailed);
    this.savingProfile.set(true);
    try {
      const { user } = await firstValueFrom(this.api.updateProfile(this.profile.name.trim(), this.profile.phone.trim()));
      this.auth.setUser(user);
      this.profileStatus.set(t.saved);
    } catch {
      this.profileStatus.set(t.saveFailed);
    } finally {
      this.savingProfile.set(false);
    }
  }

  protected setAddressStatus(kind: AddressKind, message: string): void {
    if (this.addressStatus()[kind] !== message) this.addressStatus.update((status) => ({ ...status, [kind]: message }));
  }

  protected async saveAddress(kind: AddressKind): Promise<void> {
    const address = kind === 'billing' ? this.billing() : this.shipping();
    if (!isAddressValid(address)) { this.setAddressStatus(kind, this.texts().address.invalid); return; }
    this.savingAddress.set(kind);
    try {
      const saved = await firstValueFrom(this.api.saveAddress(kind, addressPayload(address)));
      if (kind === 'billing') this.billing.set({ ...emptyAddress(), ...saved.address });
      else this.shipping.set({ ...emptyAddress(), ...saved.address });
      this.setAddressStatus(kind, this.texts().account.saved);
    } catch {
      this.setAddressStatus(kind, this.texts().account.saveFailed);
    } finally {
      this.savingAddress.set(null);
    }
  }

  protected async removeFavorite(slug: string): Promise<void> {
    try {
      await firstValueFrom(this.api.removeFavoriteRecipe(slug));
      this.favoriteSlugs.update((slugs) => slugs?.filter((item) => item !== slug) ?? null);
    } catch {
      this.loadError.set(this.texts().account.saveFailed);
    }
  }

  protected async signOut(): Promise<void> {
    await this.auth.logout().catch(() => undefined);
    await this.router.navigateByUrl('/');
  }
}
