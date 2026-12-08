---
name: Spares on Demand
description: A parts counter a mechanic trusts. Light, plain, and set with care.
colors:
  ground: "#f4f5f7"
  surface: "#ffffff"
  line: "#dfe3e8"
  edge: "#8a939e"
  ink: "#15191e"
  dim: "#525b66"
  bar: "#1d232a"
  bar-dim: "#c3cad2"
  accent: "#0a6c74"
  accent-strong: "#084f55"
  accent-tint: "#e5f1f2"
  fit: "#17692f"
  fit-tint: "#e7f4eb"
  "no": "#a8201a"
  no-tint: "#fdeceb"
  check: "#7a4a00"
  check-tint: "#fff3d9"
typography:
  headline:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 3vw, 1.75rem)"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 2vw, 1.25rem)"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-small:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  label:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    letterSpacing: "0.04em"
  part-number:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontWeight: 500
    letterSpacing: "0.03em"
    fontFeature: "tnum"
  fit-chip:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  chip: "4px"
  card: "8px"
  sheet: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  target: "48px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.card}"
    padding: "8px 16px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.accent}"
    typography: "{typography.label}"
    rounded: "{rounded.card}"
    padding: "8px 16px"
    height: "48px"
  button-outline-hover:
    backgroundColor: "{colors.accent-tint}"
  button-quiet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "8px 16px"
    height: "48px"
  button-quiet-hover:
    backgroundColor: "{colors.ground}"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: "8px 12px"
    height: "48px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px"
  header-bar:
    backgroundColor: "{colors.bar}"
    textColor: "{colors.surface}"
    height: "64px"
  fit-chip-fits:
    backgroundColor: "{colors.fit-tint}"
    textColor: "{colors.fit}"
    typography: "{typography.fit-chip}"
    rounded: "{rounded.chip}"
    padding: "2px 8px"
  fit-chip-no:
    backgroundColor: "{colors.no-tint}"
    textColor: "{colors.no}"
    rounded: "{rounded.chip}"
  fit-chip-check:
    backgroundColor: "{colors.check-tint}"
    textColor: "{colors.check}"
    rounded: "{rounded.chip}"
  fit-chip-nobike:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.dim}"
    rounded: "{rounded.chip}"
---

# Design System: Spares on Demand

## Overview

**Creative North Star: "The Parts Counter"**

A parts counter a mechanic trusts. The layout and catalogue steps follow Boodmo's marketplace; the identity is our own and is set with more care. White cards sit on very light grey under a graphite header, one petrol teal marks what can be pressed, and the three status colours are kept for the question that matters: does it fit this bike?

Density is that of a working catalogue: compact text, hairline dividers, long scannable lists, and controls large enough for a phone held in a workshop. Nothing moves and nothing is decorative. The build is light mode only.

Confirmed rejections: animation, themed art and arcade styling ("a toy market"); decoration that is not information; Boodmo's colours, logo, wording or badges; any Royal Enfield trade dress. "Royal Enfield" appears only as plain text naming what a part fits.

**Key Characteristics:**
- Light only, white on very light grey, graphite header
- One accent, petrol teal, for actions, links and selection
- Fitment states carry words, an icon and a colour together
- One typeface (IBM Plex Sans) with tabular figures throughout
- Hairline borders, 8px corners, one soft resting shadow
- One line-icon set (Lucide)
- No transitions or animation

## Colors

A cool neutral field with one working accent and three reserved status colours.

### Primary
- **Petrol Teal** (`accent`): primary and outline buttons, links, focus outline, category icons, selected hotspots, native checkbox and radio tint, caret, text selection.
- **Deep Petrol** (`accent-strong`): hover for primary buttons and links; text of the selected sort or filter option and the "your bike" marker.
- **Petrol Wash** (`accent-tint`): outline-button hover; background of the selected option, the saved bike's compatibility row and the highlighted drawing row.

### Fitment (reserved)
- **Fits Green** (`fit` on `fit-tint`): the part fits the saved bike.
- **No-Fit Red** (`no` on `no-tint`): the part does not fit, and the cart warning for it.
- **Check Amber** (`check` on `check-tint`): fit depends on paint or version; also fitment warnings such as parts-book supersession notes and viewing another bike's drawing.

