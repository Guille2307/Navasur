import { CartStore } from './cart.store';

describe('CartStore', () => {
  it('updates the quantity of an existing basket item within the safe limit', () => {
    const store = new CartStore();

    store.add('limitada', 'limitada-250', 1);
    store.updateQuantity('limitada', 'limitada-250', 2.9);
    expect(store.items()).toEqual([{ productSlug: 'limitada', optionId: 'limitada-250', quantity: 2 }]);

    store.updateQuantity('limitada', 'limitada-250', 50);
    expect(store.count()).toBe(20);
  });
});
