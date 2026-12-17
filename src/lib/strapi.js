// Reads everything the public site needs from Strapi, once per build.
// Only published places are read, and Strapi never sends fields marked private.
// Home addresses are removed here when "Show public address" is off.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inheritFacts } from './format.js';
import { loadFuel, applyFuel } from './fuel.js';
import { loadAbs, addAbsStats } from './abs.js';
import { kmBetween } from './search.js';
import { upcoming, repeatText } from './events.js';

// How far "More [Cafes] Nearby" on a place page looks.
const NEARBY_KM = 5;

const BASE = (process.env.STRAPI_URL || 'http://localhost:1337').replace(/\/$/, '');

export function token() {
  if (process.env.STRAPI_TOKEN) return process.env.STRAPI_TOKEN.trim();
  const file = path.join(os.homedir(), '.findmecbr', 'site-token.txt');
  // The file may hold just the token, or a line like "token = abc123".
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim().replace(/^[^=\s]+\s*=\s*/, '');
  throw new Error('No Strapi token. Set STRAPI_TOKEN, or save a read-only token in ~/.findmecbr/site-token.txt');
}

// A place whose classes or sessions change: the owner turned on Limited open times. Works with or without a website.
const limitedHours = (p) => Boolean(p.hours_see_website);

// Turns { populate: { location: { populate: ['suburb'] } } } into Strapi's bracket query string.
export function toQuery(obj, prefix = '') {
  const parts = [];
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}[${k}]` : k;
    if (v === undefined || v === null) continue;
    if (typeof v === 'object') parts.push(toQuery(v, key));
    else parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`);
  }
  return parts.filter(Boolean).join('&');
}

// Like getAll, but returns [] when the token isn't allowed to read it, so the site still builds.
async function getOptional(collection, params = {}) {
  try { return await getAll(collection, params); } catch (e) { if (/: 40[134] /.test(e.message)) { console.warn(`Skipping ${collection}: the site token can't read it, or Strapi doesn't have it yet.`); return []; } throw e; }
}

async function getAll(collection, params = {}) {
  const auth = { Authorization: `Bearer ${token()}` };
  const rows = [];
  for (let page = 1; ; page++) {
    const q = toQuery({ ...params, pagination: { page, pageSize: 100 } });
    const res = await fetch(`${BASE}/api/${collection}?${q}`, { headers: auth });
    if (!res.ok) throw new Error(`Strapi ${collection}: ${res.status} ${(await res.text()).slice(0, 200)}`);
    const json = await res.json();
    rows.push(...json.data);
    if (page >= (json.meta?.pagination?.pageCount ?? 1)) break;
  }
  return rows;
}

// Images are copied into the site at build time (see src/pages/media/[file].js), because Strapi itself
// isn't reachable from the public internet. Pages point at /media/<file name>.
export const mediaFiles = new Map(); // file name → Strapi URL
const mediaSrc = (url) => {
  const source = url.startsWith('http') ? url : BASE + url;
  const name = source.split('/').pop().split('?')[0];
  mediaFiles.set(name, source);
  return `/media/${name}`;
};
// Strapi also saves smaller copies of each upload (small 500, medium 750, large 1000 px wide). Pages get those
// as a srcset, so a phone downloads a copy near its own width instead of the full-size photo.
// The original only joins the set when it isn't much bigger than the large copy. src stays the original,
// so "open full size" links (menu pages) still give the full photo.
const image = (img) => {
  if (!img?.file?.url) return null;
  const base = { alt: img.alt_text ?? '', credit: img.credit ?? null, width: img.file.width, height: img.file.height };
  if (img.file.url.startsWith('/sample/')) return { src: img.file.url, ...base };
  const sizes = Object.entries(img.file.formats ?? {})
    .filter(([key, f]) => key !== 'thumbnail' && f?.url && f.width)
    .map(([, f]) => ({ url: f.url, width: f.width }));
  if (!sizes.length || img.file.width <= 1600) sizes.push({ url: img.file.url, width: img.file.width });
  sizes.sort((a, b) => a.width - b.width);
  const set = sizes.map((s) => `${mediaSrc(s.url)} ${s.width}w`);
  return { src: mediaSrc(img.file.url), srcset: sizes.length > 1 ? set.join(', ') : undefined, ...base };
};

