import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCategoryLabel, matchesCategory, getProductImage, formatPrice } from '../src/utils/menuHelpers.js';

test('menu category normalization and filtering', () => {
  assert.equal(getCategoryLabel('Non Coffee'), 'Non-Coffee');
  assert.equal(matchesCategory({ category: { name: 'Non Coffee' } }, 'Non-Coffee'), true);
  assert.equal(matchesCategory({ category: 'Snack' }, 'Coffee'), false);
});

test('product images preserve URLs and use storage for relative paths', () => {
  assert.equal(getProductImage({ image: 'products/a.jpg' }), '/storage/products/a.jpg');
  assert.equal(getProductImage({ image_url: 'https://example.com/a.jpg' }), 'https://example.com/a.jpg');
});

test('price formatter returns Indonesian currency', () => {
  assert.match(formatPrice(23000), /Rp\s*23\.000/);
});
