// Event dates: once-off, multi-day and repeating, worked out from Canberra dates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { upcoming, whenText, repeatText } from '../src/lib/events.js';
import { shapeEvent, shapeAttraction } from '../src/lib/strapi.js';

const starts = (list) => list.map((x) => x.start);

test('a once-off event shows until its day has passed', () => {
  const dates = [{ start_date: '2026-12-20', starts_at: '18:00:00.000', ends_at: '20:00:00.000' }];
  assert.deepEqual(upcoming(dates, [], '2026-12-20'), [{ start: '2026-12-20', end: '2026-12-20', startsAt: '18:00', endsAt: '20:00' }]);
  assert.deepEqual(upcoming(dates, [], '2026-12-21'), []);
});

test('a multi-day event stays on until its last day', () => {
  const dates = [{ start_date: '2027-01-09', end_date: '2027-01-10' }];
  assert.deepEqual(starts(upcoming(dates, [], '2027-01-10')), ['2027-01-09']);
  assert.deepEqual(upcoming(dates, [], '2027-01-11'), []);
  assert.equal(whenText({ start: '2027-01-09', end: '2027-01-10', startsAt: '10:00', endsAt: '16:00' }), 'Sat 9 Jan 2027 to Sun 10 Jan 2027, 10:00 am to 4:00 pm');
});

test('weekly and fortnightly repeats, with an end date and a skipped date', () => {
  const weekly = [{ start_date: '2026-12-19', repeats: 'weekly', repeat_until: '2027-01-09' }];
  assert.deepEqual(starts(upcoming(weekly, ['2027-01-02'], '2026-12-20')), ['2026-12-26', '2027-01-09']);
  const fortnight = [{ start_date: '2026-12-19', repeats: 'fortnightly' }];
  assert.deepEqual(starts(upcoming(fortnight, [], '2026-12-18', 30)), ['2026-12-19', '2027-01-02', '2027-01-16']);
  assert.equal(repeatText(weekly[0]), 'Every Saturday, until 9 Jan 2027');
  assert.equal(repeatText(fortnight[0]), 'Every second Saturday');
});

test('monthly repeats keep the same week and weekday, and skip months without one', () => {
  const first = [{ start_date: '2026-12-05', repeats: 'monthly' }]; // 1st Saturday
  assert.deepEqual(starts(upcoming(first, [], '2026-12-18', 100)), ['2027-01-02', '2027-02-06', '2027-03-06']);
  assert.equal(repeatText(first[0]), 'First Saturday of the month');
  const fifth = [{ start_date: '2027-01-30', repeats: 'monthly' }]; // 5th Saturday: only some months have one
  assert.deepEqual(starts(upcoming(fifth, [], '2027-01-01', 220)), ['2027-01-30', '2027-05-29', '2027-07-31']);
});

test('daylight saving never moves a time: times are kept as Canberra wall-clock times', () => {
  // 4 Oct 2026 is the first day of daylight saving; the event still reads 9:00 am.
  const [run] = upcoming([{ start_date: '2026-10-04', starts_at: '09:00:00.000' }], [], '2026-10-04');
  assert.equal(whenText(run), 'Sun 4 Oct 2026, from 9:00 am');
});

test('an event keeps listed links and plain names, and only https links', () => {
  const e = shapeEvent({ slug: 'fair', name: 'Fair', ticketed: true, ticket_url: 'http://x', cost: ' Free ', venue_organisation: { slug: 'hall', name: 'Hall' },
    people: [{ role: 'operator', organisation: { slug: 'hall', name: 'Hall' } }, { role: 'participant', name: 'Weston Creek Singers' }, { role: 'participant' }] });
  assert.equal(e.ticketUrl, '');
  assert.equal(e.cost, 'Free');
  assert.deepEqual(e.venue, { slug: 'hall', name: 'Hall' });
  assert.deepEqual(e.people.map((w) => [w.role, w.name, !!w.listing]), [['operator', 'Hall', true], ['participant', 'Weston Creek Singers', false]]);
});

test('an attraction place is a place under Attractions', () => {
  const a = shapeAttraction({ slug: 'g', name: 'G', place_class: 'business', location: { suburb: { slug: 'duffy', name: 'Duffy' } } });
  assert.equal(a.placeClass, 'attraction');
  assert.equal(a.href, '/attractions/g/');
  assert.equal(a.attraction, true);
});

test('an event poster keeps its words as alt text, or names the event', () => {
  const file = { url: '/sample/p.png', width: 600, height: 850 };
  assert.equal(shapeEvent({ slug: 'f', name: 'Fair', poster: { ...file, alternativeText: 'Fair, 9 Jan' } }).poster.alt, 'Fair, 9 Jan');
  assert.equal(shapeEvent({ slug: 'f', name: 'Fair', poster: file }).poster.alt, 'Poster for Fair');
  assert.equal(shapeEvent({ slug: 'f', name: 'Fair' }).poster, null);
});

test('dates in the current week (Monday to Sunday) read "This Saturday"', () => {
  const today = '2026-12-18'; // a Friday
  assert.equal(whenText({ start: '2026-12-19', end: '2026-12-19', startsAt: '08:00', endsAt: '12:00' }, today), 'This Saturday, 8:00 am to 12:00 pm');
  assert.equal(whenText({ start: '2026-12-18', end: '2026-12-18', startsAt: '18:00' }, today), 'This Friday, from 6:00 pm');
  assert.equal(whenText({ start: '2026-12-19', end: '2026-12-20' }, today), 'This Saturday to Sunday');
  assert.equal(whenText({ start: '2026-12-20', end: '2026-12-22' }, today), 'This Sunday to Tue 22 Dec 2026');
  assert.equal(whenText({ start: '2026-12-21', end: '2026-12-21' }, today), 'Mon 21 Dec 2026', 'next Monday is next week');
  assert.equal(whenText({ start: '2026-12-27', end: '2026-12-27' }, '2026-12-27'), 'This Sunday', 'a Sunday is the end of its own week');
  assert.equal(whenText({ start: '2026-12-19', end: '2026-12-19' }), 'Sat 19 Dec 2026', 'no today, full date');
});
