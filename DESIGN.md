---
name: Find Me CBR
description: Canberra, suburb by suburb, and checked.
colors:
  brand: "#0B6B47"
  on-brand: "#FFFFFF"
  brand-soft: "#E2F1E9"
  ground: "#F3F5F2"
  surface: "#FFFFFF"
  text: "#0E1512"
  border: "#7F8A83"
  line: "#E3E7E1"
  wattle: "#F2C94C"
  wattle-text: "#1B2420"
  confirmed: "#1F6B45"
  warning: "#7A5200"
  error: "#A32A1C"
  info: "#1E5A7E"
  glass: "rgb(255 255 255 / .86)"
  brand-dark: "#7FD3A8"
  on-brand-dark: "#0B2A1C"
  brand-soft-dark: "#1F3A2D"
  ground-dark: "#0D1311"
  surface-dark: "#18201C"
  text-dark: "#EEF2EE"
  border-dark: "#6F7A72"
  line-dark: "#29332E"
  confirmed-dark: "#8FCBAA"
  warning-dark: "#E7B75A"
  error-dark: "#F09A8C"
  info-dark: "#8CC4E6"
  glass-dark: "rgb(13 19 17 / .84)"
  on-photo: "#FFFFFF"
typography:
  hero:
    fontFamily: "Familjen Grotesk, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "44px"
    fontWeight: 700
    lineHeight: "44px"
    letterSpacing: "-0.035em"
  hero-wide:
    fontFamily: "Familjen Grotesk, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "64px"
    fontWeight: 700
    lineHeight: "64px"
    letterSpacing: "-0.035em"
  display:
    fontFamily: "Familjen Grotesk, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "32px"
    letterSpacing: "-0.02em"
  photo-title:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: "26px"
  section:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: "26px"
  headline:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: "24px"
  lead:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: "27px"
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "25px"
  label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: "20px"
  stamp:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "17px"
rounded:
  base: "14px"
  large: "22px"
  pill: "999px"
spacing:
  gap: "8px"
  card: "14px"
  gutter: "16px"
  block: "20px"
  section: "32px"
components:
  action-tile:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    rounded: "{rounded.base}"
    padding: "10px 14px"
    height: "64px"
  utility-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.base}"
    padding: "8px 10px"
    height: "56px"
  search-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "6px"
  section-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.large}"
    padding: "16px 12px 12px"
  row-in-card:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.text}"
    rounded: "{rounded.base}"
    padding: "10px 12px"
    height: "60px"
  place-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.large}"
    padding: "{spacing.card}"
  breadcrumb-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.base}"
    padding: "8px 12px"
    height: "48px"
  sponsored-label:
    backgroundColor: "{colors.wattle}"
    textColor: "{colors.wattle-text}"
    rounded: "{rounded.base}"
    padding: "5px 8px"
---

# Design System: Find Me CBR

**Last updated:** 15 December 2026. This describes the new look chosen on 14 December 2026, which replaced the flat "Field Guide" look. The reasons are in `decisions-log.md` in the planning folder. Exact values live in `src/styles/tokens.css`; if this file and the code disagree, the code is right.

## Overview

Find Me CBR feels like a calm, modern phone app for finding places near you. White cards with soft shadows sit on a pale, cool ground. One green does the work: it fills the main actions, and a soft tint of it sits behind icons and at the top of pages. Photos lead wherever we have them.

Everything is built for a thumb first, in one narrow column that widens from 1024px. Every page opens the same way: breadcrumb pills, a full-width photo or soft green band, then white cards.

Light and dark follow the device, and readers can choose either in the footer.

**Key characteristics:**
- White cards, soft shadows, round corners (14px, or 22px on big cards).
- One green for actions. Status colours only for status.
- Photos across the full width, or a soft green band when there isn't one. Never an empty photo box.
- Sections are white cards that fold.
- All text in the main text colour. No grey text.

## Colours

