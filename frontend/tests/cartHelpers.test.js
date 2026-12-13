import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartTotals, isSameProductVariant } from '../src/utils/cartHelpers.js';

test('calculateCartTotals calculates quantity and total without mutating input', () => {
  const items = Object.freeze([
    Object.freeze({ price: 23000, quantity: 2 }),
    Object.freeze({ harga: 18000, quantity: 1 }),
  ]);
  assert.deepEqual(calculateCartTotals(items), { totalItems: 3, totalPrice: 64000 });
  assert.deepEqual(calculateCartTotals([]), { totalItems: 0, totalPrice: 0 });
});

test('product variants compare product id, size, sugar and ice', () => {
  const regular = { id: 1 };
  assert.equal(isSameProductVariant(regular, { product_id: '1' }), true);
  assert.equal(isSameProductVariant(regular, { id: 1, size: 'Large' }), false);
  assert.equal(isSameProductVariant(regular, { id: 2 }), false);
  assert.equal(isSameProductVariant(regular, { id: 1, sugar: '0%' }), false);
});
