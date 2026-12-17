import { computed, Injectable, signal } from '@angular/core';

export interface CartItem {
  productSlug: string;
  optionId: string;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartStore {
  readonly items = signal<CartItem[]>([]);
  readonly count = computed(() => this.items().reduce((total, item) => total + item.quantity, 0));

  add(productSlug: string, optionId: string, quantity = 1): void {
    const parsedQuantity = Number(quantity);
    const safeQuantity = Number.isFinite(parsedQuantity) ? Math.min(20, Math.max(1, Math.floor(parsedQuantity))) : 1;
    this.items.update((items) => {
      const existing = items.find((item) => item.productSlug === productSlug && item.optionId === optionId);
      if (!existing) return [...items, { productSlug, optionId, quantity: safeQuantity }];
      return items.map((item) => item === existing ? { ...item, quantity: Math.min(20, item.quantity + safeQuantity) } : item);
    });
  }

  remove(productSlug: string, optionId: string): void {
    this.items.update((items) => items.filter((item) => !(item.productSlug === productSlug && item.optionId === optionId)));
  }

  updateQuantity(productSlug: string, optionId: string, quantity: number): void {
    const parsedQuantity = Number(quantity);
    if (!Number.isFinite(parsedQuantity)) return;
    const safeQuantity = Math.min(20, Math.max(1, Math.floor(parsedQuantity)));
    this.items.update((items) => items.map((item) => (
      item.productSlug === productSlug && item.optionId === optionId
        ? { ...item, quantity: safeQuantity }
        : item
    )));
  }

  clear(): void {
    this.items.set([]);
  }
}