// The Menu button: only when it's switched on, checked and complete. A link out, or images shown on our own page.
function shapeMenu(p) {
  const m = p.menu;
  if (!m?.show || !m.checked_at) return null;
  if (m.kind === 'images') {
    const pages = (m.images ?? []).map((file, i) => image({ file, alt_text: file.alternativeText || `${p.name} menu, page ${i + 1}` })).filter(Boolean);
    return pages.length ? { kind: 'images', pages, checkedAt: m.checked_at, validAsOf: m.valid_as_of ?? null } : null;
  }
  return /^https:\/\//.test(m.url ?? '') ? { kind: 'link', url: m.url, checkedAt: m.checked_at, validAsOf: m.valid_as_of ?? null } : null;
}

// "alpha" on the test site: every page is noindex and labelled as a test.
export const STAGE = process.env.SITE_STAGE || 'live';

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

// A place's class decides which section of a district or suburb page it shows in, in this order.
// `icon` sits beside the section heading.
export const CLASSES = {
  essential_service: { key: 'essential-services', icon: 'heart-pulse', title: 'Essential Services', note: 'Schools, health and public services.' },
  service: { key: 'services', icon: 'wrench', title: 'Services', note: 'Someone does something for you.' },
  business: { key: 'businesses', icon: 'store', title: 'Businesses', note: 'Shops, cafes and places that sell things.' },
  community: { key: 'community', icon: 'users', title: 'Community', note: 'Parks, community groups, places of worship and non-profits.' },
  attraction: { key: 'attractions', icon: 'landmark', title: 'Attractions', note: 'Museums, galleries and places to visit.' },
};

// How far a listing has been checked, shown as a coloured tag under the name. Since 2 December 2026 the tags read as
// confidence levels (owner's choice); the stored values (loaded, online_capture, visited, complete) are unchanged.
// A place saved before the field existed counts as loaded. The four statuses replaced Verified, Info from online
// and Unverified on 27 Nov 2026; the tags come off the site at beta.
export const POST_STATUSES = {
  loaded: { label: 'Low confidence', note: 'Added from a list or directory. Not checked yet.' },
  online_capture: { label: 'Medium confidence', note: "Checked against the business's own website, socials or other public sources. Not yet visited." },
  visited: { label: 'High confidence', note: 'We checked this in person.' },
  complete: { label: 'Full confidence', note: 'We checked this in person and the listing is finished.' },
};

// A Strapi timestamp (UTC) as the calendar date in Canberra, "2026-11-22".
export function sydneyDate(ts) {
  if (!ts) return null;
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' });
}

// The three kinds of information tile, with the icon and words shown on the site.
export const INFO_KINDS = {
  information: { label: 'Information', icon: 'info' },
  take_note: { label: 'Take note', icon: 'notebook-pen' },
  warning: { label: 'Warning', icon: 'triangle-alert' },
};
export function shapeInformation(rows) {
  // Line breaks typed in Details are kept (Windows returns become plain ones, and blank lines shrink to one).
  return (rows ?? []).filter((n) => n.title && INFO_KINDS[n.kind]).map((n) => ({ kind: n.kind, title: n.title, details: (n.details ?? '').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim() }));
}

// Tiles (facts) on a place or centre: each one's tag and how we know it.
export function shapeFacts(facts) {
  return (facts ?? []).filter((f) => f.tag).map((f) => ({ slug: f.tag.slug, label: f.tag.label, subtitle: f.subtitle ?? '', icon: f.tag.icon ?? null, section: f.tag.section ?? null, group: f.tag.group, question: f.tag.question ?? null, active: f.tag.active !== false }));
}

// Social media platforms in the order their buttons show, with a name and a Lucide icon.
// Lucide has no TikTok logo, so TikTok uses a music note.
export const SOCIAL_PLATFORMS = {
  facebook: { name: 'Facebook', icon: 'facebook' },
  instagram: { name: 'Instagram', icon: 'instagram' },
  tiktok: { name: 'TikTok', icon: 'music-2' },
  youtube: { name: 'YouTube', icon: 'youtube' },
  linkedin: { name: 'LinkedIn', icon: 'linkedin' },
  x: { name: 'X', icon: 'at-sign' },
  other: { name: 'Other page', icon: 'external-link' },
};
const PLATFORM_ORDER = Object.keys(SOCIAL_PLATFORMS);

