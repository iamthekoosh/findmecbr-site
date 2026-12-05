---
name: Find Me CBR
description: Canberra, suburb by suburb, and checked.
colors:
  eucalypt: "#1F4D3A"
  paper: "#F7F3E8"
  card: "#FFFDF7"
  ink: "#1B2420"
  stone: "#5C6259"
  fence: "#8A8C7E"
  dust: "#D8D2C1"
  wattle: "#F2C94C"
  confirmed: "#1F6B45"
  warning: "#7A5200"
  error: "#A32A1C"
  info: "#1E5A7E"
  eucalypt-dark: "#8FCBAA"
  on-eucalypt-dark: "#143528"
  paper-dark: "#111916"
  card-dark: "#1A2420"
  ink-dark: "#EFEBDD"
  stone-dark: "#B3B5A8"
  fence-dark: "#6F7A72"
  dust-dark: "#39443E"
  warning-dark: "#E7B75A"
  error-dark: "#F09A8C"
  info-dark: "#8CC4E6"
  on-photo: "#FFFFFF"
  photo-scrim-strong: "rgb(0 0 0 / .78)"
  photo-scrim-soft: "rgb(0 0 0 / .15)"
  photo-credit: "rgb(0 0 0 / .6)"
typography:
  display:
    fontFamily: "Familjen Grotesk, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "27px"
    fontWeight: 700
    lineHeight: "30px"
  display-wide:
    fontFamily: "Familjen Grotesk, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: "44px"
  initials:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: "26px"
  label-sm:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "18px"
  separator:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: "18px"
  blade:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: "26px"
  card-title:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 700
    lineHeight: "25px"
  headline:
    fontFamily: "Familjen Grotesk, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: "24px"
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "25px"
  body-sm:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "22px"
  label:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "23px"
  stamp:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "17px"
rounded:
  base: "4px"
  pill: "999px"
spacing:
  gap: "8px"
  card: "14px"
  gutter: "16px"
  section: "20px"
components:
  action-tile:
    backgroundColor: "{colors.eucalypt}"
    textColor: "{colors.paper}"
    rounded: "{rounded.base}"
    padding: "10px 14px"
    height: "64px"
  utility-button:
    backgroundColor: "transparent"
    textColor: "{colors.eucalypt}"
    rounded: "{rounded.base}"
    padding: "6px 4px"
    height: "56px"
  go-button:
    backgroundColor: "{colors.eucalypt}"
    textColor: "{colors.paper}"
    rounded: "{rounded.base}"
    padding: "8px 16px"
    height: "48px"
  grid-tile:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "10px 12px"
    height: "64px"
  grid-tile-stacked:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "12px"
    height: "96px"
  row-tile:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "8px 12px"
    height: "60px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "6px 12px"
    height: "44px"
  chip-pressed:
    backgroundColor: "{colors.eucalypt}"
    textColor: "{colors.paper}"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "8px 12px"
    height: "48px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "{spacing.card}"
  sponsored-label:
    backgroundColor: "{colors.wattle}"
    textColor: "{colors.ink}"
    typography: "{typography.stamp}"
    rounded: "{rounded.base}"
    padding: "5px 8px"
  status-complete:
    backgroundColor: "{colors.confirmed}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
---

# Design System: Find Me CBR

## Overview

**Creative North Star: "The Field Guide"**

Find Me CBR looks like a practical guide you carry around the suburbs: sturdy, factual and organised by place. It's printed on Paper rather than glowing on glass. A single Eucalypt green does the work of signage: it marks the actions, the icons and the street-blade suburb name. Everything else is Ink on Paper and Card. The look comes from type, borders and spacing, not effects.

The page is one narrow column (560px at most) built for a thumb. Everything you can tap is a solid, square-cornered block at least 44px tall, and most are 56 to 64px. Information is dense but never cramped: tiles sit 8px apart, sections 20px apart. Facts that were checked get their own voice in Atkinson Hyperlegible Mono, so evidence looks different from description at a glance.

Light and dark follow the device, and readers can force either from the menu. Motion is barely noticed: short fades and chevrons turning, all switched off for reduced motion.

**Key Characteristics:**
- One narrow, mobile-first column; desktop is the adaptation.
- One brand colour (Eucalypt) for actions and signage; status colours only for status.
- Flat surfaces: Paper page, Card blocks, Fence borders. No shadows.
- Square-ish 4px corners on every block; full pills only for tags and badges.
- Mono type marks checked facts, dates and counts.

## Colors