### Neutral
- **Counter Grey** (`ground`): page background, picture placeholders, disabled fields, discount pill, no-bike chip.
- **White** (`surface`): cards, fields, sheets, drawer, footer, demo strip; text on teal and graphite.
- **Hairline** (`line`): card borders and row dividers.
- **Control Edge** (`edge`): borders of fields, quiet buttons and drawing keys (3:1 on white); placeholder-picture icons.
- **Ink** (`ink`): text.
- **Dim Ink** (`dim`): secondary text, labels in term/value pairs, placeholders.
- **Graphite** (`bar`): header and the "added to cart" toast.
- **Graphite Dim** (`bar-dim`): secondary icons on the graphite bar.

On graphite the focus outline switches to a pale cyan (`#7fd6dc`) so it stays visible.

### Named Rules
**The Fitment-Only Rule.** Green, red and amber mean fitment or a fitment warning, and nothing else. Success, savings, discounts and completed orders use ink or teal.

**The Never-Colour-Alone Rule.** A fitment state is always words plus an icon plus colour.

**The One Accent Rule.** Teal is the only accent. It marks actions, links and selection, and tints the line icons on category tiles, home facts and order success.

## Typography

**Font:** IBM Plex Sans (with system-ui, sans-serif), weights 400, 500, 600, 700. One family for everything.

**Character:** plain, technical and legible. Figures are tabular on the whole page so prices and part numbers align.

### Hierarchy
- **Headline** (700, 22 to 28px fluid, 1.25): page title, one per page; balanced wrapping, may break anywhere for long names.
- **Title** (600, 18 to 20px fluid, 1.3): section and card headings.
- **Body** (400, 16px, 1.5): running text and field input.
- **Body small** (400, 14px): the workhorse for secondary lines, breadcrumbs, field labels (at 600) and footer.
- **Label** (600, 14px, 0.04em, uppercase): primary and outline button text. Quiet buttons drop the uppercase and tracking.
- **Part number** (500, 0.03em, wraps anywhere): every part and order number; 18px at 600 in the product page's identity box.
- **Prices** (700): 24px on an offer, 18px on a listing card, with struck MRP in dim small text and "% off" in a grey pill.
- Item names in lists and cards are 600 at body size. 12px is used for tax and demo-price notes.

### Named Rules
**The Readable Number Rule.** A part number is set with the part-number style, never truncated where it identifies the product. Listing cards alone show a deliberately masked form.

## Layout

One centred column, `76rem` maximum with 16px side padding. Single-task pages (service kit, order success, error) narrow further.

- Product page: two columns from 64rem (2fr picture and offers, 3fr identity, fitment, delivery and specification).
- Listings: 15rem sort and filter rail plus a card grid from 64rem; cards go 1, 2 (40rem), 3 (48rem), 4 (80rem) across. On phones a listing card is a horizontal row.
- Category tiles: 3, 4, then 6 across. Bike tiles: 2, 3, then 4.
- Drawings: stacked; side by side (3fr drawing, sticky; 2fr key list) from 80rem. Phones open the drawing zoomed to three times width.
- Rhythm: 12px between sibling cards, 16px inside cards and between columns, 32px between page sections. Tile grids tighten to 8px on phones.
- Every touch target is at least 48px high.

**Phone behaviour (below 64rem).** The header search is open on home and search, an icon elsewhere. The saved bike has its own always-visible line under the header (below 40rem). A fixed bottom bar holds the page's main action: price, fit chip and add on a product; sort and filters on a list; the chosen part on a drawing. Scroll padding keeps focused content clear of both bars.

### Named Rules
**The Fit Before Price Rule.** A product view states the fitment answer before it shows a price.

## Elevation & Depth

Mostly flat. Depth comes from white against grey and a hairline border. Cards carry one very soft resting shadow; it does not change on hover. Stronger shadows belong only to layers that cover the page.

