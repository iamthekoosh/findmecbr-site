// Event dates: once-off, several days in a row, or repeating (weekly, fortnightly, or monthly on the same weekday).
// Dates and times are Canberra wall-clock values ("2027-01-09", "10:00"), never converted, so daylight saving can't
// move them. "Today" is the Canberra date. Pure functions, tested in tests/events.test.js.
import { shortDate, clock, DAY_NAMES } from './format.js';

const toDay = (iso) => new Date(`${String(iso).slice(0, 10)}T00:00:00Z`);
const iso = (d) => d.toISOString().slice(0, 10);
export const addDays = (date, n) => { const d = toDay(date); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth'];

// The nth (1-5) given weekday of a month, or null when that month has no such day (a fifth Saturday).
function nthWeekday(year, month, weekday, n) {
  const first = new Date(Date.UTC(year, month, 1));
  const d = new Date(Date.UTC(year, month, 1 + ((weekday - first.getUTCDay() + 7) % 7) + (n - 1) * 7));
  return d.getUTCMonth() === month ? iso(d) : null;
}

// Every run of one date row from its start up to `last` (inclusive), as { start, end }.
function runs(row, last) {
  const start = String(row.start_date).slice(0, 10);
  const until = row.repeat_until && row.repeat_until < last ? String(row.repeat_until).slice(0, 10) : last;
  const repeats = row.repeats && row.repeats !== 'none' ? row.repeats : null;
  if (!repeats) return [{ start, end: row.end_date && row.end_date > start ? String(row.end_date).slice(0, 10) : start }];
  const out = [];
  if (repeats === 'monthly') {
    const s = toDay(start);
    const weekday = s.getUTCDay();
    const n = Math.ceil(s.getUTCDate() / 7);
    for (let i = 0; i < 1200; i++) {
      const y = s.getUTCFullYear() + Math.floor((s.getUTCMonth() + i) / 12);
      const day = nthWeekday(y, (s.getUTCMonth() + i) % 12, weekday, n);
      if (day && day > until) break;
      if (day) out.push({ start: day, end: day });
    }
  } else {
    const step = repeats === 'fortnightly' ? 14 : 7;
    for (let day = start; day <= until; day = addDays(day, step)) out.push({ start: day, end: day });
  }
  return out;
}

// The event's dates that haven't finished by `today`, soonest first, up to `days` ahead (a year by default).
// Each has start and end dates and its times ("10:00", or '' when not set). A skipped date drops that run.
export function upcoming(dates = [], skips = [], today, days = 366) {
  const last = addDays(today, days);
  const skipped = new Set(skips.map((s) => String(s.on_date ?? s).slice(0, 10)));
  return dates.filter((r) => r?.start_date)
    .flatMap((r) => runs(r, last).map((x) => ({ ...x, startsAt: r.starts_at ? String(r.starts_at).slice(0, 5) : '', endsAt: r.ends_at ? String(r.ends_at).slice(0, 5) : '' })))
    .filter((x) => x.end >= today && x.start <= last && !skipped.has(x.start))
    .sort((a, b) => a.start.localeCompare(b.start) || a.startsAt.localeCompare(b.startsAt));
}

// "Sat 9 Jan 2027" style, with the weekday.
// Within the week (Monday to Sunday) that holds today, a date reads "This Saturday" (owner's choice).
// The 3 am rebuild each night keeps this right as the week moves on.
const thisWeek = (date, today) => {
  if (!today || date < today) return false;
  const sunday = addDays(today, (7 - toDay(today).getUTCDay()) % 7);
  return date <= sunday;
};
const dayText = (date, today, first = true) => thisWeek(date, today)
  ? `${first ? 'This ' : ''}${DAY_NAMES[toDay(date).getUTCDay()]}`
  : `${DAY_NAMES[toDay(date).getUTCDay()].slice(0, 3)} ${shortDate(date)}`;

// One run in words: "Sat 9 Jan 2027, 10:00 am to 4:00 pm", or "Sat 9 Jan 2027 to Sun 10 Jan 2027, 10:00 am to 4:00 pm".
// Given today: "This Saturday, 8:00 am to 12:00 pm", or "This Saturday to Sunday, …".
export function whenText(run, today) {
  const days = run.end && run.end !== run.start ? `${dayText(run.start, today)} to ${dayText(run.end, today, !thisWeek(run.start, today))}` : dayText(run.start, today);
  const times = run.startsAt ? (run.endsAt ? `${clock(run.startsAt)} to ${clock(run.endsAt)}` : `from ${clock(run.startsAt)}`) : '';
  return times ? `${days}, ${times}` : days;
}

// How a repeating row repeats, in words: "Every Saturday", "Every second Saturday", "First Saturday of the month", with "until 27 Feb 2027".
export function repeatText(row) {
  if (!row?.repeats || row.repeats === 'none') return '';
  const d = toDay(row.start_date);
  const day = DAY_NAMES[d.getUTCDay()];
  const text = row.repeats === 'weekly' ? `Every ${day}` : row.repeats === 'fortnightly' ? `Every second ${day}`
    : `${ORDINALS[Math.ceil(d.getUTCDate() / 7) - 1].replace(/^./, (c) => c.toUpperCase())} ${day} of the month`;
  return row.repeat_until ? `${text}, until ${shortDate(row.repeat_until)}` : text;
}
