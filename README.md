# Find Me CBR: public site

Canberra, suburb by suburb. Checked. Static pages built with [Astro](https://astro.build) from the Find Me CBR Strapi CMS.

Visitors never reach Strapi. Pages are built ahead of time, so the site stays fast and stays up if the CMS is down. **Alpha:** https://alpha.findmecbr.com.au (noindex, with an alpha banner), behind Cloudflare Access: only allowed emails can sign in, with a one-time code.

How listings work in Strapi is explained in `content-model.md` in the project's planning folder. Decisions and history are in `decisions-log.md` and `changelog.md`.

## Pages

| Page | Address |
|---|---|
| Home (search bar and district tiles) | `/` |
| District | `/districts/<district>/`, with Essential services, Services and Businesses sections by place class |
| District category list | `/districts/<district>/<essential-services or services or businesses>/<category>/` |
| Centres by type | `/districts/<district>/<local-shops or shopping-centres or town-centres>/` |
| Suburb | `/suburbs/<slug>/`, with statistics, centres and category tabs |
| Suburb category list | `/suburbs/<slug>/<category>/` |
| Centre directory | `/centres/<slug>/`, every place in it: cards straight away for up to 15 listings, or a row per category for bigger centres |
| Place | `/places/<slug>/` (published places only) |
| Community, and one organisation | `/community/`, `/community/<slug>/`. Organisations are a Strapi type of their own, shaped like places (`shapeOrganisation` in `src/lib/strapi.js`), and share the place page. |
| Menu images | `/places/<slug>/menu/` |
| Attractions, and one attraction place | `/attractions/`, `/attractions/<slug>/`. Attraction places are their own Strapi type, shaped like places (`shapeAttraction`), and share the place page. |
| Events, and one event | `/events/`, `/events/<slug>/`. Dates come from `src/lib/events.js` (once-off, multi-day, weekly, fortnightly, monthly, skipped dates) against today's Canberra date; `SITE_TODAY=YYYY-MM-DD` pins it for checks. Finished events keep their page but leave lists. Venue, operator and participant pages list upcoming events. |
| Search, Services | `/search/`, `/services/` |
| About, How we check, Privacy, Corrections, Advertise | `/about/` and so on |
| Report, Suggest, Claim forms | `/report/`, `/suggest/`, `/claim/` |
| Edit a place (owner only, when on) | `/edit/?place=<slug>` |

## What a place page shows

1. **Top:** breadcrumb pills over the full-width photos, or over a soft green band when there are none. A white card over the bottom edge holds the logo, name, confidence tag, short description and Our take.
2. **Where and when, in one card:** the address and map, then a live open status that opens into the week's hours. The status says "Open now", "Closing in X mins", "Opening in X mins" or "Closed", in Canberra time. A day switched to Closed in Strapi reads "Closed". Days with no entry are left out, and a place with no hours at all says "Hours not confirmed yet".
3. **Notes and buttons:** Take notes and warnings, action tiles, then Directions, Call, Website, Menu and Share (half a row each), then "Inside [parent]" or "In [centre]".
4. **Sections,** each a white card that folds and starts open: social media, live information such as fuel prices, Information, Good For, Places Inside, other branches, What We Know, tiles inherited from where the place is ("At [centre or parent]"), About, and similar places nearby. Only the ones with something in them show. The report and claim buttons come last.

**Tiles** are full-width rows with an icon and the name, with any detail after a middot. They carry no status, so only true ones are added in Strapi.

The look of the site is described in `DESIGN.md`.

**List cards** (search, suburb, district, centre directory and Places inside) show no buttons and no checked date.

**Near me** (search) asks the browser for a location, which needs HTTPS. It sorts nearest first, shows each distance, and hides places more than 5 km away unless a 2 / 5 / 10 km / Any chip says otherwise.

A **parent** place (one with places inside) is a container: no website, photos or opening hours. On summary pages, its card lists the places inside, and those children aren't listed separately when the parent is on the same page.

## Build

Needs a **read-only** Strapi token with find and findOne on Category, Centre, District, Organisation, Place, Suburb, Tag, Search synonym and Upload, and nothing else. Locally it's read from `~/.findmecbr/site-token.txt`, or set `STRAPI_TOKEN`. `STRAPI_URL` defaults to `http://localhost:1337`, through the SSH tunnel.

```bash
npm install
npm test
npm run build
```

`SITE_SAMPLE=1 npx astro build --outDir dist-sample` builds from `src/lib/sample-site.json`, which is made-up data, without touching Strapi.

| File | What it does |
|---|---|
| `src/lib/strapi.js` | Loads and shapes everything from Strapi. `LAUNCH_DISTRICTS` sets which districts get every suburb page. |
| `src/lib/format.js` | Display helpers: hours (`weekHours`, with Closed days), evidence circles, inherited tiles (`inheritFacts`, `splitInherited`), hiding children (`hideListedChildren`) |
| `src/lib/live-hours.js` | The live open status, worked out in the browser |
| `src/lib/search.js` | Rules-based search: synonyms (including tile synonyms such as "beer"), tile subtitles, hard filters, ranking, and Near me (`NEAR_KM`, sorted by distance) |
| `src/lib/icon-set.js` | Draws any Lucide icon (lucide-static 1.70.0) at build time, including old names Lucide still answers to, so any icon name Strapi accepts shows. Strapi checks names against the same version: after upgrading Lucide here, run `node scripts/lucide-icons.mjs ../findmecbr-site/node_modules/lucide-static` in the CMS. |
| `src/lib/icons.json` | The few icons the browser needs for the search page, copied from lucide-static 1.70.0. |
| `src/lib/brand-icons.json` | The Facebook, Instagram, LinkedIn and YouTube logos, which Lucide removed in 1.0. Copied from lucide-static 0.460.0. |
| `server.mjs`, `forms.mjs` | The production server: serves pages, rebuilds in the background on request or nightly at 3 am, and handles the forms. The form spam limit counts by `CF-Connecting-IP`. |
| `edit.mjs` | The owner's edit page: the list of fields it can change, and the save to Strapi (`/api/edit/<slug>`) |

## The edit page

Saves a place's draft and publishes it. **It has no sign-in of its own**, so it relies on Cloudflare Access. It's on only when `EDIT_TOKEN` is set and `SITE_STAGE` isn't `live`. To turn it off, remove `EDIT_TOKEN` and redeploy. The token is a custom Strapi API token with Place and Organisation: find, findOne, update and publish, and Tag: find. Nothing else.

## Running on the server

Coolify app `findmecbr-site`, using the Dockerfile, with the domain `https://alpha.findmecbr.com.au`. The container builds from Strapi on start, then serves on port 4321.

- **In front:** Cloudflare proxies the domain and runs Access. SSL/TLS is Full (strict), to a Let's Encrypt certificate on the server. Access lets `/.well-known/acme-challenge/*` through so the certificate can renew. The Vultr firewall only lets Cloudflare reach ports 80 and 443.

- **Rebuilds:**
  - Strapi asks for a rebuild on internal port 4322, with a shared secret.
  - Requests are collected for 30 seconds.
  - New pages only replace the old ones if the build succeeds. If there are no pages yet, a failed build is tried again every 30 seconds.
- **Runtime environment:** `STRAPI_URL=http://findmecbr-strapi:1337`, `STRAPI_TOKEN`, `FORMS_TOKEN`, `EDIT_TOKEN` (only while the edit page is on), `REBUILD_SECRET` and `SITE_STAGE=alpha`.

## Rules the site keeps

- Home addresses are hidden when "Show public address" is off.
- Only active action tiles with a checked https link are shown.
- No opening hours means "not confirmed", never "closed". Only a day switched to Closed in Strapi says "Closed".
- Health listings never show an opinion.
- Categories only show when they're switched on in Strapi.
- Status is always shown with words as well as colour.
- Search hard filters need positive evidence. A tile synonym only matches Verified or Info from online tiles.
- Pages that aren't live, or have nothing on them yet, are marked noindex.
- No links to suburbs without a page.

## Fuel prices (FuelCheck)

The server fetches ACT fuel prices every 4 hours from 12am Canberra time (`fuel.mjs`), saves them to `data/fuel-prices.json` and rebuilds. Builds only read that file. Settings, all runtime only:

- `FUELCHECK_KEY`, `FUELCHECK_SECRET`: turn the fetch on.
- `FUEL_FILE`: where to save prices (default `data/fuel-prices.json`). Mount a storage volume on `/app/data` so prices survive redeploys.
- `RESEND_API_KEY`, `ALERT_EMAIL` (and optional `ALERT_FROM`): email when a fetch or a site build fails.

Data: FuelCheck, NSW Government, CC BY 4.0. The credit line is in `src/components/FuelCredit.astro`.
