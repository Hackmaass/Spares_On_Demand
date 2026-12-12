---
name: Spares on Demand
description: Redline. A parts counter in signal red, white and black, set in a wide leaning wordmark voice.
colors:
  accent: "#e10000"
  accent-strong: "#b80000"
  accent-tint: "#fdeceb"
  ink: "#0b0b0b"
  bar: "#0b0b0b"
  bar-dim: "#bdbdbd"
  ground: "#f4f4f4"
  surface: "#ffffff"
  line: "#dedede"
  edge: "#767676"
  dim: "#575757"
  fit: "#17692f"
  fit-tint: "#e7f4eb"
  "no": "#0b0b0b"
  check: "#7a4a00"
  check-tint: "#fff3d9"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.6vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.03em"
    fontVariation: "wdth 118; italic"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 3.2vw, 2.25rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.02em"
    fontVariation: "wdth 112; italic"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 2vw, 1.375rem)"
    fontWeight: 800
    lineHeight: 1.25
    fontVariation: "wdth 108"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-small:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    letterSpacing: "0.08em"
    fontVariation: "wdth 112"
  part-number:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontWeight: 500
    letterSpacing: "0.03em"
    fontFeature: "tnum"
  fit-chip:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.4
rounded:
  card: "2px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "40px"
  target: "48px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.card}"
    padding: "8px 18px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.card}"
    padding: "8px 18px"
    height: "48px"
  button-outline-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
  button-quiet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "8px 18px"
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
    padding: "12px"
  hero:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
  bike-strip:
    backgroundColor: "{colors.bar}"
    textColor: "{colors.surface}"
    height: "48px"
  band:
    backgroundColor: "{colors.bar}"
    textColor: "{colors.surface}"
  fit-chip-fits:
    backgroundColor: "{colors.fit-tint}"
    textColor: "{colors.fit}"
    typography: "{typography.fit-chip}"
    rounded: "{rounded.card}"
    padding: "2px 8px"
  fit-chip-no:
    backgroundColor: "{colors.no}"
    textColor: "{colors.surface}"
    typography: "{typography.fit-chip}"
    rounded: "{rounded.card}"
    padding: "2px 8px"
  fit-chip-check:
    backgroundColor: "{colors.check-tint}"
    textColor: "{colors.check}"
    typography: "{typography.fit-chip}"
    rounded: "{rounded.card}"
    padding: "2px 8px"
  fit-chip-nobike:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.dim}"
    typography: "{typography.fit-chip}"
    rounded: "{rounded.card}"
    padding: "2px 8px"
---

# Design System: Spares on Demand

## Overview

**Creative North Star: "Redline"**

A parts counter drawn from the owner's logo: signal red, white and black, with the wordmark's wide, heavy, forward lean carried into every heading. The layout and catalogue steps follow Boodmo's marketplace; the identity is our own. White cards sit on neutral grey under a white header, one red marks what can be pressed, and black carries structure and weight. The build is light mode only.

The signature gesture is the tail: a red hero slab whose lower edge sweeps away like a bike's tail, repeated once at the top of the black "How this shop works" band, so the page ends on weight. Every section title is led by a small red slanted marker, the tail of the logo's lean. Nothing moves; edges are square (2px) and density is that of a working catalogue.

Confirmed rejections: animation, themed art, arcade styling; decoration that is not information; Boodmo's colours, logo, wording or badges; any Royal Enfield trade dress ("Royal Enfield" appears only as plain text naming what a part fits).

**Key Characteristics:**
- Light only; white on neutral grey, white header, black "your bike" strip
- One red for every action, link and selection; logo red stays in the logo files
- Fitment: green fits, amber check, ink-black "Doesn't fit"; red is never fitment
- One typeface (Archivo variable): wide heavy italic headings, upright normal-width text, tabular figures
- 2px corners, hairline borders, one faint resting shadow
- Red hero slab and black band with the slanted tail cut
- One line-icon set (Lucide); no transitions or animation

## Colors

Red, white and black from the logo, with three reserved fitment colours.