### Shadow Vocabulary
- **Card** (`0 1px 2px rgb(21 25 30 / 0.06), 0 4px 12px rgb(21 25 30 / 0.05)`): cards and the toast.
- **Bottom sheet** (`0 -8px 32px rgb(21 25 30 / 0.18)`): sort, filter and bike sheets, over a 50% ink backdrop.
- **Drawer** (`8px 0 32px rgb(21 25 30 / 0.18)`): side menu, same backdrop.
- **Buy bar** (`0 -4px 16px rgb(21 25 30 / 0.08)`): phone bottom bar, with a hairline top border.

### Named Rules
**The Still Surface Rule.** No transitions, animations or hover lift. State changes are instant changes of colour or border.

## Shapes

Gently rounded rectangles. 8px for cards, buttons, fields and tinted notices; 4px for fit chips and the discount pill; 12px on the top corners of a phone sheet; full circles for drawing keys, hotspots and the cart count. Borders are 1px; hotspots use 2px. The search field and its button join into one control with square inner corners. Lists are single cards divided by hairlines, not stacks of separate boxes.

Icons are Lucide line icons, drawn at 1.5 stroke when large (categories, facts, placeholders).

## Components

### Buttons
- **Shape:** 8px corners, 48px minimum height, 8px by 16px padding.
- **Primary:** solid teal, white uppercase label. The main action of a view or offer.
- **Outline:** white with teal border and teal uppercase label; the second action (Buy now, Apply, Check compatibility, add from a listing, pagination).
- **Quiet:** white with grey edge border, sentence-case ink label; utilities (copy, quantity, zoom, view part).
- **States:** hover darkens or tints; focus is a 3px teal outline offset 2px; disabled is 55% opacity. Pending buttons change their words.

### Fit chips and fit panel
The signature component. Chip: 4px corners, tinted background, 14px icon (circle-check, circle-x, circle-alert, circle-help) and short words, in four states: fits, doesn't fit, check, no bike chosen. On the product page the same colours fill an 8px panel with a full sentence naming the bike, plus the question that resolves a "check" (such as a paint select).

### Cards / Containers
White, 1px hairline, 8px corners, soft shadow, usually 16px padding (12px for listing cards and rows). A linked card turns its border teal on hover. A listing card whose fit is wrong or unconfirmed shows a quiet View part button in place of Add to cart. Identity facts use a two-cell box split by a hairline. Missing photos show a category icon on grey; missing drawings show a labelled placeholder card. Loading is a stack of empty static cards.

### Inputs / Fields
White, 1px control-edge border, 8px corners, 48px high, 16px text, label above in 14px semibold. Disabled fields turn grey. Selects are native; dependent selects stay disabled until the previous one is chosen. Checkboxes and radios are native, tinted teal. The build currently marks invalid checkout fields with a red border and red message; this falls outside the Fitment-Only Rule and is not yet settled, so do not extend it.

### Navigation
- **Header:** sticky graphite bar, 64px: menu, text-only brand name, wide joined search, saved-bike button, cart with a white count badge. A thin white demo disclosure strip sits above it.
- **Drawer and sheets:** native popovers; drawer from the left, sheets from the bottom (centred dialog for the bike picker from 40rem). Current link or option is semibold teal, on petrol wash in sheets.
- **Breadcrumbs:** small dim text with chevrons; phones drop the current page.
- **Footer:** white, three columns of dim small links and the independence statement.

### Bike picker
Labelled selects stacked at 12px, then a full-width primary button. On home it sits in the first card beside the headline (stacked on phones).

### Drawing and key list
Drawing in a scrollable card with zoom buttons; hotspots are transparent circles that fill with 20% teal when selected. Each key row has a 48px round key button (solid teal when selected), name, part number and quantity, price, and add or view. Selection highlights both sides.

## Do's and Don'ts

### Do:
- **Do** keep green, red and amber for fitment and fitment warnings.
- **Do** pair every fitment colour with words and an icon.
- **Do** use teal for actions, links, selection and feature line icons, and ink or grey for text and structure.
- **Do** keep targets at least 48px and put the main phone action in the bottom bar.
- **Do** set part numbers in the part-number style with tabular figures.

### Don't:
- **Don't** add animation, transitions or themed art.
- **Don't** add a dark theme without a decision to do so; the system is light only.
- **Don't** use a second accent or a second typeface.
- **Don't** use Boodmo's colours, logo, wording or badges, or anything resembling Royal Enfield's branding.
