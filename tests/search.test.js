import { test } from 'node:test';
import assert from 'node:assert/strict';
import { search, parseQuery, isOpenNow } from '../src/lib/search.js';

const site = {
  suburbs: [{ slug: 'weston', name: 'Weston', lat: -35.336, lng: 149.059 }, { slug: 'rivett', name: 'Rivett', lat: -35.346, lng: 149.038 }],
  categories: [
    { slug: 'cafe', label: 'Cafe', plural: 'Cafes', kind: 'venue' },
    { slug: 'electrician', label: 'Electrician', plural: 'Electricians', kind: 'service' },
  ],
  tags: [{ slug: 'with-kids', label: 'With kids', group: 'occasion', question: 'who' }, { slug: 'step-free-entry', label: 'Step-free entry', group: 'feature' }, { slug: 'liquor', label: 'Liquor', group: 'feature' }],
  synonyms: [{ term: 'sparky', category: 'electrician' }, { term: 'cooleman court', suburb: 'weston' }, { term: 'beer', tag: 'liquor' }],
  places: [
    { slug: 'a-cafe', name: 'A Cafe', cat: 'cafe', type: 'physical', sub: 'weston', lat: -35.336, lng: 149.059, areas: [], short: 'Coffee', phone: '1', website: '', hours: [[1, '07:00', '15:00']],
      facts: { 'step-free-entry': 1 }, occ: ['with-kids'] },
    { slug: 'b-cafe', name: 'B Cafe', cat: 'cafe', type: 'physical', sub: 'rivett', lat: -35.346, lng: 149.038, areas: [], short: 'Toasties', phone: '', website: '', hours: [],
      facts: { liquor: 1 }, occ: [] },
    { slug: 'spark', name: 'Spark Co', cat: 'electrician', type: 'mobile', sub: 'duffy', lat: null, lng: null, areas: ['rivett'], short: '', phone: '1', website: '', hours: [], facts: {}, occ: [] },
  ],
};

test('synonyms and suburb names are understood', () => {
  const q = parseQuery('sparky servicing Rivett', site);
  assert.equal(q.cat, 'electrician');
  assert.equal(q.suburb, 'rivett');
});

test('a service only shows for suburbs it confirmed', () => {
  assert.deepEqual(search({ q: 'sparky in Rivett' }, site).results.map((p) => p.slug), ['spark']);
  assert.deepEqual(search({ q: 'sparky in Weston' }, site).results, []);
});

test('step-free needs the step-free tile', () => {
  assert.deepEqual(search({ cat: 'cafe', step: '1' }, site).results.map((p) => p.slug), ['a-cafe']);
});

test('unknown hours never count as open', () => {
  assert.equal(isOpenNow(site.places[1]), null);
  const monday9am = new Date('2026-11-23T09:00:00+11:00');
  assert.equal(isOpenNow(site.places[0], monday9am), true);
  assert.deepEqual(search({ cat: 'cafe', open: '1' }, site, { now: monday9am }).results.map((p) => p.slug), ['a-cafe']);
});

test('open now agrees with the card: past midnight and hours exceptions count', () => {
  const late = { hours: [[5, '17:00', '02:00']] };
  assert.equal(isOpenNow(late, new Date('2026-12-04T23:00:00+11:00')), true, 'Friday 11pm');
  assert.equal(isOpenNow(late, new Date('2026-12-05T01:30:00+11:00')), true, 'Saturday 1:30am, still Friday night');
  const shut = { hours: [[1, '07:00', '15:00']], ex: [{ date: '2026-11-23', closed: true }] };
  assert.equal(isOpenNow(shut, new Date('2026-11-23T09:00:00+11:00')), false, 'closed for the day');
});

test('ideas combine, and every one must match', () => {
  assert.deepEqual(search({ occ: 'with-kids' }, site).results.map((p) => p.slug), ['a-cafe']);
  assert.deepEqual(search({ occ: 'with-kids,rainy-day' }, site).results, []);
});

