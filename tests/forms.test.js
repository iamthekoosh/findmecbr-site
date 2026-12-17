import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { prepare, rateLimited, visitorOf, handleForm } from '../forms.mjs';

test('a report needs words, and a valid email if one is given', () => {
  assert.ok(prepare('report', { what: '' }).errors.what);
  assert.ok(prepare('report', { what: 'Closed now', contact: 'not-an-email' }).errors.contact);
  const ok = prepare('report', { what: 'Closed now', place: 'a-cafe' }, { id: 'doc123', org: false });
  assert.equal(ok.collection, 'correction-reports');
  assert.equal(ok.data.place, 'doc123');
  assert.equal(ok.data.contact, null);
});

test('a suggestion needs a name, suburbs and contact', () => {
  assert.equal(Object.keys(prepare('suggest', {}).errors).length, 3);
  assert.equal(prepare('suggest', { name: 'X', suburbs: 'Weston', contact: '0400' }).collection, 'listing-submissions');
});

test('a claim must be about a published listing', () => {
  assert.ok(prepare('claim', { person: 'A', email: 'a@b.co', role: 'Owner' }, null).errors.form);
  const ok = prepare('claim', { person: 'A', email: 'a@b.co', role: 'Owner' }, { id: 'doc123', org: true });
  assert.equal(ok.collection, 'business-claims');
  assert.equal(ok.data.organisation, 'doc123', 'an organisation is linked as one');
  assert.equal(prepare('report', { what: 'Moved', place: 'g' }, { id: 'att1', org: false, att: true }).data.attraction, 'att1', 'an attraction place is linked as one');
  assert.equal('place' in ok.data, false);
});

test('long text is cut to size', () => {
  assert.equal(prepare('report', { what: 'x'.repeat(5000) }).data.details.length, 2000);
});

test('unknown forms are refused', () => {
  assert.ok(prepare('admin', {}).errors);
});

test('five submissions per visitor every ten minutes', () => {
  const t = 1_000_000;
  for (let i = 0; i < 5; i++) assert.equal(rateLimited('v1', t + i), false);
  assert.equal(rateLimited('v1', t + 10), true);
  assert.equal(rateLimited('v2', t + 10), false, 'other visitors are not affected');
  assert.equal(rateLimited('v1', t + 11 * 60 * 1000), false, 'allowed again after the window');
});

test('the visitor is the address Cloudflare reports, not the Cloudflare edge', () => {
  const edge = '172.68.10.20';
  assert.equal(visitorOf({ headers: { 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': edge }, socket: { remoteAddress: '10.0.1.5' } }), '203.0.113.7');
  assert.equal(visitorOf({ headers: { 'x-forwarded-for': '198.51.100.4, 172.68.10.20' }, socket: { remoteAddress: '10.0.1.5' } }), '198.51.100.4');
  assert.equal(visitorOf({ headers: {}, socket: { remoteAddress: '127.0.0.1' } }), '127.0.0.1');
});

test('a body that is valid JSON but not an object is refused, not a crash', async () => {
  for (const raw of ['null', '1', '"x"']) {
    const req = Object.assign(new EventEmitter(), { url: '/api/forms/report', headers: {} });
    const status = await new Promise((done) => {
      handleForm(req, { writeHead: done, end() {} }, '.');
      req.emit('data', Buffer.from(raw)); req.emit('end');
    });
    assert.equal(status, 400, raw);
  }
});