### Primary
- **Signal Red** (`accent`, #e10000): primary buttons, hero slab, section markers, category icons, cart count, text selection, caret, native control tint, current menu item, footer banner. 5.0:1 with white text.
- **Deep Red** (`accent-strong`, #b80000): primary-button hover, text links (7:1, also on pale rows), invalid field borders and error messages.
- **Red Wash** (`accent-tint`, #fdeceb): pale highlight rows and selected states.

### Fitment (reserved)
- **Fits Green** (`fit` on `fit-tint`): the part fits the saved bike.
- **Ink-Black No-Fit** (`no`, ink black with white text): the part does not fit; chip or panel with a cross icon and words.
- **Check Amber** (`check` on `check-tint`): fit depends on paint or version; also fitment warnings.

### Neutral
- **Ink** (`ink`, #0b0b0b): text, focus outline, outline-button border.
- **Wheel Black** (`bar`, #0b0b0b): "your bike" strip, footer, the "how this shop works" band, demo disclosure strip.
- **Bar Grey** (`bar-dim`, #bdbdbd): secondary text and icons on black.
- **Counter Grey** (`ground`, #f4f4f4): page background, picture placeholders, disabled fields, discount pill, no-bike chip.
- **White** (`surface`): header, cards, fields, sheets, drawer, hero card; text on red and black.
- **Hairline** (`line`, #dedede): card borders and row dividers.
- **Control Edge** (`edge`, #767676): field and quiet-button borders (4.5:1 on white); placeholder-picture icons.
- **Dim Ink** (`dim`, #575757): secondary text and placeholders.

The logo's own red (#FE0000, 4.03:1 on white) appears only inside `apps/web/public/brand/*.svg`. On black the focus outline switches to white.

### Named Rules
**The Red Is Never Fitment Rule.** Red marks brand and action. Fitment is green, amber, or ink black; a part that does not fit is never shown red.

**The Ink-Black No-Fit Rule.** "Doesn't fit" is a black chip or panel with a cross icon and words, so the strongest warning is the heaviest object, not a colour that also means "press here".

**The One Red For UI Rule.** UI red is #e10000 (and #b80000 for text and errors). #FE0000 stays in the logo files and large graphics only.

**The Never-Colour-Alone Rule.** A fitment state is always words plus an icon plus colour.

## Typography

**Font:** Archivo (variable weight and width, normal and italic; with system-ui, sans-serif). One family for everything.

**Character:** the wordmark's voice: wide, heavy and leaning forward for headings; upright, normal-width and plain for text. Figures are tabular on the whole page so prices and part numbers align.

### Hierarchy
- **Display** (800 italic, stretch 118%, 32 to 60px fluid, 1.04, -0.03em): the home hero line only, on red.
- **Headline** (800 italic, stretch 112%, 24 to 36px fluid, 1.12, -0.02em): page title, one per page; balanced wrapping, may break anywhere for long names.
- **Title** (800 upright, stretch 108%, 18 to 22px fluid, 1.25): section titles, each led by a skewed red marker (0.4rem by 1.05em, skewX -14deg). Footer and band headings reuse the 108% stretch.
- **Body** (400, 16px, 1.5): running text and field input.
- **Body small** (400, 14px): secondary lines, breadcrumbs, field labels, footer.
- **Label** (700, 13px, stretch 112%, 0.08em, uppercase): primary and outline button text; the "your bike" caption on the black strip. Quiet buttons drop the uppercase, tracking and width (600, 14px).
- **Part number** (500, 0.03em, wraps anywhere): every part and order number.
- **Prices** (700): 18px on a listing card, struck MRP in dim small text and "% off" in a grey pill. Tile and bike names use 700 at 106% stretch.
- Fit chip text is 700 at 13px.

### Named Rules
**The Readable Number Rule.** A part number is set with the part-number style, never truncated where it identifies the product. Listing cards alone show a deliberately masked form.

## Layout

One centred column, `76rem` maximum with 16px side padding (`shell`). The header is sticky: a 64px bar (72px from md) with menu, logo, search (from lg; open row below on home and search on smaller widths) and cart; directly under it a black 48px "your bike" strip, always visible at every width.

- Home: the hero is a two-column grid from lg (headline, then a 24rem white bike-picker card); stacked below.
- Listings: cards go 1, 2 (sm), 3 (md), 4 (xl) across; on phones a listing card is a horizontal row.
- Category tiles: 3, 4, then 6 across. Bike tiles: 2, 3, then 4.
- Footer: logo plate, categories, bikes, independence statement in a four-column grid from md.
- Rhythm: 8px between tiles (12px from lg), 12px between listing cards, 16px inside the shell, 40px between home sections.
- Every touch target is at least 48px high.

**Phone behaviour (below 64rem).** A fixed bottom buy bar (3px red top border) holds the page's main action; scroll padding keeps focused content clear of it. Below 30rem of height (a phone held sideways) the header stops sticking.

## Elevation & Depth

Mostly flat. Depth comes from white against grey and a hairline border. Cards carry one faint resting shadow that does not change on hover. Stronger shadows belong only to layers that cover the page.

### Shadow Vocabulary
- **Card** (`0 1px 2px rgb(0 0 0 / 0.06), 0 3px 10px rgb(0 0 0 / 0.04)`): cards.
- **Hero card** (`0 14px 34px rgb(0 0 0 / 0.22)`): the white picker card on the red hero.
- **Bottom sheet** (`0 -8px 32px rgb(0 0 0 / 0.22)`, 4px red top edge, 55% black backdrop): sort, filter and bike sheets.
- **Drawer** (`8px 0 32px rgb(0 0 0 / 0.22)`, 4px red right edge): side menu, same backdrop.
- **Buy bar** (`0 -4px 16px rgb(0 0 0 / 0.1)`): phone bottom bar.

### Named Rules
**The Still Surface Rule.** No transitions, animations or hover lift. State changes are instant changes of colour or border; a press drops opacity to 65% for the instant of the tap.

## Shapes

Square-cornered: 2px radius on cards, buttons, fields, fit chips and placeholder pictures. The exceptions are the cart count (full circle) and the discount pill. Borders are 1px (1.5px on buttons, 2px on invalid fields). Sheets and the drawer carry a 4px red edge; on the bike picker dialog (from sm) the left edge is red.

The tail is the one non-rectangular shape: the hero's lower edge is clipped (`polygon(0 0, 100% 0, 100% 88%, 64% 100%, 0 100%)` from 48rem, 93% / 62% below) and the black band's top edge is clipped (`polygon(0 2.5rem, 100% 0, 100% 100%, 0 100%)`). Section titles take a skewed red marker as the small echo.

Icons are Lucide line icons.

### Named Rules
**The Tail Cut Rule.** The slanted edge appears only on the red hero and the black band. No other element is clipped or skewed except the section-title marker.

## Components

### Buttons
- **Shape:** 2px corners, 48px minimum height, 8px by 18px padding, 1.5px border, 13px wide-set uppercase bold label.
- **Primary:** solid red, white label. The main action of a view or offer. Hover deepens to #b80000.
- **Outline:** white with ink border and ink label; hover fills ink with white label.
- **Quiet:** white with grey edge border, sentence-case ink label; hover turns ground grey with an ink border. Utilities (copy, quantity, view part).
- **States:** focus is a 3px ink outline offset 2px (white on black); disabled is 55% opacity and not-allowed. Pending buttons change their words.

### Fit chips and fit panel
The signature component. Chip: 2px corners, 14px icon (circle-check, circle-x, circle-alert, circle-help) and short words, in four states: fits (green on tint), doesn't fit (white on ink black), check (amber on tint), no bike chosen (grey). The same colours fill a panel on the product page with a full sentence naming the bike.

### Cards / Containers
White, 1px hairline, 2px corners, faint shadow, 12px padding. A linked card turns its border ink on hover (mouse only). A listing card whose fit is wrong or unconfirmed shows a quiet View part button in place of Add to cart. Missing photos show a category icon on grey. Category tiles show a red line icon above the name.

### Inputs / Fields
White, 1px control-edge border, 2px corners, 48px high, 16px text. Placeholder in dim; disabled fields turn grey. Invalid fields take a 2px deep-red border with a worded message. Selects are native; checkbox, radio, caret and accent use red.

### Navigation
- **Header:** sticky white bar with hairline bottom border; menu button, mark (from 430px) plus wordmark, wide joined search, cart with a red count badge. Above it, a thin black demo disclosure strip.
- **Your-bike strip:** full-width black button under the header, bike icon, uppercase "your bike" caption (from sm), bike name and paint, an underlined Change.
- **Drawer and sheets:** native popovers; drawer from the left, sheets from the bottom (centred dialog for the bike picker from sm). The current drawer link is bold red.
- **Footer:** black; logo on a white plate, link columns in bar grey, then a full-width red banner with the web address and phone in white.

### Hero and black band
The hero is a red slab with white display type and the white bike-picker card. The "How this shop works" band is black, with the tail cut at its top and three facts divided by 1px translucent white rules.

### Bike picker
Labelled selects stacked, then a full-width primary button. On home it sits in the white hero card; the same picker fills the bike sheet.

## Do's and Don'ts

### Do:
- **Do** use #e10000 for every action, link-like control, marker and selection; use #b80000 for link text, hover and errors.
- **Do** show "Doesn't fit" as an ink-black chip or panel with a cross icon and words, and pair every fitment colour with words and an icon.
- **Do** set headings in Archivo wide heavy (h1 italic 800 at 112%, display 118%, h2 upright 800 at 108%) and text upright at normal width.
- **Do** keep targets at least 48px and put the main phone action in the bottom bar.
- **Do** place the logo on white, on a white plate, or use the white version on black.
- **Do** set part numbers in the part-number style with tabular figures.

### Don't:
- **Don't** use red for any fitment state, or green, amber or black for anything but fitment (black structure surfaces excepted).
- **Don't** use the logo's #FE0000 in UI text or controls.
- **Don't** add animation, transitions, hover lift or themed art.
- **Don't** add a dark theme without a decision to do so; the system is light only.
- **Don't** slant, clip or skew anything beyond the hero, the black band and the title marker.
- **Don't** use a second accent or a second typeface, or round corners beyond 2px.
- **Don't** depart from Boodmo's catalogue structure, and don't use Boodmo's colours, logo, wording or badges, or anything resembling Royal Enfield's branding.