test('a suburb limits venues to that suburb', () => {
  assert.deepEqual(search({ q: 'cafes in Rivett' }, site).results.map((p) => p.slug), ['b-cafe']);
});

test('plain words search names and descriptions', () => {
  assert.deepEqual(search({ q: 'toasties' }, site).results.map((p) => p.slug), ['b-cafe']);
});

test('a synonym for a tile finds places that have it', () => {
  assert.equal(parseQuery('beer', site).has, 'liquor');
  assert.deepEqual(search({ q: 'beer' }, site).results.map((r) => r.slug), ['b-cafe']);
});

test('a tile title finds places that have that tile', () => {
  assert.equal(parseQuery('liquor', site).has, 'liquor');
  assert.deepEqual(search({ q: 'Liquor' }, site).results.map((r) => r.slug), ['b-cafe']);
  assert.equal(parseQuery('step-free entry', site).step, true);
  assert.deepEqual(search({ q: 'step-free entry' }, site).results.map((r) => r.slug), ['a-cafe']);
  assert.deepEqual(search({ q: 'liquor rivett' }, site).results.map((r) => r.slug), ['b-cafe']);
});

test('a tile title also finds places with that word in their name or description', () => {
  const place = (slug, name, short) => ({ ...site.places[1], slug, name, short, facts: {} });
  const s = { ...site, tags: [...site.tags, { slug: 'cuisine-thai', label: 'Thai', group: 'feature' }, { slug: 'deli', label: 'Deli', group: 'feature' }],
    places: [...site.places, place('thai-house', 'Thai House', ''), place('noodles', 'Noodle Bar', 'Thai and Lao food.'), place('pizza', 'Pizza Top', 'Pickup and delivery.')] };
  assert.deepEqual(search({ q: 'thai' }, s).results.map((r) => r.slug).sort(), ['noodles', 'thai-house']);
  assert.deepEqual(search({ q: 'thai cafe in rivett' }, s).results.map((r) => r.slug).sort(), ['noodles', 'thai-house']);
  assert.deepEqual(search({ q: 'deli' }, s).results, [], 'delivery is not deli');
  assert.deepEqual(search({ has: 'cuisine-thai' }, s).results, [], 'a link to a tile needs the tile');
});

test('a tile search leaves out child places that only get the tile from their parent', () => {
  const child = { ...site.places[1], slug: 'b-kiosk', name: 'B Kiosk', facts: { liquor: 1 }, parentFacts: ['liquor'] };
  const own = { ...site.places[1], slug: 'b-bar', name: 'B Bar', facts: { liquor: 1 } };
  const s = { ...site, places: [...site.places, child, own] };
  assert.deepEqual(search({ q: 'liquor' }, s).results.map((r) => r.slug).sort(), ['b-bar', 'b-cafe']);
  assert.deepEqual(search({ q: 'beer' }, s).results.map((r) => r.slug).sort(), ['b-bar', 'b-cafe']);
});

test('near me puts the closest places first and leaves out far ones', () => {
  // Standing in Rivett: B Cafe is next door, A Cafe is about 2.2 km away.
  const origin = { lat: -35.346, lng: 149.038, suburb: 'rivett' };
  const r = search({ cat: 'cafe', near: '1' }, site, { origin });
  assert.equal(r.cond.radius, 5);
  assert.deepEqual(r.results.map((p) => p.slug), ['b-cafe', 'a-cafe']);
  assert.deepEqual(search({ cat: 'cafe', near: '1', radius: '2' }, site, { origin }).results.map((p) => p.slug), ['b-cafe']);
  const far = { lat: -35.2, lng: 149.1, suburb: 'rivett' };
  assert.deepEqual(search({ cat: 'cafe', near: '1' }, site, { origin: far }).results, []);
  assert.deepEqual(search({ cat: 'cafe', near: '1', radius: 'any' }, site, { origin: far }).results.map((p) => p.slug), ['a-cafe', 'b-cafe']);
});

