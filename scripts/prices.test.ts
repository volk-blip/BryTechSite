// node --experimental-strip-types --test scripts/prices.test.ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { COPY, formatPrice, partPrice, pricesFor, quoteFor } from '../src/site/content.ts';

const LANGS = ['en', 'ru', 'uk', 'he'] as const;

test('Ukrainian shows hryvnias, the other languages shekels', () => {
  assert.deepEqual(LANGS.map((l) => pricesFor(l).cur), ['ILS', 'ILS', 'UAH', 'ILS']);
  assert.equal(formatPrice(9500, 'he'), '₪9,500');
  assert.equal(formatPrice(128000, 'uk'), '128\u00a0000\u00a0₴');
  assert.equal(formatPrice(750, 'uk'), '750\u00a0₴');
  assert.ok(!JSON.stringify(COPY.uk).includes('₪'));
  for (const l of ['en', 'ru', 'he'] as const) assert.ok(!JSON.stringify(COPY[l]).includes('₴'));
});

test('in both lists a package saves what it says and beats buying its parts', () => {
  for (const l of ['he', 'uk'] as const) {
    for (const k of pricesFor(l).packages) {
      assert.equal(k.saves, k.parts.reduce((s, id) => s + partPrice(id, false, l), 0) - k.price);
      assert.ok(k.price < k.parts.reduce((s, id) => s + partPrice(id, true, l), 0), `${l} ${k.id}`);
      assert.equal(quoteFor(k.parts, l).total, k.price);
    }
  }
});
