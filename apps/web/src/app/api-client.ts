import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CartItem } from './cart.store';

interface CheckoutResponse { orderId: string; url: string; }
interface RuntimeConfig { apiBaseUrl?: string; }

declare global {
  // Loaded from public/runtime-config.js before Angular bootstraps.
  var __NAVASUR_CONFIG__: RuntimeConfig | undefined;
}

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  createCheckoutSession(items: CartItem[], customerEmail?: string): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${this.baseUrl()}/checkout/session`, {
      items, ...(customerEmail ? { customerEmail } : {}),
    }, { headers: { 'Idempotency-Key': this.createIdempotencyKey() } });
  }

  private baseUrl(): string {
    if (!isPlatformBrowser(this.platformId)) return '/api';
    const configured = globalThis.__NAVASUR_CONFIG__?.apiBaseUrl?.trim()
      || document.querySelector<HTMLMetaElement>('meta[name="navasur-api-base-url"]')?.content?.trim();
    return (configured || '/api').replace(/\/$/, '');
  }

  private createIdempotencyKey(): string {
    const cryptoApi = globalThis.crypto;
    return `web-${cryptoApi?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
  }
}
