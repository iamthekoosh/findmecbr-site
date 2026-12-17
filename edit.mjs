// The owner's edit page: /edit/?place=<slug> loads a place, organisation or attraction place's draft, saves changes to Strapi and publishes them.
// There is no sign-in here: Cloudflare Access, in front of the alpha, decides who gets in.
// On only when EDIT_TOKEN is set and SITE_STAGE isn't live. To turn it off, remove EDIT_TOKEN and redeploy.
import { listingFor, reply } from './forms.mjs';

const STRAPI = (process.env.STRAPI_URL || 'http://localhost:1337').replace(/\/$/, '');
const TOKEN = process.env.EDIT_TOKEN || '';
export const EDIT_ON = Boolean(TOKEN) && (process.env.SITE_STAGE || 'live') !== 'live';
const MAX_BYTES = 200_000;

const options = (...values) => values.map((v) => (Array.isArray(v) ? v : [v, v[0].toUpperCase() + v.slice(1)]));

// Everything the page can change. The page draws its form from this list, and a save can only touch these fields.
// `dated` rows carry a check date: an empty one becomes today, as it does in the Strapi admin.
export const FIELDS = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'post_status', label: 'Confidence', type: 'select', options: [['loaded', 'Low'], ['online_capture', 'Medium'], ['visited', 'High'], ['complete', 'Full']] },
  { name: 'checked_at', label: 'Last checked', type: 'date' },
  { name: 'description_short', label: 'Short description', type: 'textarea', max: 300 },
  { name: 'description_full', label: 'About (full description)', type: 'textarea' },
  { name: 'our_take', label: 'Our take (not for health listings)', type: 'textarea' },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'website_url', label: 'Website (starts with https://)', type: 'url' },
  { name: 'hours_title', label: 'Opening hours heading (empty for "Opening Times")', type: 'text', max: 40 },
  { name: 'hours_see_website', label: 'Limited open times', type: 'checkbox' },
  { name: 'opening_hours', label: 'Opening Hours', one: 'Session', dated: true, rows: [
    { name: 'weekday', label: 'Day', type: 'select', options: options('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday') },
    { name: 'open', label: 'Open this day', type: 'checkbox', default: true },
    { name: 'all_day', label: 'Open 24 hours', type: 'checkbox' },
    { name: 'opens_at', label: 'Opens', type: 'time' },
    { name: 'closes_at', label: 'Closes', type: 'time' },
    { name: 'label', label: 'Label (optional)', type: 'text', max: 40 },
  ] },
  { name: 'hours_exceptions', label: 'Special Days', one: 'Special day', rows: [
    { name: 'on_date', label: 'Date', type: 'date' },
    { name: 'closed', label: 'Closed all day', type: 'checkbox', default: true },
    { name: 'opens_at', label: 'Opens', type: 'time' },
    { name: 'closes_at', label: 'Closes', type: 'time' },
    { name: 'note', label: 'Note (optional)', type: 'text' },
  ] },
  { name: 'information', label: 'Information Notes', one: 'Note', rows: [
    { name: 'kind', label: 'Kind', type: 'select', options: [['information', 'Information'], ['take_note', 'Take note'], ['warning', 'Warning']] },
    { name: 'title', label: 'Title', type: 'text', max: 80 },
    { name: 'details', label: 'Details', type: 'textarea', max: 300 },
  ] },
  { name: 'facts', label: 'Tiles', one: 'Tile', rows: [
    { name: 'tag', label: 'Tile', type: 'select', options: 'tags' },
    { name: 'subtitle', label: 'Subtitle (optional)', type: 'text', max: 128 },
  ] },
  { name: 'action_tiles', label: 'Action Tiles', one: 'Action tile', dated: true, rows: [
    { name: 'action', label: 'Action', type: 'select', options: options('book', 'order', 'reserve', 'buy', 'enquire', 'link') },
    { name: 'label', label: 'Label', type: 'text' },
    { name: 'provider', label: 'Provider', type: 'text' },
    { name: 'url', label: 'Link (starts with https://)', type: 'url' },
    { name: 'active', label: 'Show on the site', type: 'checkbox', default: true },
  ] },
  { name: 'social_links', label: 'Social Media', one: 'Social link', dated: true, rows: [
    { name: 'platform', label: 'Platform', type: 'select', options: [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn'], ['x', 'X'], ['other', 'Other']] },
    { name: 'url', label: 'Link (starts with https://)', type: 'url' },
    { name: 'handle', label: 'Name or handle (optional)', type: 'text', max: 60 },
  ] },
];

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' });

// One value from the page, as Strapi wants it. Empty becomes null, and "09:00" becomes "09:00:00.000".
function value(field, v) {
  if (field.type === 'checkbox') return v === true;
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) return null;
  return field.type === 'time' && s.length === 5 ? `${s}:00.000` : s;
}