| Token | Use |
|---|---|
| `--color-brand` | Action tiles, the search and submit buttons, icons, footer links, focus rings |
| `--color-on-brand` | Text and icons on the green |
| `--color-brand-soft` | The band at the top of pages without a photo, circles behind icons, logo boxes, the short description panel |
| `--color-bg` | The page ground, and rows or cards **inside** a white card |
| `--color-surface` | Cards, buttons, inputs, pills |
| `--color-text` | All text |
| `--color-border` | Outlines on form fields and dashed "empty" boxes. Never text. |
| `--color-line` | Fine dividers, the track behind the menu and switches, image placeholders, pressed rows |
| `--glass` | Frosted menu bar, bottom action bar, and controls over photos |
| `--color-confirmed` | High and Full confidence, "Open now" |
| `--color-warning` | Low confidence, Take notes, "Closing soon" and "Opening soon" |
| `--color-error` | Form errors, warnings on places, "Closed" |
| `--color-info` | Medium confidence, information notes, "valid as of" |
| `--color-sponsored-bg` | Wattle: the Sponsored label and the alpha banner only |

**Rules**
- **One green.** No second accent colour and no per-category colours. Status colours never fill a button.
- **Words too.** Every status colour comes with words, so colour is never the only signal.
- **Wattle is for sponsors.** Apart from the alpha banner, yellow means paid placement.
- **Both dark blocks match.** `tokens.css` sets dark colours twice (device dark and chosen dark). Keep them identical.

## Type

- **Familjen Grotesk** for names and headings. 19px and up, except live-tile group headings (16px) and initials in smaller logo boxes.
- **Atkinson Hyperlegible Next** for everything you read or tap.
- **Atkinson Hyperlegible Mono** for short factual labels: dates, counts and sources. Never for sentences.

| Role | Size | Where |
|---|---|---|
| Hero | 44/44px, 64/64px from 640px | The name at the top of home, district, suburb and centre pages |
| Page title (h1) | 28/32px, 40/44px from 640px (34/38px on place pages) | Place pages and plain pages |
| Photo title | 24/26px | District tiles and suburb cards |
| Section (h2) | 22/26px | Section cards |
| Headline (h3), place names, action tiles | 19/24px | Category groups and cards |
| Short description | 18/27px | The panel on a place page |
| Body | 16/25px, or 16/22px in tight rows | All paragraphs |
| Label | 14/20px | Buttons, pills, the line under a tile's label, data credits |
| Stamp | 12/17px mono | Sources under live and statistic tiles |

The small print at the foot of the page and photo credits on headers are 12px. No other sentences go below 14px.

Headings, category names and tile titles are in Title Case. Buttons and body text are in sentence case. No all-caps, apart from "CBR" in the logo and the "ALPHA" banner.

## Layout

- **Column:** 560px at most on phones and tablets, 960px from 1024px and 1200px from 1440px (`--page`), with a 16px gutter that respects notches. The menu bar and place photos go to 960px, then 1200px (`--page-top`); hero bands run the full width.
- **Wide screens:** cards and rows sit in columns at least 340px wide, never stretched into strips. Text stays at 68 characters, search and forms at 640px. Place pages put the address, hours and buttons in a 340px column on the right. Suburb cards wrap instead of scrolling sideways.
- **Spacing:** 8px between tiles, 20px between blocks, 32px between section cards.
- **Tap sizes:** action tiles 64px, rows 60px, buttons 56px, inputs 48px, pills and small controls 44px.
- **Grids:** two across on a phone. District tiles are always two per row, and an odd last tile fills its row. Directions, Call and similar buttons are always half a row, however many there are.
- **Breakpoints:** 640px, then 1024px and 1440px for wide screens. Write phone styles first and add wide ones in the Wide screens block at the end of `global.css`. Small fixes at 374px, 359px and 345px keep cards from running off narrow phones. Check new work at 320px.

## Depth and shape

- `--shadow-1` on cards, buttons and pills. `--shadow-2` on things that sit over others (the search bar, the place name card), and on hover.
- **White on ground, ground on white.** A card on the page is white with a shadow. Anything inside a card sits on the page ground colour with no shadow of its own.
- Corners: `--radius` (14px) on rows, buttons and fields; `--radius-lg` (22px) on section cards, place cards and photo tiles; full pills for breadcrumbs, the search bar, the menu, switches and small tags. Place counts on Businesses have square corners.
- No outlines on cards. Outlines are for form fields and coloured notes. A dashed outline means "nothing here yet".
- The only gradients are dark shades over photos, so text stays readable.

## Motion

- Cards lift 2px on hover, on devices with a mouse. Chevrons turn. The bottom action bar slides in. Text and photo settle in once at the top of a page.
- Everything else is 200ms or less. All of it is off for people who turn motion down.

## Components

