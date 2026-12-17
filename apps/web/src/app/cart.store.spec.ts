import { CART_STORAGE_KEY, CartStore } from './cart.store';

describe('CartStore', () => {
  beforeEach(() => localStorage.clear());

  it('updates the quantity of an existing basket item within the safe limit', () => {
    const store = new CartStore();

    store.add('limitada', 'limitada-250', 1);
    store.updateQuantity('limitada', 'limitada-250', 2.9);
    expect(store.items()).toEqual([{ productSlug: 'limitada', optionId: 'limitada-250', quantity: 2 }]);

    store.updateQuantity('limitada', 'limitada-250', 50);
    expect(store.count()).toBe(20);
  });

  it('keeps the basket in the browser so it survives signing in', () => {
    const first = new CartStore();
    first.add('acero', 'acero-500', 2);

    const afterReload = new CartStore();
    expect(afterReload.items()).toEqual([{ productSlug: 'acero', optionId: 'acero-500', quantity: 2 }]);
  });

  it('ignores tampered stored data', () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([{ productSlug: '<script>', optionId: 'x', quantity: 1 }, { productSlug: 'acero', optionId: 'acero-500', quantity: 999 }]));
    expect(new CartStore().items()).toEqual([{ productSlug: 'acero', optionId: 'acero-500', quantity: 20 }]);
  });
});