test('near me lists services that come to you after places with a distance', () => {
  const origin = { lat: -35.346, lng: 149.038, suburb: 'rivett' };
  assert.deepEqual(search({ near: '1' }, site, { origin }).results.map((p) => p.slug), ['b-cafe', 'a-cafe', 'spark']);
});

test('a place is found under its other categories too', () => {
  const club = { slug: 'club', name: 'The Club', cat: 'pub-club', cats: ['cafe'], type: 'physical', sub: 'weston', lat: -35.336, lng: 149.059, areas: [], short: '', phone: '1', website: '', hours: [], facts: {}, occ: [] };
  const withClub = { ...site, places: [...site.places, club] };
  assert.ok(search({ cat: 'cafe' }, withClub).results.some((p) => p.slug === 'club'));
});

test('tile subtitles are searchable', () => {
  const place = (slug, cat, facts, sub = 'weston') => ({ ...site.places[0], slug, name: slug, cat, sub, short: '', facts, occ: [] });
  const s = { ...site, categories: [...site.categories, { slug: 'massage', label: 'Massage', plural: 'Massage', kind: 'venue' }, { slug: 'chiro', label: 'Chiropractor', plural: 'Chiropractors', kind: 'venue' }],
    places: [
      place('plain', 'massage', {}), place('tree', 'massage', { massage: ['Massage', 'Remedial, hot stone and Thai'] }),
      place('spine', 'chiro', { massage: ['Massage', 'Remedial and sports'] }, 'rivett'),
      place('teeth', 'chiro', { fitted: ['Custom-Fitted Devices', 'Clear aligners'], liquor: 1 }),
      place('bar', 'cafe', { licensed: ['Licensed', 'Beer and wine'] }),
    ] };
  const find = (q) => search({ q }, s).results.map((r) => r.slug);
  assert.deepEqual(find('aligners'), ['teeth']);
  assert.deepEqual(find('ear'), [], '"ear" is not in "clear"');
  assert.deepEqual(find('devices'), [], 'a tile name on its own is not searched');
  assert.deepEqual(find('remedial massage').sort(), ['plain', 'spine', 'tree'], 'the category, and other places with the phrase in a tile');
  assert.equal(find('remedial massage').at(-1), 'plain', 'places whose tiles say so come first');
  assert.deepEqual(find('remedial massage in rivett'), ['spine']);
  assert.deepEqual(search({ q: 'remedial', cat: 'massage' }, s).results.map((r) => r.slug), ['tree', 'plain'], 'a picked category stays strict');
  assert.ok(find('beer').includes('bar'), 'a search word for a tile also looks in subtitles');
});

test('the public data leaves out subtitles that are prices or come from a centre', async () => {
  const { publicData, shapePlace } = await import('../src/lib/strapi.js');
  const f = (slug, extra) => ({ slug, label: slug, group: 'feature', subtitle: 'x', ...extra });
  const p = { ...shapePlace({ slug: 'a', name: 'A' }), facts: [f('own'), f('bare', { subtitle: '' }), f('centre', { from: 'CC' }), f('fuel-u91', { fuel: 'U91' })] };
  const out = publicData({ suburbs: [], pagedSuburbs: new Set(), categories: [], tags: [], synonyms: [], places: [p] });
  assert.deepEqual(out.places[0].facts, { own: ['own', 'x'], bare: 1, centre: 1, 'fuel-u91': 1 });
});

test('an organisation for all of Canberra shows in any suburb; one for set suburbs only there', () => {
  const org = { cat: 'cafe', org: 1, type: 'mobile', sub: null, lat: null, lng: null, short: '', phone: '', website: '', hours: [], facts: {}, occ: [] };
  const s = { ...site, places: [{ ...org, slug: 'wide', name: 'Helpers', areas: [], all: 1 }, { ...org, slug: 'local', name: 'Helpers Two', areas: ['rivett'] }] };
  assert.deepEqual(search({ q: 'helpers', suburb: 'weston' }, s).results.map((p) => p.slug), ['wide']);
  assert.deepEqual(search({ q: 'helpers', suburb: 'rivett' }, s).results.length, 2);
});