A muted, outdoorsy palette: eucalyptus green on warm paper, with dry-grass neutrals and plain status colours.

### Primary
- **Eucalypt** (light `eucalypt`, dark `eucalypt-dark`): the brand. Action tiles, the go button, utility-button outlines and labels, icons inside tiles, the suburb blade, the focus ring, the 2px header and footer rules, and pressed chips. In dark mode it becomes a pale green with deep green text on top (`on-eucalypt-dark`).

### Neutral
- **Paper** (`paper` / `paper-dark`): the page background, and text on Eucalypt in light mode.
- **Card** (`card` / `card-dark`): tiles, cards, inputs and open panels. The one step of depth above Paper.
- **Ink** (`ink` / `ink-dark`): body text, headings and tile labels.
- **Stone** (`stone` / `stone-dark`): no longer used for text (since 2 December 2026). All text is Ink, in both modes; `--color-text-muted` is kept only as an alias of the text colour.
- **Fence** (`fence` / `fence-dark`): borders on controls and tiles. Never for text.
- **Dust** (`dust` / `dust-dark`): decorative dividers, image placeholders and the pressed state of light tiles. Never the only cue.

### Status
- **Confirmed** (`confirmed`, Eucalypt in dark mode): confirmed facts, the Visited tag outline, the solid Complete tag, and "Open now".
- **Warning** (`warning` / `warning-dark`): the Loaded tag, "Take note" information, and "closing soon" or "opening soon".
- **Error** (`error` / `error-dark`): form errors, warnings on places, and "Closed".
- **Info** (`info` / `info-dark`): the Online Capture tag, neutral notices and "valid as of" pills.
- **Wattle** (`wattle`): the Sponsored label only, always with Ink text, in both modes.

### Photo Overlays
- **On Photo** (`on-photo`), with **Photo Scrims** (`photo-scrim-strong` fading to `photo-scrim-soft`): white text over a bottom-up dark scrim on district photo tiles. Only over photos.
- **Photo Credit** (`photo-credit`): the small dark pill behind "Photo: …" credits.

