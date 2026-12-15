import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toStrapi, fromStrapi, differs, FIELDS } from '../edit.mjs';

test('a save holds only known fields, in the form Strapi wants', () => {
  const { data } = toStrapi({
    phone: ' 02 6288 0000 ', email: '', slug: 'nope',
    opening_hours: [{ weekday: 'monday', open: true, all_day: false, opens_at: '09:00', closes_at: '', label: '', checked_at: '', id: 4 }, { weekday: 'sunday', open: false, checked_at: '2026-11-01' }],
  }, '2026-12-16');
  assert.deepEqual(data, {
    phone: '02 6288 0000', email: null,
    opening_hours: [
      { weekday: 'monday', open: true, all_day: false, opens_at: '09:00:00.000', closes_at: null, label: null, checked_at: '2026-12-16' },
      { weekday: 'sunday', open: false, all_day: false, opens_at: null, closes_at: null, label: null, checked_at: '2026-11-01' },
    ],
  });
});

test('nothing to save, a broken list and a tile with no tag are refused', () => {
  for (const bad of [undefined, null, {}, { slug: 'x' }, { opening_hours: null }, { facts: 'x' }, { facts: [null] }, { facts: [{ tag: '', subtitle: 'Thai' }] }]) assert.ok(toStrapi(bad).error, JSON.stringify(bad));
  assert.deepEqual(toStrapi({ facts: [] }).data, { facts: [] });
});

test('a place survives the trip to the page and back', () => {
  const doc = { name: 'A', hours_see_website: null, facts: [{ id: 1, name: 'Thai', subtitle: null, tag: { documentId: 't1' } }], opening_hours: [{ weekday: 'monday', open: null, all_day: false, opens_at: '09:00:00.000', closes_at: '17:30:00.000', label: null, checked_at: '2026-11-01' }] };
  const page = fromStrapi(doc);
  assert.equal(page.opening_hours[0].open, true, 'hours from before the switch are open');
  const { data } = toStrapi(page);
  assert.deepEqual(data.facts, [{ tag: 't1', subtitle: null }]);
  assert.deepEqual(data.opening_hours[0], { ...doc.opening_hours[0], open: true });
  assert.equal(Object.keys(data).length, FIELDS.length);
});

test('two versions match when only Strapi\'s ids and dates differ', () => {
  assert.equal(differs({ id: 1, updatedAt: 'a', facts: [{ id: 2, subtitle: 'x' }] }, { id: 9, updatedAt: 'b', facts: [{ id: 8, subtitle: 'x' }] }), false);
  assert.equal(differs({ phone: '1' }, { phone: '2' }), true);
});