// The page's changes as a Strapi save. Returns { error } or { data }. Only fields that were sent are included.
export function toStrapi(changes, date = today()) {
  const data = {};
  for (const f of FIELDS) {
    if (!changes || !Object.hasOwn(changes, f.name)) continue;
    if (!f.rows) { data[f.name] = value(f, changes[f.name]); continue; }
    // Never treat a malformed list as an empty one: that would wipe the saved rows.
    if (!Array.isArray(changes[f.name]) || changes[f.name].some((r) => !r || typeof r !== 'object')) return { error: `${f.label} didn't arrive properly. Try again.` };
    data[f.name] = changes[f.name].map((row) => ({
      ...Object.fromEntries(f.rows.map((r) => [r.name, value(r, row[r.name])])),
      ...(f.dated ? { checked_at: value({}, row.checked_at) ?? date } : {}),
    }));
  }
  if (data.facts?.some((t) => !t.tag)) return { error: 'Pick a tile for every row under Tiles, or remove the empty ones.' };
  return Object.keys(data).length ? { data } : { error: 'Nothing has changed.' };
}

// A Strapi place as the page's form values.
export function fromStrapi(doc) {
  const show = (f, v) => {
    // Opening hours saved before the Open switch existed have no value, which means open.
    if (f.type === 'checkbox') return v ?? f.default ?? false;
    if (f.type === 'time') return (v ?? '').slice(0, 5);
    return (f.name === 'tag' ? v?.documentId : v) ?? '';
  };
  return Object.fromEntries(FIELDS.map((f) => [f.name, f.rows
    ? (doc[f.name] ?? []).map((row) => ({ ...Object.fromEntries(f.rows.map((r) => [r.name, show(r, row[r.name])])), ...(f.dated ? { checked_at: row.checked_at ?? '' } : {}) }))
    : show(f, doc[f.name])]));
}

// Whether two versions of a place differ, ignoring the ids and dates Strapi gives each version.
// shortcut: doesn't see changes to categories, brand, logo or photo files, add them if the notice on the page misses something that matters.
const plain = (doc) => JSON.stringify(doc, (k, v) => (['id', 'createdAt', 'updatedAt', 'publishedAt'].includes(k) ? undefined : v));
export const differs = (a, b) => plain(a) !== plain(b);

const populate = (place) => ['location', 'photos', ...(place ? ['service_areas', 'menu'] : []), ...FIELDS.filter((f) => f.rows && f.name !== 'facts').map((f) => f.name)]
  .map((n) => `populate[${n}]=true`).join('&') + '&populate[facts][populate][tag]=true';

async function strapi(method, path, data) {
  const r = await fetch(`${STRAPI}/api/${path}`, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: data && JSON.stringify({ data }),
    signal: AbortSignal.timeout(15_000),
  });
  const json = await r.json().catch(() => ({}));
  if (r.ok) return json.data;
  // Strapi's own rules explain themselves in plain words, so pass those on.
  const details = json.error?.details?.errors?.map((e) => `${(e.path ?? []).join(' ')}: ${e.message}`).join('. ');
  throw Object.assign(new Error(`${method} ${r.status}`), { told: r.status === 400 ? details || json.error?.message : null });
}

export async function handleEdit(req, res, liveDir) {
  // Visitors through Cloudflare must also have come through Access, so the page shuts if Access is ever taken off.
  // shortcut: checks the Access header is there, not its signature. Verify the token before using this anywhere public.
  const open = EDIT_ON && !(req.headers['cf-connecting-ip'] && !req.headers['cf-access-jwt-assertion']);
  if (!open) return reply(res, 404, { error: 'Editing is off.' });
  let saved = false;
  let updatedAt;
  try {
    const listing = listingFor(liveDir, req.url.split('/').pop());
    if (!listing) return reply(res, 404, { error: 'That place isn\'t on the site.' });
    const at = `${listing.att ? 'attractions' : listing.org ? 'organisations' : 'places'}/${listing.id}`;
    const isPlace = !listing.org && !listing.att;
    const draft = () => strapi('GET', `${at}?status=draft&${populate(isPlace)}`);

    if (req.method === 'GET') {
      const [doc, published] = await Promise.all([draft(), strapi('GET', `${at}?status=published&${populate(isPlace)}`)]);
      return reply(res, 200, { place: fromStrapi(doc), org: listing.org, att: listing.att, updatedAt: doc.updatedAt, pending: differs(doc, published) });
    }
    // Only JSON: another website can't send that here without the browser asking first, and we never say yes.
    if (req.method !== 'POST' || !/^application\/json\b/.test(req.headers['content-type'] ?? '')) return reply(res, 405, { error: 'Not allowed.' });

    const chunks = []; let size = 0;
    for await (const c of req) { size += c.length; if (size > MAX_BYTES) return reply(res, 413, { error: 'That\'s too much text to save.' }); chunks.push(c); }
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch {}
    const { data, error } = toStrapi(body?.changes);
    if (error) return reply(res, 422, { error });
    if ((await draft()).updatedAt !== body.updatedAt) return reply(res, 409, { error: 'This place was changed somewhere else since you opened it. Reload the page, then make your changes again.' });

    ({ updatedAt } = await strapi('PUT', `${at}?status=draft`, data));
    saved = true;
    await strapi('POST', `${at}/publish`);
    return reply(res, 200, { ok: true });
  } catch (e) {
    console.error(new Date().toISOString(), `Edit failed: ${e.message}`);
    const why = e.told || 'Strapi didn\'t accept that. Try again, or check the site\'s log.';
    return reply(res, e.told ? 422 : 502, { error: saved ? `Saved as a draft, but not published. ${why}` : why, updatedAt });
  }
}