### Named Rules
**The One Green Rule.** Eucalypt is the only colour for actions and navigation. Status colours never appear on a button or tile background (Complete's solid tag is the one exception), so colour always means the same thing.

**The Words Too Rule.** Every status colour comes with words ("Loaded", "Open now", "Closed"). Colour is never the only signal.

**The Wattle Is for Sponsors Rule.** Wattle marks paid placement and nothing else. If something yellow appears, it should mean "sponsored".

## Typography

**Display Font:** Familjen Grotesk (with system-ui fallback)
**Body Font:** Atkinson Hyperlegible Next (with system-ui fallback)
**Label/Mono Font:** Atkinson Hyperlegible Mono (with ui-monospace fallback)

**Character:** Familjen gives names and headings a friendly, slightly quirky sign-painter feel that stops the site looking official. Atkinson Hyperlegible, made for low-vision readers, carries everything you read or use. Its mono cut gives checked facts and dates a recognisable stamp-like look.

### Hierarchy
- **Display** (700, 28/32px; **Display wide** 40/44px from 640px): page titles (h1), balanced wrapping.
- **Initials** (Familjen 700, 22/26px): a place's initials in the logo box on cards when it has no logo.
- **Blade** (700, 26/26px): the suburb name on its street-blade sign.
- **Section** (700, 22/26px): section headings (h2) on district and suburb pages, beside a 28px icon over a 2px rule.
- **Card title** (700, 19/24px): place names on cards.
- **Headline** (700, 19/24px): sub-headings (h3), category group names and action-tile labels.
- **Body** (400, 16/25px): default text, every paragraph (16px is the floor for `p`), inputs and buttons.
- **Body small** (400, 15/22px): supporting text, fact tiles, hours, notices. The smallest size for sentences.
- **Label small** (Atkinson 400, 14/18px): the line under a tile or button label (provider on action tiles, phone number, row-tile subtitles, footer extras). Source credits under live data and statistics (FuelCheck, ABS) use it too, at 14/20px: the one place a sentence goes below 15px, by the owner's choice (5 Dec 2026).
- **Label** (Mono 400, 13/23px): facts on cards.
- **Stamp** (Mono 400, 12/17px): checked dates, counts, the Sponsored label, and the note at the foot of live and stat tiles ("Last change: 16 Nov", "ABS Census, 2021"). Short labels only.
- **Separator** (19px): the "›" between breadcrumb links.

### Named Rules
**The Familjen Floor Rule.** Familjen is only for names and headings, at 19px and above. The exceptions are short labels: dropdown group names (17px) and live-tile set headings (15px, weight 600). Never for paragraphs.

**The Mono Means Evidence Rule.** Mono is only for checked or factual labels (dates, counts, sources, stats footnotes), never for decoration or sentences.

**The Case Rule.** Headings, category names, tile titles and tile set headings are in Title Case; buttons and body text in sentence case. No all-caps, except "CBR" in the logo.

## Layout

- **Column:** a single column, 560px at most, centred, with a 16px gutter that respects safe areas on notched phones. The header and footer use the same width.
- **Rhythm:** 20px between page sections, 8 to 10px inside a section, 8px between tiles (`--tap-gap`). Cards pad 14px.
- **Grids:** tile grids are 2 columns on a phone and 3 from 640px. An odd last tile on a phone spans the full row. Tiles inside a dropdown stay 2 across at every width. Utility buttons are always half a row, however many there are.
- **Tap targets:** tiles 64px, row tiles 60px, utility buttons 56px, inputs and the go button 48px, chips and small controls 44px.
- **Images:** space is always reserved (16:7 or 16:9 slots, 4:3 carousel slides, 4:5 district tiles becoming 4:3 from 640px), so pages don't jump.
- **Breakpoint:** one, at 640px. Below 360px, chip icons in the location row drop to save space.

## Elevation & Depth

Flat for now. There are no shadows anywhere. Depth comes from three things: the Card colour sitting on Paper, 1px Fence borders on tappable blocks, and a light Eucalypt tint (12%) on an open dropdown, so the plain Card tiles inside stand out from it. Pressed tiles darken to Dust instead of lifting.

The one gradient is a dark scrim over photos on district tiles, so white text stays readable. It isn't decoration.

### Named Rules
**The Paper and Card Rule.** If something needs to stand out, give it a Card background and a Fence border before reaching for anything else. Shadows aren't banned for good, but add one only with a clear reason, and record it here.

## Shapes

Every block (tile, button, card, input, chip, notice) has gently squared corners (4px). Round pills (999px) are kept for small labels: status tags, live-open tags, count badges, "valid as of" and photo credits. Carousel arrows and dots are circles.

Borders do the shaping: 1px Fence on tiles and chips, 2px Eucalypt on inputs and utility buttons. Suburb description boxes, information groups and the Loaded caution line use a full 1px border in their colour over a light tint of it, never a bar down one side. A border says "you can tap this": information laid out like a tile but not a link (fact tiles, advertising prices) has no border. Dashed borders mean "empty" or "sample": a slot waiting for a photo or logo.

The one signature silhouette is the **street blade**: a pointed sign (`clip-path` with a 20px point) used for the suburb name, echoing the logo's marker.

## Components

### Buttons
Sturdy and thumb-sized. Plain, solid tap targets that never float or glow.
- **Shape:** gently squared (4px).
- **Action tile:** full-width Eucalypt block, 64px tall. Action in Familjen 19px, provider below in 14px, and an arrow when it leaves the site. The whole tile is tappable. Book, Order, Reserve, Buy, Enquire, and Link (any other page worth a button, such as a timetable).
- **Utility button:** outlined in 2px Eucalypt with Eucalypt text, icon above a short label, in equal half-width columns, 56px tall. Directions, Call, Website and socials. Always below action tiles.
- **Go button:** a 48px solid Eucalypt square for search and form submit.
- **Pressed:** tiles drop to 90% opacity; outlined and light controls fill with Dust.
- **Focus:** a 3px Eucalypt outline with a 2px offset on everything.

### Chips
- **Style:** 44px, 1px Fence border, transparent fill, Ink text at 600, optional 18px icon.
- **State:** pressed or selected chips fill solid Eucalypt with Paper text.

### Cards / Containers
- **Corner Style:** 4px.
- **Background:** Card.
- **Shadow Strategy:** none; see Elevation & Depth.
- **Border:** 1px Dust on place cards; 1px Fence on tiles; 2px Fence on notices.
- **Internal Padding:** 14px on cards and notices, 12px on stacked tiles.
- **Place card:** one tappable head: an 88px logo box, then the name (Familjen 19px), a sub line and the status tag, then a right chevron. The short description and any places inside sit below.

### Inputs / Fields
- **Style:** 48px, 2px Eucalypt border, Card fill, 4px corners, 16px text (so phones don't zoom). Labels sit above in 600.
- **Focus:** the shared 3px Eucalypt focus ring.
- **Error:** a 15px 600 message in Error colour.

### Navigation
- **Header:** sticky. The logo (24px tall) above an always-open 3-across row of 56px icon buttons (Discover, Businesses, Search), over a 2px Eucalypt rule. The current page is solid Eucalypt. There is no Menu button.
- **Breadcrumbs:** a full-width Dust band right under the header, showing only the last two links (on a place page: suburb › category). Plain underlined text links in Ink, 600, 44px tall, with "›" between. One of the two places with underlined links.
- **Footer:** underlined text links (Eucalypt, 600), the Light, Auto, Dark colour switch at the top, and a Mono copyright line.

### Grid and Row Tiles
The main way around the site.
- **Grid tile:** Card with a 1px Fence border, a 24px Eucalypt icon beside a 600 label, 64px tall, 2 across on a phone. The **stacked** version puts the icon above and is 96px; the **big** version is 112px with a Familjen label.
- **Row tile:** a full-width Card row, 60px, with a right chevron at the end. A subtitle sentence sits under the label in Atkinson 14px Stone (not Mono). For lists that need more words or one next step.
- **Page section** (district and suburb pages): a 28px Eucalypt icon beside the h2 and a Mono count line ("6 categories · 13 places"), over a 2px rule. Both page types use the same sections in the same order: Essential Services, Services, Businesses, Community, then centres, then suburbs.
- **Category list:** inside a section, each category group (h3, Familjen 19px, Ink) shows its categories as open rows, not dropdowns. A link to `#category` scrolls to its row and opens it.
- **Chevrons:** right means "goes to another page"; down (turning 180° when open) means "opens here". Hours, information groups and "Show N more" all use down.

### Status Tag (signature)
Four pips and the words, under a place's name, showing how confident we are in its details: Low confidence (one pip, Warning), Medium confidence (two, Info), High confidence (three, Confirmed) and Full confidence (four, Confirmed). Filled pips are solid; the rest are outlined at 45%. The words sit beside the pips (14px, 700, never wrapping), so colour is never the only cue. How We Check shows all four. These come off the site at beta.

On a place page the tag leads the **status line**: the tag, then how and when it was checked in Mono Stone ("Checked online 24 Nov 2026"; no date for Loaded), then the tag's meaning in plain 15px Stone with a bold Eucalypt "How we check ›". The status line is the one place a check date appears on a place page.

### Live Tiles and Fact Tiles
- **Live open status:** a dropdown whose pill reads Open now, Closing soon, Opening soon or Closed, in the matching status colour. It opens to show the week's hours with today in bold.
- **Limited open times:** in place of the live status, a plain row with an Info pill "Limited Open Times" and "See website for class/session details". Not a link.
- **Live tile:** a 96px Card tile with an icon, a big Familjen value (fuel prices) and a Mono footnote.
- **Fact tile:** a full-width Card row with a 22px Eucalypt icon and "Label · detail" on one line.
- **Stat tile:** 120px, a 28px Familjen figure with a Mono source line pinned to the bottom.

## Do's and Don'ts

### Do:
- **Do** take every size from the tap tokens: 64 / 60 / 56 / 48 / 44px, 8px apart.
- **Do** make actions full-width Eucalypt tiles, and links buttons or tiles. Keep underlined text links to the footer, the breadcrumb band and long articles.
- **Do** put every colour in both theme blocks in `tokens.css` (device dark and forced dark), and keep them identical.
- **Do** pair each status colour with words.
- **Do** reserve image space with a fixed aspect ratio and use a dashed Dust placeholder when there's no photo.
- **Do** use Mono for dates, counts and checked facts, so evidence is easy to spot.

### Don't:
- **Don't** put a small label above a heading ("District", a suburb name). The heading stands alone; put context in the breadcrumb or a line under it.
- **Don't** show a row of empty boxes for sections with nothing in them. Name them in one line instead.
- **Don't** add a second brand or accent colour, or put status colours on buttons.
- **Don't** use Wattle for anything except the Sponsored label.
- **Don't** use Familjen below 19px (except the short labels named under Typography) or for paragraphs.
- **Don't** use all-caps labels.
- **Don't** add shadows, glows or decorative gradients without recording the reason here.
- **Don't** use Fence or Dust for text, or Dust as the only cue. No grey text at all: every text colour is Ink.
- **Don't** make it look official: no government crests, Brand CBR marks or copies of real road-sign colours.
- **Don't** animate the logo or add motion that slides cards around. Fades of 200ms or less, all off for reduced motion.
