import { computed, Injectable, signal } from '@angular/core';

export interface CartItem {
  productSlug: string;
  optionId: string;
  quantity: number;
}

/** La cesta vive en el navegador (localStorage) y no necesita cuenta. */
export const CART_STORAGE_KEY = 'navasur.cart.v1';
const MAX_LINES = 20;
const SLUG = /^[a-z0-9-]{1,64}$/;

function browserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

function sanitize(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is CartItem => Boolean(item) && typeof item === 'object'
      && SLUG.test(String((item as CartItem).productSlug)) && SLUG.test(String((item as CartItem).optionId))
      && Number.isFinite(Number((item as CartItem).quantity)))
    .slice(0, MAX_LINES)
    .map((item) => ({ productSlug: item.productSlug, optionId: item.optionId, quantity: Math.min(20, Math.max(1, Math.floor(Number(item.quantity)))) }));
}

@Injectable({ providedIn: 'root' })
export class CartStore {
  readonly items = signal<CartItem[]>(this.restore());
  readonly count = computed(() => this.items().reduce((total, item) => total + item.quantity, 0));

  add(productSlug: string, optionId: string, quantity = 1): void {
    const parsedQuantity = Number(quantity);
    const safeQuantity = Number.isFinite(parsedQuantity) ? Math.min(20, Math.max(1, Math.floor(parsedQuantity))) : 1;
    this.update((items) => {
      const existing = items.find((item) => item.productSlug === productSlug && item.optionId === optionId);
      if (!existing) return [...items, { productSlug, optionId, quantity: safeQuantity }].slice(0, MAX_LINES);
      return items.map((item) => item === existing ? { ...item, quantity: Math.min(20, item.quantity + safeQuantity) } : item);
    });
  }

  remove(productSlug: string, optionId: string): void {
    this.update((items) => items.filter((item) => !(item.productSlug === productSlug && item.optionId === optionId)));
  }

  updateQuantity(productSlug: string, optionId: string, quantity: number): void {
    const parsedQuantity = Number(quantity);
    if (!Number.isFinite(parsedQuantity)) return;
    const safeQuantity = Math.min(20, Math.max(1, Math.floor(parsedQuantity)));
    this.update((items) => items.map((item) => (
      item.productSlug === productSlug && item.optionId === optionId
        ? { ...item, quantity: safeQuantity }
        : item
    )));
  }

  clear(): void {
    this.update(() => []);
  }

  private update(change: (items: CartItem[]) => CartItem[]): void {
    this.items.update(change);
    this.persist();
  }

  private restore(): CartItem[] {
    try {
      const raw = browserStorage()?.getItem(CART_STORAGE_KEY);
      return raw ? sanitize(JSON.parse(raw)) : [];
    } catch {
      return [];
    }
  }

  private persist(): void {
    try {
      browserStorage()?.setItem(CART_STORAGE_KEY, JSON.stringify(this.items()));
    } catch {
      // Sin almacenamiento (modo privado estricto): la cesta sigue funcionando en memoria.
    }
  }
}
