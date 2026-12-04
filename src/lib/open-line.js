// The one-line open status on result cards: "Open now · Until 10:00 pm" or "Closed · Opens Sat 7:00 am".
// Cards carry their hours in data-open (and any exceptions in data-exceptions); the line is
// filled in the visitor's browser in Canberra time, like the live status on the place page.
// A card with no hours has no line. Without JavaScript the line stays empty and hidden.
import { liveStatus, canberraNow } from './live-hours.js';

// Search data keeps hours short, as [day, opens, closes]; place pages use objects.
const asHours = (list) => list.map((h) => (Array.isArray(h) ? { day: h[0], opens: h[1], closes: h[2] } : h));

export function paintOpenLines(root = document) {
  const now = canberraNow();
  for (const el of root.querySelectorAll('[data-open]')) {
    let s = null;
    try { s = liveStatus(asHours(JSON.parse(el.dataset.open)), JSON.parse(el.dataset.exceptions || '[]'), now); } catch {}
    if (!s) { el.hidden = true; continue; }
    el.dataset.state = s.state;
    el.innerHTML = '';
    const word = document.createElement('b');
    word.textContent = s.text;
    el.append(word);
    if (s.detail) el.append(` · ${s.detail}`);
    el.hidden = false;
  }
}

// Paint now and every minute after, so a card left open doesn't go stale.
export function startOpenLines() {
  paintOpenLines();
  setInterval(paintOpenLines, 60_000);
}
