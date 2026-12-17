import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiClient } from './api-client';
import { CartItem } from './cart.store';

describe('ApiClient checkout', () => {
  let api: ApiClient;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(ApiClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('never sends prices to the API, only product, format and quantity', () => {
    const tampered = [{ productSlug: 'acero', optionId: 'acero-500', quantity: 2, price: 0.01 } as CartItem];
    api.checkoutQuote(tampered).subscribe();
    api.createCheckoutSession(tampered).subscribe();
    const quote = http.expectOne('/api/checkout/quote');
    const session = http.expectOne('/api/checkout/session');
    for (const request of [quote, session]) {
      expect(request.request.body).toEqual({ items: [{ productSlug: 'acero', optionId: 'acero-500', quantity: 2 }] });
      expect(request.request.headers.get('X-Navasur-Client')).toBe('web');
    }
    expect(session.request.headers.get('Idempotency-Key')).toMatch(/^web-/);
    quote.flush({});
    session.flush({});
  });

  it('cancels an order through the API, which asks Stripe first', () => {
    api.cancelCheckoutOrder('3f2a9c1e-0000-4000-8000-000000000000').subscribe();
    const request = http.expectOne('/api/checkout/orders/3f2a9c1e-0000-4000-8000-000000000000/cancel');
    expect(request.request.method).toBe('POST');
    request.flush({ order: {} });
  });
});
