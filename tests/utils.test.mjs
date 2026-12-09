import test from 'node:test';
import assert from 'node:assert/strict';
import { slugifyText, formatDate, safeJsonParse } from '../src/lib/utils.ts';

test('slugifyText creates URL-safe slugs', () => {
  assert.equal(slugifyText('TechFest 2026!'), 'techfest-2026');
  assert.equal(slugifyText('  Hello   World  '), 'hello-world');
  assert.equal(slugifyText('---Already-Slug---'), 'already-slug');
});

test('formatDate handles invalid values', () => {
  assert.equal(formatDate(''), '—');
  assert.equal(formatDate(null), '—');
  assert.equal(formatDate('not-a-date'), '—');
});

test('safeJsonParse returns fallback on invalid JSON', () => {
  assert.deepEqual(safeJsonParse('{bad', { ok: true }), { ok: true });
  assert.deepEqual(safeJsonParse('{"a":1}', {}), { a: 1 });
});
