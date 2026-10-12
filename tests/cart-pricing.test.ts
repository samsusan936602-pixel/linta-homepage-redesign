import test from 'node:test';
import assert from 'node:assert/strict';
import { refreshCartPrices } from '../lib/cart-pricing.ts';
import type { CartItem } from '../lib/types.ts';

test('saved carts use current variant prices without losing quantities or products', () => {
  const items: CartItem[] = [
    { productId: 'p-11', variantId: 'v-11-1', title: 'Fabric shaver', slug: 'shaver', image: '/shaver.jpg', variantTitle: 'Standard', quantity: 2, price: 23.99 },
    { productId: 'p-1', variantId: 'v-1-1', title: 'Brush', slug: 'brush', image: '/brush.jpg', variantTitle: 'Standard', quantity: 1, price: 17.99 },
  ];
  const catalog = [
    { id: 'p-11', variants: [{ id: 'v-11-1', price: 72.99 }] },
    { id: 'p-1', variants: [{ id: 'v-1-1', price: 17.99 }] },
  ];
  const updated = refreshCartPrices(items, catalog);
  assert.deepEqual(updated, [{ ...items[0], price: 72.99 }, items[1]]);
  assert.equal(items[0].price, 23.99);
});
