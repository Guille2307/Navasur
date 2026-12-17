import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AccountOrder, AccountUser, Address, AddressKind } from './account/account.models';
import { CartItem } from './cart.store';
import { runtimeConfig } from './runtime-config';

interface CheckoutResponse { orderId: string; url: string; }

/**
 * La API se usa siempre desde el mismo origen (/api, proxy de Netlify o de ng serve), así
 * la cookie de sesión httpOnly es de primera parte. Las escrituras llevan X-Navasur-Client.
 */
@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly writeHeaders = new HttpHeaders({ 'X-Navasur-Client': 'web' });

  createCheckoutSession(items: CartItem[]): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${this.baseUrl()}/checkout/session`, { items }, {
      headers: this.writeHeaders.set('Idempotency-Key', this.createIdempotencyKey()),
    });
  }

  me(): Observable<{ user: AccountUser | null }> {
    return this.http.get<{ user: AccountUser | null }>(`${this.baseUrl()}/auth/me`);
  }

  login(email: string, password: string): Observable<{ user: AccountUser }> {
    return this.http.post<{ user: AccountUser }>(`${this.baseUrl()}/auth/login`, { email, password }, { headers: this.writeHeaders });
  }

  /** Respuesta neutra: no abre sesión ni dice si el email ya existía. */
  register(name: string, email: string, password: string): Observable<{ status: 'check-email' }> {
    return this.http.post<{ status: 'check-email' }>(`${this.baseUrl()}/auth/register`, { name, email, password }, { headers: this.writeHeaders });
  }

  verifyEmail(token: string): Observable<{ verified: true }> {
    return this.http.post<{ verified: true }>(`${this.baseUrl()}/auth/email/verify`, { token }, { headers: this.writeHeaders });
  }

  resendVerification(): Observable<{ status: 'check-email' }> {
    return this.http.post<{ status: 'check-email' }>(`${this.baseUrl()}/auth/email/resend`, {}, { headers: this.writeHeaders });
  }

  forgotPassword(email: string): Observable<{ status: 'check-email' }> {
    return this.http.post<{ status: 'check-email' }>(`${this.baseUrl()}/auth/password/forgot`, { email }, { headers: this.writeHeaders });
  }

  resetPassword(token: string, password: string): Observable<{ reset: true }> {
    return this.http.post<{ reset: true }>(`${this.baseUrl()}/auth/password/reset`, { token, password }, { headers: this.writeHeaders });
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl()}/auth/logout`, {}, { headers: this.writeHeaders });
  }

  updateProfile(name: string, phone: string): Observable<{ user: AccountUser }> {
    return this.http.patch<{ user: AccountUser }>(`${this.baseUrl()}/account/profile`, { name, phone }, { headers: this.writeHeaders });
  }

  addresses(): Observable<{ addresses: Address[] }> {
    return this.http.get<{ addresses: Address[] }>(`${this.baseUrl()}/account/addresses`);
  }

  saveAddress(kind: AddressKind, address: Omit<Address, 'id' | 'kind' | 'isDefault'>): Observable<{ address: Address }> {
    return this.http.put<{ address: Address }>(`${this.baseUrl()}/account/addresses/${kind}`, address, { headers: this.writeHeaders });
  }

  favoriteRecipes(): Observable<{ recipes: string[] }> {
    return this.http.get<{ recipes: string[] }>(`${this.baseUrl()}/account/favorites/recipes`);
  }

  addFavoriteRecipe(slug: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl()}/account/favorites/recipes/${encodeURIComponent(slug)}`, {}, { headers: this.writeHeaders });
  }

  removeFavoriteRecipe(slug: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl()}/account/favorites/recipes/${encodeURIComponent(slug)}`, { headers: this.writeHeaders });
  }

  orders(): Observable<{ orders: AccountOrder[] }> {
    return this.http.get<{ orders: AccountOrder[] }>(`${this.baseUrl()}/account/orders`);
  }

  private baseUrl(): string {
    if (!isPlatformBrowser(this.platformId)) return '/api';
    const configured = runtimeConfig().apiBaseUrl?.trim()
      || document.querySelector<HTMLMetaElement>('meta[name="navasur-api-base-url"]')?.content?.trim();
    return (configured || '/api').replace(/\/$/, '');
  }

  private createIdempotencyKey(): string {
    const cryptoApi = globalThis.crypto;
    return `web-${cryptoApi?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
  }
}
