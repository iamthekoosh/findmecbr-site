// ABS Census figures for suburb pages, from the public findmecbr-abs repository (refreshed monthly there).
// ABS material is CC BY 4.0: wherever these show, the page credits the Australian Bureau of Statistics.
const ABS_URL = process.env.ABS_URL || 'https://raw.githubusercontent.com/iamthekoosh/findmecbr-abs/main/data/act-suburbs.json';

// A failed fetch only drops the figures; it never stops the build.
export async function loadAbs() {
  try {
    const res = await fetch(ABS_URL, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()).suburbs;
  } catch (e) {
    console.warn(`ABS figures left out: ${e.message}`);
    return null;
  }
}

const MIN_PEOPLE = 200;
const n = (v) => v.toLocaleString('en-AU');

// The four headline figures for one suburb, matched by name ("Weston (ACT)" in the ABS list is "Weston" here).
export function absStats(suburbs, name) {
  const entry = Object.entries(suburbs ?? {}).find(([, s]) => s.name.replace(/ \(ACT\)$/, '').toLowerCase() === name.toLowerCase());
  if (!entry) return [];
  const [code, s] = entry;
  const g01 = s.G01 ?? {};
  const g02 = s.G02 ?? {};
  // A suburb that barely existed at the census (Whitlam had 7 people in 2021) would mislead, so it shows nothing.
  if (!(g01['Total persons'] >= MIN_PEOPLE)) return [];
  const url = `https://abs.gov.au/census/find-census-data/quickstats/2021/SAL${code}`;
  return [
    ['users', g01['Total persons'], n, 'People'],
    ['cake', g02['Median age of persons'], n, 'Median age'],
    ['house', g02['Median rent ($/weekly)'], (v) => `$${n(v)}`, 'Median rent a week'],
    ['hand-coins', g02['Median total household income ($/weekly)'], (v) => `$${n(v)}`, 'Median household income a week'],
  ].filter(([, v]) => v > 0)
    .map(([icon, v, fmt, label]) => ({ value: fmt(v), label, icon, source: 'ABS Census', year: 2021, url, abs: true }));
}

// Suburbs with no figures entered in Strapi get the ABS ones. Figures entered by hand win.
export function addAbsStats(siteSuburbs, absSuburbs) {
  for (const s of siteSuburbs) if (!s.stats?.length) s.stats = absStats(absSuburbs, s.name);
}
