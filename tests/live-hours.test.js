import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liveStatus, canberraNow, clockText } from '../src/lib/live-hours.js';

// FoodWorks Holder: Mon–Sat 7:30am–8:30pm, Sun 8am–8pm.
const hours = [0, 1, 2, 3, 4, 5, 6].map((day) => (day === 0 ? { day, opens: '08:00', closes: '20:00' } : { day, opens: '07:30', closes: '20:30' }));
const at = (date, day, hhmm) => ({ date, day, minutes: Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3)) });

test('open, closing soon, opening soon and closed', () => {
  assert.deepEqual(liveStatus(hours, [], at('2026-11-23', 1, '12:00')), { state: 'open', text: 'Open now', detail: 'Until 8:30 pm' });
  assert.equal(liveStatus(hours, [], at('2026-11-23', 1, '20:05')).text, 'Closing in 25 mins');
  assert.equal(liveStatus(hours, [], at('2026-11-23', 1, '20:29')).text, 'Closing in 1 min');
  assert.equal(liveStatus(hours, [], at('2026-11-23', 1, '07:00')).text, 'Opening in 30 mins');
  assert.deepEqual(liveStatus(hours, [], at('2026-11-23', 1, '05:00')), { state: 'closed', text: 'Closed', detail: 'Opens 7:30 am' });
  assert.equal(liveStatus(hours, [], at('2026-11-22', 0, '21:00')).detail, 'Opens tomorrow 7:30 am');
});

test('no hours shows nothing; a day with no hours points to the next open day', () => {
  assert.equal(liveStatus([], [], at('2026-11-23', 1, '12:00')), null);
  const weekdays = hours.filter((h) => h.day >= 1 && h.day <= 5);
  assert.equal(liveStatus(weekdays, [], at('2026-11-21', 6, '12:00')).detail, 'Opens Mon 7:30 am');
});

test('an exception for today wins over the usual hours', () => {
  assert.equal(liveStatus(hours, [{ date: '2026-12-25', closed: true }], at('2026-12-25', 5, '12:00')).text, 'Closed');
  assert.equal(liveStatus(hours, [{ date: '2026-12-24', closed: false, opens: '07:30', closes: '16:00' }], at('2026-12-24', 4, '15:30')).text, 'Closing in 30 mins');
});

test('Canberra time and clock text', () => {
  assert.deepEqual(canberraNow(new Date('2026-11-22T13:15:00Z')), { date: '2026-11-23', day: 1, minutes: 15 });
  assert.equal(clockText(450), '7:30 am');
  assert.equal(clockText(1200), '8:00 pm');
  assert.equal(clockText(720), '12:00 pm');
});

test('24 hours: every day open all day reads "Open 24 hours"', async () => {
  const { liveStatus } = await import('../src/lib/live-hours.js');
  const hours = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, opens: '00:00', closes: '24:00' }));
  const s = liveStatus(hours, [], { date: '2026-11-25', day: 3, minutes: 23 * 60 + 30 });
  assert.equal(s.text, 'Open 24 hours');
});

test('24 hours one day, then normal hours: open until the next close', async () => {
  const { liveStatus } = await import('../src/lib/live-hours.js');
  const hours = [{ day: 3, opens: '00:00', closes: '24:00' }, { day: 4, opens: '00:00', closes: '22:00' }];
  const s = liveStatus(hours, [], { date: '2026-11-25', day: 3, minutes: 23 * 60 + 30 });
  assert.equal(s.state, 'open');
  assert.equal(s.detail, 'Until tomorrow 10:00 pm');
});

test('the week list shows "24 hours"', async () => {
  const { weekHours } = await import('../src/lib/format.js');
  const w = weekHours([{ day: 1, opens: '00:00', closes: '24:00' }]);
  assert.equal(w[0].text, '24 hours');
});

test('start-only sessions (church services) give no open or closed status', () => {
  const now = at('2026-11-22', 0, '09:45');
  assert.equal(liveStatus([{ day: 0, opens: '09:30', closes: '' }], [], now), null);
  // Alongside timed hours, only the timed ones count.
  assert.equal(liveStatus([{ day: 0, opens: '09:30', closes: '' }, { day: 0, opens: '09:00', closes: '17:00' }], [], now).text, 'Open now');
});

test('a special day can run past midnight', () => {
  const hours = [{ day: 4, opens: '11:00', closes: '22:00' }, { day: 5, opens: '11:00', closes: '22:00' }];
  const nye = [{ date: '2026-12-31', opens: '17:00', closes: '01:00' }];
  assert.equal(liveStatus(hours, nye, at('2026-12-31', 4, '23:30')).state, 'open');
  assert.equal(liveStatus(hours, nye, at('2027-01-01', 5, '00:30')).state, 'closing');
  assert.equal(liveStatus(hours, nye, at('2027-01-01', 5, '01:30')).state, 'closed');
});