### Top of a page
- **Businesses and Community pages (from 1024px, `CategoryBrowser.astro`):** the category tiles sit in a 360px column on the left that stays in view and scrolls by itself, as compact rows (48px: icon, name and count on one line); a tile shows that category's places on the right, one card per row, without leaving the page, and `#slug` in the address opens one. On a phone Businesses is one column where a tile opens search, and Community keeps its rows that open in place.
- **Menu bar:** sticky and frosted. Logo, then Businesses, Attractions, Events, Community and Search in a pill track; the current page is a white pill. Below 800px the logo row has two round buttons on the right, Search and Menu (a hamburger); Menu opens Businesses, Attractions, Events and Community as a list under the logo row, and Escape or a tap elsewhere closes it (without JavaScript the list just shows); from 800px all five sit beside the logo with icon and label side by side.
- **Breadcrumbs** (`Crumbs.astro`): white pills with "›" between, showing the last two levels. They float over the top of the photo or green band, frosted over a photo.
- **Hero** (`PageHero.astro`): home, district, suburb and centre pages. The name and one short line, such as "Weston · 35 places", over the photo or band. The search bar rides over its bottom edge.
- **Place top:** photos at full width with count and arrows on them, or the green band. A white card over the bottom edge holds the logo, name, confidence, short description and Our take. A second card holds the address, map and opening times.

Category lists, lists of centres by type, and plain pages (About, forms) use a simple h1 instead of a hero.

### Section card (`PageSection.astro`)
A white card with a 28px green icon, the h2, an optional count line and a chevron. The whole heading row folds the card. Cards start open, except the class sections on a district page, where the first is open and opening one closes the others. `FactSet.astro` is a section card of fact tiles.

### Category rows (`CategoryRows.astro`)
A row per category: icon in a green circle, name, chevron. Tapping it opens the listings underneath. With `flat`, each category group is a heading with its rows below. No counts on the rows.

**Centre pages:** up to 15 listings show as place cards straight away. Above that, the directory uses category rows.

### Place card (`PlaceCard.astro`)
The whole head links to the place: logo box on the left, then the name, category and suburb, confidence, open line and short description in one column. Nothing wraps under the logo. The logo box is 88px, 80px on compact cards and 64px inside a section card.

### Buttons and tiles
- **Action tile:** a solid green, full-width block for Book, Order, Reserve, Buy, Enquire and Link, with the provider underneath.
- **Utility button** (`.place-btns`): a white half-row card with the icon in a green circle and the label beside it. Directions, Call, Website, Menu, Share and social links. Always below action tiles.
- **Bottom action bar:** place pages only. Frosted, with Call, Directions and Website. Appears once the page's own buttons have scrolled away.
- **Row tile:** a full-width row with a right chevron, for going to another page.
- **District tile and suburb card:** the name over a photo with a dark shade, or on white with a green circle icon. Suburb cards swipe sideways (`SuburbRail.astro`).
- **Switches:** pill tracks with the chosen option as a white pill (List or Tiles, and Colours).
- **Focus:** a 3px green outline on everything you can tab to.

A right chevron goes to another page. A down chevron opens something here, and turns when open.

### Confidence tag (`StatusTag.astro`)
One to four pips with the words: Low, Medium, High or Full confidence. Empty pips are outlines, so the count reads without colour. The tags come off the site at beta.

### Facts and live information
- **Fact tile:** one row with an icon and "Label · detail". It isn't a link. Every tile in a set shows, however many there are.
- **Open status:** Open now, Closing soon, Opening soon or Closed, opening into the week's hours with today in bold.
- **Live and statistic tiles:** one big figure with its source underneath.
- **Information, Take note and Warning:** a full outline and light tint in the status colour.

## Do

- Use the shared components above before writing new styles.
- Take every size and colour from `tokens.css`.
- Make links into buttons or tiles. Underlined text links are only for the footer, references inside text, and "Run by" under an event's name.
- Reserve space for images, so pages don't jump.
- Check light, dark, 320px and 375px.

## Don't

- Don't use grey text.
- Don't put a coloured bar down one side of a box. Use a full outline or a tint.
- Don't put a small label above a heading. Use the breadcrumb or a line under it.
- Don't show empty boxes for things we don't have. Leave them out, or name them in one line.
- Don't put a white card inside a white card.
- Don't make it look official: no government crests, Brand CBR marks or copied road signs.