// A place's social media pages, https only, in platform order.
export function shapeSocials(p) {
  const links = (p.social_links ?? []).filter((l) => SOCIAL_PLATFORMS[l.platform] && /^https:\/\//.test(l.url ?? ''))
    .map((l) => ({ platform: l.platform, url: l.url, handle: l.handle ?? '', ...SOCIAL_PLATFORMS[l.platform] }));
  return links.sort((a, b) => PLATFORM_ORDER.indexOf(a.platform) - PLATFORM_ORDER.indexOf(b.platform));
}

// Shapes one place for the pages. Exported for tests.
export function shapePlace(p) {
  const loc = p.location ?? null;
  const showAddress = loc ? loc.show_public_address !== false : false;
  return {
    id: p.documentId ?? null,
    slug: p.slug,
    href: `/places/${p.slug}/`,
    name: p.name,
    // The station's code on FuelCheck. Its fuel tiles get prices at build time (see fuel.js).
    fuelcheckCode: p.fuelcheck_code ? String(p.fuelcheck_code) : null,
    otherCategories: (p.other_categories ?? []).map((c) => ({ slug: c.slug })),
    category: p.primary_category ? { slug: p.primary_category.slug, label: p.primary_category.label, plural: p.primary_category.plural, icon: p.primary_category.icon } : null,
    locationType: p.location_type,
    postStatus: POST_STATUSES[p.post_status] ? p.post_status : 'loaded',
    placeClass: CLASSES[p.place_class] ? p.place_class : (p.primary_category?.kind === 'service' ? 'service' : 'business'),
    short: p.description_short ?? '',
    full: p.description_full ?? '',
    ourTake: p.is_health ? '' : (p.our_take ?? ''),
    isHealth: !!p.is_health,
    basedIn: p.based_in ?? '',
    phone: p.phone ?? '',
    email: p.email ?? '',
    website: p.website_url ?? '',
    socials: shapeSocials(p),
    checkedAt: p.checked_at ?? null,
    // When the listing was last changed in Strapi, as a Sydney date.
    updatedAt: sydneyDate(p.updatedAt) ?? p.checked_at ?? null,
    suburb: loc?.suburb ? { slug: loc.suburb.slug, name: loc.suburb.name } : null,
    // The place or organisation this one is inside, such as a building. Its children are worked out from the other places.
    parent: [p.parent_place, p.parent_organisation].filter((x) => x?.slug).map((x) => ({ slug: x.slug, name: x.name }))[0] ?? null,
    // The place group it's in (a building, street or arcade). Groups have no page; the place shows their tiles.
    group: p.place_group?.documentId ? { id: p.place_group.documentId, name: p.place_group.name } : null,
    // The brand it's a branch of, such as ALDI. Brands have no page; the place lists the brand's other branches.
    brand: p.brand?.documentId ? { id: p.brand.documentId, name: p.brand.name, website: p.brand.website_url ?? '' } : null,
    centre: loc?.in_centre && loc?.centre ? { slug: loc.centre.slug, name: loc.centre.name } : null,
    // A level in a centre or mall goes first: "Level 1, Shop 12, Cooleman Court".
    address: showAddress ? [loc?.level, loc?.public_address].filter(Boolean).join(', ') : '',
    postcode: loc?.postcode ?? '',
    state: loc?.state || 'ACT',
    lat: showAddress && loc?.lat != null ? Number(loc.lat) : null,
    lng: showAddress && loc?.lng != null ? Number(loc.lng) : null,
    serviceAreas: (p.service_areas ?? []).filter((a) => a.suburb).map((a) => ({ slug: a.suburb.slug, name: a.suburb.name })),
    facts: shapeFacts(p.facts),
    // Information tiles, in the owner's order: Information, Take Note or Warning, each with a title and optional details.
    information: shapeInformation(p.information),
    // Open sessions only. A row switched to Closed (open: false) marks that day closed instead.
    // Rows saved before the switch existed have no value and count as open.
    // Limited open times (see below) replaces the hours, so none are kept: no "Open now" anywhere.
    hours: (limitedHours(p) ? [] : p.opening_hours ?? [])
      // A session with no closing time (a church service) keeps closes empty: it shows its start time only.
      .filter((h) => h.open !== false && (h.all_day || h.opens_at))
      // A 24 hours day is one session from midnight to midnight.
      .map((h) => (h.all_day
        ? { day: WEEKDAYS.indexOf(h.weekday), opens: '00:00', closes: '24:00', label: h.label?.trim() || '' }
        : { day: WEEKDAYS.indexOf(h.weekday), opens: String(h.opens_at).slice(0, 5), closes: h.closes_at ? String(h.closes_at).slice(0, 5) : '', label: h.label?.trim() || '' }))
      .sort((a, b) => a.day - b.day || a.opens.localeCompare(b.opens)),
    closedDays: [...new Set((limitedHours(p) ? [] : p.opening_hours ?? []).filter((h) => h.open === false).map((h) => WEEKDAYS.indexOf(h.weekday)))].sort(),
    // Limited open times: "See website for class/session details" in place of the hours.
    hoursSeeWebsite: limitedHours(p),
    // The heading on the hours, such as "Service Times". Shown until the live status (Open now) replaces it.
    hoursTitle: p.hours_title?.trim() || 'Opening Times',
    // Special days still to come. By the UTC date, so yesterday's stays until late morning in Canberra, for a night that ran past midnight.
    exceptions: (limitedHours(p) ? [] : p.hours_exceptions ?? []).filter((x) => x.on_date >= new Date().toISOString().slice(0, 10)).map((x) => ({ date: x.on_date, closed: x.closed, opens: x.opens_at?.slice(0, 5), closes: x.closes_at?.slice(0, 5), note: x.note ?? '' })),
    actions: (p.action_tiles ?? []).filter((t) => t.active && t.checked_at && /^https:\/\//.test(t.url ?? ''))
      .map((t) => ({ action: t.action, label: t.label, provider: t.provider, url: t.url })),
    // The logo is a plain image: no alt text or permission to fill in.
    logo: p.logo ? image({ file: p.logo, alt_text: p.logo.alternativeText || `${p.name} logo` }) : null,
    menu: shapeMenu(p),
    photos: (p.photos ?? []).map((ph) => ({ ...image(ph), primary: ph.is_primary })).filter((ph) => ph.src)
      .sort((a, b) => Number(b.primary) - Number(a.primary)),
  };
}

// Public schools and clinics stay under Essential Services in district and suburb lists, next to the private ones.
const ESSENTIAL_ORGANISATIONS = ['school', 'community-health', 'walk-in-centre'];

// An organisation (community group, club, charity, church and so on) as a place, so lists, search and its page treat
// both alike. It needs no address: without one it shows for the suburbs it serves, or for all of Canberra when none are set.
export function shapeOrganisation(o) {
  const suburbs = o.suburbs ?? [];
  const p = shapePlace({ ...o, place_class: ESSENTIAL_ORGANISATIONS.includes(o.primary_category?.slug) ? 'essential_service' : 'community', location_type: o.location ? 'physical' : 'mobile', service_areas: suburbs.map((suburb) => ({ suburb })) });
  return { ...p, org: true, href: `/community/${o.slug}/`, meets: o.meets?.trim() ?? '', everywhere: !o.location && !suburbs.length && !p.parent };
}

// An attraction place (gallery, museum, lookout) as a place, so lists, search and its page treat both alike.
// It shows under Attractions on district and suburb pages, and on /attractions/.
export function shapeAttraction(a) {
  return { ...shapePlace({ ...a, place_class: 'attraction', location_type: 'physical' }), attraction: true, href: `/attractions/${a.slug}/` };
}

// Who an event is linked to: a listing's web address (found once listings are loaded) or a plain name.
const linkTo = (x) => (x?.slug ? { slug: x.slug, name: x.name } : null);

// An event, entered by hand in Strapi. Its dates are worked out against today's Canberra date in finish().
export function shapeEvent(e) {
  const loc = e.location ?? null;
  return {
    id: e.documentId ?? null,
    slug: e.slug,
    href: `/events/${e.slug}/`,
    name: e.name,
    postStatus: POST_STATUSES[e.post_status] ? e.post_status : 'loaded',
    short: e.description_short ?? '',
    full: e.description_full ?? '',
    checkedAt: e.checked_at ?? null,
    dates: (e.dates ?? []).filter((d) => d.start_date),
    skips: (e.skip_dates ?? []).filter((d) => d.on_date).map((d) => d.on_date),
    repeats: (e.dates ?? []).map(repeatText).filter(Boolean),
    ticketed: !!e.ticketed,
    cost: e.cost?.trim() ?? '',
    ticketUrl: /^https:\/\//.test(e.ticket_url ?? '') ? e.ticket_url : '',
    website: /^https:\/\//.test(e.website_url ?? '') ? e.website_url : '',
    venue: linkTo(e.venue_place ?? e.venue_organisation ?? e.venue_attraction),
    // An unlisted venue: its address and suburb.
    address: loc ? [loc.level, loc.public_address].filter(Boolean).join(', ') : '',
    suburb: loc?.suburb ? { slug: loc.suburb.slug, name: loc.suburb.name } : null,
    postcode: loc?.postcode ?? '',
    lat: loc?.lat != null ? Number(loc.lat) : null,
    lng: loc?.lng != null ? Number(loc.lng) : null,
    people: (e.people ?? []).map((w) => ({ role: w.role === 'operator' ? 'operator' : 'participant', listing: linkTo(w.place ?? w.organisation ?? w.attraction), name: (w.place ?? w.organisation ?? w.attraction)?.name ?? w.name?.trim() ?? '' }))
      .filter((w) => w.name),
    // The poster's words go in the file's alternative text, so screen readers get them.
    poster: e.poster ? image({ file: e.poster, alt_text: e.poster.alternativeText || `Poster for ${e.name}` }) : null,
    photos: (e.photos ?? []).map((ph) => ({ ...image(ph), primary: ph.is_primary })).filter((ph) => ph.src)
      .sort((a, b) => Number(b.primary) - Number(a.primary)),
  };
}

// Today's date in Canberra, for event dates. SITE_TODAY (YYYY-MM-DD) pins it for checks.
export const canberraToday = () => process.env.SITE_TODAY || new Date().toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' });

let cached;

// Suburbs that get a page: live ones, ones with listings, and every suburb in a launch district.
export const LAUNCH_DISTRICTS = ['weston-creek', 'molonglo-valley'];
export function hasPage(suburb, places) {
  return suburb.live || LAUNCH_DISTRICTS.includes(suburb.district?.slug) || places.some((p) => p.suburb?.slug === suburb.slug);
}

const ATTRACTION_POPULATE = {
  primary_category: true,
  other_categories: true,
  location: { populate: ['suburb', 'centre'] },
  facts: { populate: ['tag'] },
  parent_place: true,
  parent_organisation: true,
  place_group: true,
  brand: { fields: ['name', 'website_url'] },
  opening_hours: true,
  hours_exceptions: true,
  action_tiles: true,
  information: true,
  social_links: true,
  logo: true,
  photos: { populate: ['file'] },
};

const ORGANISATION_POPULATE = {
  primary_category: true,
  other_categories: true,
  location: { populate: ['suburb', 'centre'] },
  suburbs: true,
  facts: { populate: ['tag'] },
  parent_place: true,
  parent_organisation: true,
  place_group: true,
  brand: { fields: ['name', 'website_url'] },
  opening_hours: true,
  hours_exceptions: true,
  action_tiles: true,
  information: true,
  social_links: true,
  logo: true,
  photos: { populate: ['file'] },
};

export async function loadSite() {
  if (cached) return cached;
  // Sample data for checking pages locally, without touching Strapi. Never used for a real build.
  if (process.env.SITE_SAMPLE === '1') {
    const sample = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src', 'lib', 'sample-site.json'), 'utf8'));
    cached = { ...sample, places: [...sample.places.map(shapePlace), ...sample.organisations.map(shapeOrganisation), ...(sample.attractions ?? []).map(shapeAttraction)], events: (sample.events ?? []).map(shapeEvent), fuelData: loadFuel(true) };
    addAbsStats(cached.suburbs, await loadAbs());
    return finish(cached);
  }
  const [districts, suburbs, centres, categories, places, tags, synonyms, groups, organisations, attractions, events] = await Promise.all([
    getAll('districts', { sort: 'name', populate: { hero_image: { populate: ['file'] }, photos: { populate: ['file'] } } }),
    getAll('suburbs', { sort: 'name', populate: { district: true, neighbours: true, stats: true, hero_image: { populate: ['file'] } } }),
    getAll('centres', { sort: 'name', populate: { suburb: true, hero_image: { populate: ['file'] }, facts: { populate: ['tag'] } } }),
    getAll('categories', { sort: 'label' }),
    getAll('places', {
      status: 'published',
      sort: 'name',
      populate: {
        primary_category: true,
        other_categories: true,
        location: { populate: ['suburb', 'centre'] },
        service_areas: { populate: ['suburb'] },
        facts: { populate: ['tag'] },
        parent_place: true,
        parent_organisation: true,
        place_group: true,
        brand: { fields: ['name', 'website_url'] },
        opening_hours: true,
        hours_exceptions: true,
        action_tiles: true,
        information: true,
        social_links: true,
        menu: { populate: ['images'] },
        logo: true,
        photos: { populate: ['file'] },
      },
    }),
    getOptional('tags', { sort: 'label' }),
    getOptional('search-synonyms', { populate: ['category', 'suburb', 'tag'] }),
    getOptional('place-groups', { populate: { facts: { populate: ['tag'] } } }),
    getOptional('organisations', { status: 'published', sort: 'name', populate: ORGANISATION_POPULATE }),
    getOptional('attractions', { status: 'published', sort: 'name', populate: ATTRACTION_POPULATE }),
    getOptional('events', { status: 'published', sort: 'name', populate: {
      dates: true, skip_dates: true, location: { populate: ['suburb'] }, poster: true, photos: { populate: ['file'] },
      venue_place: { fields: ['slug', 'name'] }, venue_organisation: { fields: ['slug', 'name'] }, venue_attraction: { fields: ['slug', 'name'] },
      people: { populate: { place: { fields: ['slug', 'name'] }, organisation: { fields: ['slug', 'name'] }, attraction: { fields: ['slug', 'name'] } } },
    } }),
  ]);

  // Places, organisations and attraction places are found by web address, so they never share one. Strapi picks a free one for new entries.
  const taken = new Set([...organisations, ...attractions].map((o) => o.slug));
  const shaped = [...places.filter((p) => !taken.has(p.slug)).map(shapePlace), ...organisations.filter((o) => !attractions.some((a) => a.slug === o.slug)).map(shapeOrganisation), ...attractions.map(shapeAttraction)]
    .sort((a, b) => a.name.localeCompare(b.name));
  cached = {
    districts: districts.map((d) => ({
      slug: d.slug, name: d.name, intro: d.intro ?? '', image: image(d.hero_image),
      photos: (d.photos ?? []).map((ph) => ({ ...image(ph), primary: ph.is_primary })).filter((ph) => ph.src),
    })),
    suburbs: suburbs.map((s) => ({
      slug: s.slug, name: s.name, lat: s.lat != null ? Number(s.lat) : null, lng: s.lng != null ? Number(s.lng) : null, district: s.district ? { slug: s.district.slug, name: s.district.name } : null,
      intro: s.intro ?? '', body: s.body ?? '', live: !!s.page_live, checkedAt: s.checked_at ?? null,
      neighbours: (s.neighbours ?? []).map((n) => ({ slug: n.slug, name: n.name })), image: image(s.hero_image),
      stats: (s.stats ?? []).filter((x) => x.value && x.label).map((x) => ({ value: x.value, label: x.label, icon: x.icon ?? null, source: x.source ?? '', year: x.year ?? null, url: (x.source_url ?? '').startsWith('https://') ? x.source_url : null })),
    })),
    centres: centres.map((c) => ({
      slug: c.slug, name: c.name, kind: c.kind, suburb: c.suburb ? { slug: c.suburb.slug, name: c.suburb.name } : null,
      address: c.public_address ?? '', intro: c.intro ?? '', body: c.body ?? '', live: !!c.page_live, image: image(c.hero_image),
      facts: shapeFacts(c.facts),
    })),
    groups: groups.map((g) => ({ id: g.documentId, name: g.name, facts: shapeFacts(g.facts) })),
    categories: categories.map((c) => ({ slug: c.slug, label: c.label, plural: c.plural, kind: c.kind, icon: c.icon, group: (c.group ?? '').trim(), active: !!c.active })),
    places: shaped,
    events: events.map(shapeEvent),
    tags: tags.map((t) => ({ id: t.documentId, slug: t.slug, label: t.label, group: t.group, question: t.question ?? null, icon: t.icon ?? null, active: !!t.active })),
    synonyms: synonyms.map((x) => ({ term: x.term, category: x.category?.slug ?? null, suburb: x.suburb?.slug ?? null, tag: x.tag?.slug ?? null })),
    fuelData: loadFuel(),
  };
  addAbsStats(cached.suburbs, await loadAbs());
  return finish(cached);
}

// Marks which suburbs have pages, and drops links to suburbs that don't, so there are no broken links.
function finish(site) {
  const paged = new Set(site.suburbs.filter((s) => hasPage(s, site.places)).map((s) => s.slug));
  site.pagedSuburbs = paged;
  // Parents and children: a parent only counts when it's published too.
  const bySlug = new Map(site.places.map((p) => [p.slug, p]));
  for (const p of site.places) {
    if (!p.parent) continue;
    const parent = bySlug.get(p.parent.slug);
    if (!parent) { p.parent = null; continue; }
    p.parent.href = parent.href;
    // A group with no address or suburbs of its own is where it meets.
    if (p.org && p.locationType !== 'physical' && !p.serviceAreas.length) Object.assign(p, { locationType: 'physical', suburb: parent.suburb, lat: parent.lat, lng: parent.lng });
  }
  for (const p of site.places) p.children = site.places.filter((c) => c.parent?.slug === p.slug);
  // Other published branches of the same brand.
  for (const p of site.places) p.branches = p.brand ? site.places.filter((o) => o !== p && o.brand?.id === p.brand.id) : [];
  // More of the same category nearby: up to 3 other places within 5 km, nearest first. Places already
  // shown on the page (its branches, the places inside it and the place it's inside) are left out.
  for (const p of site.places) {
    p.nearby = [];
    if (p.lat == null || !p.category) continue;
    const shown = new Set([p, ...p.branches, ...p.children]);
    p.nearby = site.places
      .filter((o) => !shown.has(o) && o.slug !== p.parent?.slug && o.lat != null && inCategory(o, p.category.slug))
      .map((o) => ({ place: o, km: kmBetween(p.lat, p.lng, o.lat, o.lng) }))
      .filter((n) => n.km <= NEARBY_KM)
      .sort((a, b) => a.km - b.km)
      .slice(0, 3);
  }
  // Prices into the fuel tiles of stations with a FuelCheck code, before tiles are inherited.
  applyFuel(site.places, site.fuelData);
  // A place inside another place, a place group or a centre inherits its tiles (only published parents count).
  inheritFacts(site.places, site.centres, site.groups ?? []);
  for (const s of site.suburbs) s.neighbours = s.neighbours.filter((n) => paged.has(n.slug));
  for (const p of site.places) p.serviceAreas = p.serviceAreas.map((a) => ({ ...a, hasPage: paged.has(a.slug) }));
  linkEvents(site, bySlug);
  // A centre's district comes from its suburb.
  for (const c of site.centres) c.district = site.suburbs.find((s) => s.slug === c.suburb?.slug)?.district ?? null;
  // District pages exist for districts with a suburb page or a centre.
  site.pagedDistricts = new Set([
    ...site.suburbs.filter((s) => paged.has(s.slug)).map((s) => s.district?.slug),
    ...site.centres.map((c) => c.district?.slug),
  ].filter(Boolean));
  return site;
}

// Events: their dates from today on, links only to published listings, and each listing's events (upcoming only),
// so a venue, operator or participant page lists the events it's part of.
function linkEvents(site, bySlug) {
  const today = canberraToday();
  site.events = site.events ?? [];
  for (const e of site.events) {
    e.upcoming = upcoming(e.dates, e.skips, today);
    e.next = e.upcoming[0] ?? null;
    e.finished = !e.next;
    // Running now: started on or before today.
    e.on = !!e.next && e.next.start <= today;
    const href = (l) => (l && bySlug.get(l.slug)?.href) || null;
    if (e.venue) e.venue = bySlug.has(e.venue.slug) ? { ...e.venue, href: href(e.venue), place: bySlug.get(e.venue.slug) } : null;
    if (e.venue?.place && !e.address) Object.assign(e, { suburb: e.venue.place.suburb, lat: e.venue.place.lat, lng: e.venue.place.lng });
    e.people = e.people.map((w) => ({ ...w, href: href(w.listing) }));
  }
  site.events.sort((a, b) => Number(a.finished) - Number(b.finished) || (a.next?.start ?? '').localeCompare(b.next?.start ?? '') || a.name.localeCompare(b.name));
  for (const p of site.places) {
    p.events = site.events.filter((e) => !e.finished && (e.venue?.slug === p.slug || e.people.some((w) => w.listing?.slug === p.slug)))
      .map((e) => ({ event: e, role: e.venue?.slug === p.slug ? 'venue' : e.people.find((w) => w.listing?.slug === p.slug).role }));
  }
}

// The data the browser uses for search: published, public fields only.
export function publicData(site) {
  const days = (hours) => hours.map((h) => [h.day, h.opens, h.closes]);
  return {
    suburbs: site.suburbs.filter((s) => site.pagedSuburbs.has(s.slug)).map((s) => ({ slug: s.slug, name: s.name, district: s.district?.slug ?? null, districtName: s.district?.name ?? '', lat: s.lat ?? null, lng: s.lng ?? null })),
    categories: site.categories.filter((c) => c.active).map(({ slug, label, plural, kind, icon }) => ({ slug, label, plural, kind, icon })),
    tags: site.tags.filter((t) => t.active).map(({ slug, label, group, question, icon }) => ({ slug, label, group, question, icon })),
    synonyms: site.synonyms,
    places: site.places.map((p) => ({
      id: p.id, slug: p.slug, name: p.name, ...(p.org ? { org: 1 } : {}), ...(p.attraction ? { att: 1 } : {}), ...(p.everywhere ? { all: 1 } : {}), status: p.postStatus, cat: p.category?.slug ?? null,
      // Other categories it's listed under, when it has any.
      ...(p.otherCategories.length ? { cats: p.otherCategories.map((c) => c.slug) } : {}), type: p.locationType, sub: p.suburb?.slug ?? null, subName: p.suburb?.name ?? '',
      centre: p.centre?.name ?? null, lat: p.lat, lng: p.lng, areas: p.serviceAreas.map((a) => a.slug), short: p.short, phone: p.phone, website: p.website,
      checked: p.checkedAt, hours: days(p.hours), logo: p.logo?.src ?? null,
      // Hours exceptions, for the open line on result cards.
      ...(p.exceptions.length ? { ex: p.exceptions.map(({ date, closed, opens, closes }) => ({ date, closed, opens, closes })) } : {}),
      // Each tile's name and subtitle, for searching the subtitles. Only 1 when there's nothing to search: no subtitle,
      // a fuel price, or a tile from its centre or parent (or every shop in a centre would match "bike loops").
      facts: Object.fromEntries(p.facts.filter((f) => f.group === 'feature').map((f) => [f.slug, f.subtitle && !f.from && !f.fuel ? [f.label, f.subtitle] : 1])),
      // Tiles a child place only has because its parent place has them. Tile searches leave these out.
      ...(() => { const pf = p.facts.filter((f) => f.fromParent && f.group === 'feature').map((f) => f.slug); return pf.length ? { parentFacts: pf } : {}; })(),
      occ: p.facts.filter((f) => f.group === 'occasion' && f.active).map((f) => f.slug),
    })),
  };
}

// Whether a place belongs in a category's lists: its main category, or one of its other categories
// (such as a club that also counts as a restaurant). Cards still show the main category.
export const inCategory = (p, slug) => p.category?.slug === slug || (p.otherCategories ?? []).some((c) => c.slug === slug);

// Whether a service or organisation covers any of these suburbs, beyond where it's based.
const serves = (p, category, has) => (category.kind === 'service' || p.org) && (p.everywhere || p.serviceAreas.some((a) => has(a.slug)));

// Places in one category for one suburb. Services and organisations count when they serve the suburb.
export function placesFor(site, suburb, category) {
  return site.places.filter((p) => inCategory(p, category.slug) && (
    p.suburb?.slug === suburb.slug || serves(p, category, (slug) => slug === suburb.slug)));
}

// Places in one category across a district, optionally of one class. A service counts if it serves any suburb in the district.
export function placesInDistrict(site, district, category, placeClass = null) {
  const subs = new Set(site.suburbs.filter((x) => x.district?.slug === district.slug).map((x) => x.slug));
  return site.places.filter((p) => inCategory(p, category.slug) && (!placeClass || p.placeClass === placeClass) && (
    subs.has(p.suburb?.slug) || serves(p, category, (slug) => subs.has(slug))));
}

// The sections of a district page, one per class, each with its switched-on categories that have at least one place of that class.
export function districtSections(site, district) {
  return Object.entries(CLASSES).map(([placeClass, sec]) => ({
    ...sec,
    placeClass,
    list: site.categories.filter((c) => c.active)
      .map((c) => ({ ...c, count: placesInDistrict(site, district, c, placeClass).length }))
      .filter((c) => c.count > 0)
      .sort((x, y) => x.plural.localeCompare(y.plural)),
  }));
}

// A section's categories in dropdown groups, by each category's Group, A to Z with Other last.
// Returns null when there's only one group, so the page shows plain tiles instead of a lone dropdown.
export function groupCategories(list) {
  const groups = new Map();
  for (const c of list) {
    const name = c.group || 'Other';
    const key = name.toLowerCase();
    if (!groups.has(key)) groups.set(key, { name, list: [], count: 0 });
    const g = groups.get(key);
    g.list.push(c);
    g.count += c.count ?? 0;
  }
  // A place in two of a group's categories is counted once.
  for (const g of groups.values()) {
    if (g.list.every((c) => c.places)) g.count = new Set(g.list.flatMap((c) => c.places.map((p) => p.slug))).size;
  }
  if (groups.size < 2) return null;
  return [...groups.values()].sort((x, y) => (x.name === 'Other') - (y.name === 'Other') || x.name.localeCompare(y.name));
}

// Places grouped by category, in category order, for directory lists.
export function byCategory(places) {
  const groups = new Map();
  for (const p of places) {
    const key = p.category?.slug ?? 'other';
    if (!groups.has(key)) groups.set(key, { category: p.category ?? { slug: 'other', label: 'Other', plural: 'Other Places', icon: 'store' }, places: [] });
    groups.get(key).places.push(p);
  }
  return [...groups.values()].sort((a, b) => a.category.plural.localeCompare(b.category.plural));
}
