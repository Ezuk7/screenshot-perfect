import { describe, expect, it } from 'vitest';
import { addCartItem, bundles, cartTotal, countdownParts, secondsToMidnight } from '../lib/store';

describe('daily local countdown', () => {
  it('counts to the next local midnight, not a fixed date', () => {
    expect(secondsToMidnight(new Date(2026, 11, 7, 18, 17, 50))).toBe(20530);
    expect(countdownParts(20530)).toEqual(['05', '42', '10']);
  });
  it('starts a new cycle at midnight', () => {
    expect(secondsToMidnight(new Date(2026, 11, 8, 0, 0, 0))).toBe(86400);
    expect(countdownParts(86400)).toEqual(['24', '00', '00']);
  });
  it('continues from the current local time on refresh', () => {
    expect(secondsToMidnight(new Date(2026, 11, 7, 23, 59, 59))).toBe(1);
    expect(secondsToMidnight(new Date(2026, 11, 7, 23, 59, 59, 900))).toBe(1);
  });
});
describe('bundle prices and selected cart options', () => {
  it.each([[0, 97, 129, 32], [1, 179, 258, 79], [2, 259, 387, 128]])('prices bundle %i', (index, price, compare, save) => {
    const bundle = bundles[index];
    expect(bundle?.price).toBe(price);
    expect(bundle?.compare).toBe(compare);
    expect(bundle?.save).toBe(save);
    expect((bundle?.compare ?? 0) - (bundle?.price ?? 0)).toBe(save);
  });
  it('keeps color and bundle separate, and combines matching selections', () => {
    let items = addCartItem([], 'Pure White', bundles[1]);
    items = addCartItem(items, 'Pure Blue', bundles[2]);
    items = addCartItem(items, 'Pure White', bundles[1]);
    expect(items).toEqual([
      { color: 'Pure White', bundleCount: 2, price: 179, quantity: 2 },
      { color: 'Pure Blue', bundleCount: 3, price: 259, quantity: 1 },
    ]);
    expect(cartTotal(items)).toBe(617);
  });
});
