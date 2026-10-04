import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { available, filterProducts, products } from './catalog';
import { addItem, emptyStore, MAX_QUANTITY, sanitizeStore, totals } from './store';
import { parsePreferences, recommend } from './assistant';

describe('catalog contract', () => {
  it('ships a unique catalog with local retailer images and valid sample prices', () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    for (const product of products) {
      expect(Number.isSafeInteger(product.price) && product.price > 0).toBe(true);
      expect(existsSync(resolve('public', product.image))).toBe(true);
      expect(new URL(product.imageSource).hostname).toMatch(/stockx\.com|nike\.com/);
      expect(product.unavailableSizes.every((size) => product.sizes.includes(size))).toBe(true);
    }
  });
  it('combines brand, size, price, search, sale and sort without mutating the catalog', () => {
    const original = products.map((p) => p.id);
    const result = filterProducts(
      new URLSearchParams('brand=Nike&size=9&max=120&sale=true&sort=price-asc'),
    );
    expect(result.map((p) => p.id)).toEqual(['dunk-panda']);
    expect(filterProducts(new URLSearchParams('q=nonexistent'))).toHaveLength(0);
    expect(filterProducts(new URLSearchParams('q=white%20black')).map((p) => p.id)).toEqual([
      'dunk-panda',
      'samba-og',
      'air-force-white',
      'chuck-70',
    ]);
    expect(products.map((p) => p.id)).toEqual(original);
  });
});
describe('size-aware cart and integer money', () => {
  it('merges the same size, keeps other sizes separate, and caps repeated adds', () => {
    let cart = addItem([], 'jordan-1-chicago', 9);
    cart = addItem(cart, 'jordan-1-chicago', 10);
    for (let i = 0; i < 10; i++) cart = addItem(cart, 'jordan-1-chicago', 9);
    expect(cart).toEqual([
      { productId: 'jordan-1-chicago', size: 9, quantity: MAX_QUANTITY },
      { productId: 'jordan-1-chicago', size: 10, quantity: 1 },
    ]);
    expect(addItem(cart, 'missing', 9)).toBe(cart);
    expect(addItem(cart, 'jordan-1-chicago', 6.5)).toBe(cart);
  });
  it('applies discounts and the shipping threshold consistently', () => {
    expect(totals([], 'ROTATION10')).toEqual({ subtotal: 0, discount: 0, shipping: 0, total: 0 });
    expect(totals([{ productId: 'samba-og', size: 9, quantity: 1 }], ' rotation10 ')).toEqual({
      subtotal: 10000,
      discount: 1000,
      shipping: 800,
      total: 9800,
    });
    expect(totals([{ productId: 'nb-2002r', size: 9, quantity: 1 }], 'ROTATION10')).toEqual({
      subtotal: 15000,
      discount: 1500,
      shipping: 0,
      total: 13500,
    });
    expect(totals([{ productId: 'samba-og', size: 9, quantity: 1 }], 'FAKE').discount).toBe(0);
  });
});
describe('browser state validation', () => {
  it('rejects broken versions and repairs malformed values without crashing', () => {
    for (const value of [null, 0, 'bad', [], { version: 2 }])
      expect(sanitizeStore(value)).toEqual(emptyStore());
    const item = { productId: 'samba-og', size: 9, quantity: 1 };
    const repaired = sanitizeStore({
      version: 1,
      cart: [
        item,
        item,
        { ...item, size: 99 },
        { ...item, quantity: -1 },
        { ...item, quantity: 100 },
        null,
      ],
      saved: ['missing', 'samba-og', 'samba-og'],
      compare: products.map((p) => p.id),
      orders: [{ id: 'oops' }, null],
    });
    expect(repaired.cart).toEqual([item]);
    expect(repaired.saved).toEqual(['samba-og']);
    expect(repaired.compare).toHaveLength(3);
    expect(repaired.orders).toEqual([]);
  });
  it('keeps valid orders and rejects inconsistent totals', () => {
    const order = {
      id: 'SNK-1234',
      createdAt: '2026-10-04T00:00:00Z',
      items: [{ productId: 'samba-og', size: 9, quantity: 1 }],
      ...totals([{ productId: 'samba-og', size: 9, quantity: 1 }]),
    };
    expect(sanitizeStore({ ...emptyStore(), orders: [order] }).orders).toEqual([order]);
    expect(sanitizeStore({ ...emptyStore(), orders: [{ ...order, total: 1 }] }).orders).toEqual([]);
  });
});
describe('catalog-grounded assistant', () => {
  it('extracts budget and size separately and preserves follow-up preferences', () => {
    expect(parsePreferences('Nike under $125 in size 9')).toEqual({
      brand: 'Nike',
      budget: 12500,
      size: 9,
    });
    expect(parsePreferences('make it white', { budget: 12500, size: 9 })).toEqual({
      budget: 12500,
      size: 9,
      color: 'white',
    });
    expect(parsePreferences('any brand, no budget', { brand: 'Nike', budget: 12000 })).toEqual({});
    expect(parsePreferences('start over', { color: 'white' })).toEqual({});
  });
  it('enforces hard constraints even when AI scores prefer a disallowed pair', () => {
    const result = recommend('Nike under $120 in size 9', {}, { 'jordan-4-bred': 10000 });
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(
      result.recommendations.every(
        ({ product }) =>
          product.brand === 'Nike' && product.price <= 12000 && available(product, 9),
      ),
    ).toBe(true);
    expect(recommend('under $0').recommendations).toHaveLength(0);
    expect(recommend('size 99').recommendations).toHaveLength(0);
  });
  it('explains the demo policy and never pretends to complete a real order', () => {
    const result = recommend('What about shipping?');
    expect(result.recommendations).toEqual([]);
    expect(result.text).toContain('no payment is collected');
  });
});
