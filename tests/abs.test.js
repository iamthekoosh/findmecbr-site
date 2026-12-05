import { test } from 'node:test';
import assert from 'node:assert/strict';
import { absStats, addAbsStats } from '../src/lib/abs.js';

const abs = {
  '80133': { name: 'Weston (ACT)', G01: { 'Total persons': 3800 }, G02: { 'Median age of persons': 42, 'Median rent ($/weekly)': 420, 'Median total household income ($/weekly)': 2324 } },
  '80041': { name: 'Coombs', G01: { 'Total persons': 4851 }, G02: { 'Median age of persons': 30, 'Median rent ($/weekly)': 0 } },
};

test('matches "Weston (ACT)" to Weston and formats the figures', () => {
  const s = absStats(abs, 'Weston');
  assert.deepEqual(s.map((x) => x.value), ['3,800', '42', '$420', '$2,324']);
  assert.equal(s[0].url, 'https://abs.gov.au/census/find-census-data/quickstats/2021/SAL80133');
});

test('leaves out missing or zero figures, and unknown suburbs', () => {
  assert.deepEqual(absStats(abs, 'Coombs').map((x) => x.label), ['People', 'Median age']);
  assert.deepEqual(absStats(abs, 'Nowhere'), []);
  assert.deepEqual(absStats(null, 'Weston'), []);
});

test('a suburb with under 200 people at the census shows nothing', () => {
  assert.deepEqual(absStats({ '80999': { name: 'Whitlam', G01: { 'Total persons': 7 }, G02: { 'Median age of persons': 27 } } }, 'Whitlam'), []);
});

test('figures entered in Strapi win', () => {
  const sub = [{ name: 'Weston', stats: [{ value: '1', label: 'Hand' }] }, { name: 'Coombs', stats: [] }];
  addAbsStats(sub, abs);
  assert.equal(sub[0].stats[0].label, 'Hand');
  assert.equal(sub[1].stats.length, 2);
});
