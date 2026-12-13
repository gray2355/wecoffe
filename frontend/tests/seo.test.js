import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getPageSeo, getSiteOrigin, isProductPath } from '../src/config/seo.js';
import { getProductSeo } from '../src/utils/seoHelpers.js';
import { createSitemap } from '../scripts/sitemap.js';

const origin = 'https://wecoffee.example';
const product = { id: 12, name: 'Cafe Latte', description: 'Kopi susu', price: '23000.00', image: 'products/latte.webp', is_available: true };

test('public pages have unique titles and private routes are noindex', () => {
  const pages = ['/', '/menu', '/ai-assistant'].map(getPageSeo);
  assert.equal(new Set(pages.map((page) => page.title)).size, 3);
  assert.ok(pages.every((page) => page.indexable));
  for (const path of ['/login', '/register', '/keranjang', '/checkout', '/pembayaran/berhasil', '/pesanan', '/profil', '/admin/login', '/admin/dashboard', '/unknown']) {
    assert.equal(getPageSeo(path).indexable, false);
  }
  assert.equal(getPageSeo('/MENU/').path, '/menu');
  assert.equal(isProductPath('/produk/12'), true);
  assert.equal(isProductPath('/admin/produk'), false);
});

test('product metadata reflects real API values', () => {
  const seo = getProductSeo({ product, productId: '12', status: 'success', origin });
  assert.equal(seo.title, 'Cafe Latte | Menu WeCoffee');
  assert.equal(seo.description, 'Kopi susu');
  assert.equal(seo.image, `${origin}/storage/products/latte.webp`);
  assert.equal(seo.structuredData.offers.price, 23000);
  assert.equal(seo.structuredData.offers.priceCurrency, 'IDR');
  assert.equal(seo.structuredData.offers.availability, 'https://schema.org/InStock');
});

test('loading, invalid and changed product routes never reuse old product schema', () => {
  for (const status of ['loading', 'error', 'success']) {
    const seo = getProductSeo({ product, productId: '99', status, errorStatus: 404, origin });
    assert.equal(seo.structuredData, undefined);
    assert.equal(seo.image, undefined);
    assert.equal(seo.indexable, status !== 'error');
  }
  const temporaryError = getProductSeo({ product: null, productId: '12', status: 'error', errorStatus: 503, origin });
  assert.equal(temporaryError.indexable, true);
});

test('product schema does not invent prices, availability or reviews', () => {
  const seo = getProductSeo({ product: { ...product, price: null, is_available: undefined }, productId: '12', status: 'success', origin });
  assert.equal(seo.structuredData.offers, undefined);
  assert.equal(seo.structuredData.aggregateRating, undefined);
});

test('site origin must be valid and sitemap includes only public and valid product paths', () => {
  assert.equal(getSiteOrigin('https://wecoffee.example/'), origin);
  assert.equal(getSiteOrigin('https://wecoffee.example/path'), '');
  assert.equal(getSiteOrigin('javascript:alert(1)'), '');
  assert.equal(createSitemap(''), null);
  const xml = createSitemap(origin, '12, 12, 23, /admin, <bad>');
  assert.match(xml, /https:\/\/wecoffee\.example\/menu/);
  assert.equal(xml.match(/\/produk\/12</g).length, 1);
  assert.match(xml, /\/produk\/23</);
  assert.doesNotMatch(xml, /admin|bad|checkout/);
});
