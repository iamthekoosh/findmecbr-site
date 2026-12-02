# Product

<!-- impeccable:product-schema 1 -->

Last updated: 2 December 2026. Plans, decisions and the full brand rules live in the Drive folder `G:\My Drive\2026 Projects\Find Me CBR` (`mvp-plan.md`, `decisions-log.md`, `identity/`). This file is the short product record for design work on this site.

## Platform

web

## Users

Two first audiences, weighted equally:

- **Locals in Weston Creek, Molonglo Valley and Stromlo** making everyday choices: a GP, a café, the shops, a tradie, fuel.
- **New arrivals**, including in Molonglo, who don't yet have anyone local to ask.

Both are mostly on a phone, often out and about, and want the answer fast. Audience needs come from desk research, not interviews, so treat them as hypotheses to test.

Local businesses are a second audience (claims, corrections, later sponsorship), not the main design target.

## Product Purpose

Find Me CBR is a local guide to places in Canberra, starting with Weston Creek, Molonglo Valley and Stromlo. It tells people what's actually there, suburb by suburb, and how well each fact has been checked.

The MVP has to answer three questions: will locals find and use it (demand), can one person keep listings checked in about 10 hours a week (sustainability), and will local businesses engage and some pay (commercial). Public launch is planned for around early March 2027.

## Positioning

The core claim: **Canberra, suburb by suburb, and checked.** (The idea is confirmed; the exact wording of the line is still open.)

- Every fact carries how it was checked and when. Unknowns are shown as unknown.
- Each place shows how confident we are in its details: Low, Medium, High or Full confidence (Loaded, Online Capture, Visited and Complete in Strapi). The tags come off at beta.
- "Checked" can't be bought. Sponsorship never affects checked status or organic ranking, unlike paid "verified" badges elsewhere.
- The real competitors are habits (Google Maps for "where", Facebook groups and friends for "who's good"), not other directories.

## Operating Context

- One owner, about 10 hours a week. No work from 21 December to 3 January.
- Content is managed in Strapi; this site is a static Astro build from Strapi that rebuilds on publish.
- Pages: home (districts), district, suburb, centre directory, place, category list, search, Discover, trust and legal pages (about, how we check, corrections, privacy), and forms (suggest, report, claim).
- Live data: fuel prices from FuelCheck (CC BY 4.0) on service station pages, refreshed every 4 hours.
- Alpha at alpha.findmecbr.com.au, private and noindexed. SEO first: search is the main way people will arrive.

## Capabilities and Constraints

- **Feature freeze:** no new sections (Attractions, Events and so on) until every listing in the three districts is Complete. Improving existing pages, search and tiles is fine.
- **Mobile first.** Links are buttons. Actions (Book, Order, Reserve, Buy, Enquire) are clickable tiles. Underlined text links only in the footer and inside long articles.
- **Tiles must be true.** Only add tiles for facts that are true; tiles carry no status of their own.
- **Opening hours:** when a place has some hours, days left out show as Closed.
- **Events** only from licensed feeds, later. No public event submission.
- No map view, Google ratings or self-serve boosts in the MVP.
- Prefer open-source tools; flag any proprietary one.
- Open: sponsor pricing, income target, final tagline wording.

## Brand Commitments

- Name: Find Me CBR. Logo, marker, wordmark and favicon are in the Drive folder under `identity/logo/`; don't make it look official or pair it with government or Brand CBR marks.
- Voice (`identity/voice.md`): a neighbour who's lived here for years and actually checks before telling you. Checked not cocky, local not clubby, plain-spoken not bureaucratic, fair not fence-sitting, dry not smart-alecky. Plain, honest Australian English.
- Headings, category names, tile titles and tile set headings in Title Case; buttons and body text in sentence case.
- Sizes and colours come from `identity/tokens.css` and `identity/README.md`; the style guide is `identity/style-guide.md`.

## Evidence on Hand

- 196 published listings (30 Nov 2026): 163 Online Capture, 3 Visited, 30 Loaded, 0 Complete. Check findings are in `findmecbr-cms/data/checks/`.
- Discovery research and competitor review: `discovery-report.md` in the Drive folder.
- No user interviews, testimonials, traffic data or paying sponsors yet. Don't invent any.

## Product Principles

1. **Say how we know.** A fact without a source and date is a guess; show the check, and show unknowns as unknown.
2. **Fast on a phone.** Lead with the answer, tap don't hunt, readable while walking.
3. **Trust can't be bought.** Sponsors are labelled and never change checked status or ranking.
4. **Small and sustainable.** Every feature has to be maintainable by one person in about 10 hours a week.
5. **Better before bigger.** Finish the three districts before adding anything new.

## Accessibility & Inclusion

- All text colour pairs meet WCAG AA in light and dark; no sideways scrolling at phone width.
- Icons always have a label (the search button has an accessible name).
- Accessibility facts about places are stated exactly as checked (for example "Step-free entry: not confirmed"), never overstated.
