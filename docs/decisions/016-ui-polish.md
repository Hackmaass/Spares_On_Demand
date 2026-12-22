# 016: UI polish: less repetition, one buying column, real pictures where we have them

Date: 2026-12-22. Status: built on branch `ui-polish`.

## Why
The owner asked for an audit of the whole site and a more pleasing, easier interface. The look (Redline, 004) stays. The audit found repetition and empty space, not a wrong style: the footer was longer than most pages, a saved bike was asked for again on home, the part page had holes on desktop and showed the part number three times.

## Decisions
- **Home, bike saved:** the hero card shows the bike with *Shop parts*, *Parts drawings*, *Change bike*. The bike choice stays in the hero (owner, 2026-12-21); without a bike the form is unchanged.
- **Performance accessories** is one full-width tile with four of the catalogue cut-outs (012), which also ends the orphan thirteenth tile.
- **Desktop navigation:** the black strip also carries Categories, Parts drawings, Service kit (only for a bike that has one) and My Garage. Menu and Cart show their names. Phones are unchanged.
- **Part page:** the buying box is a sticky right column on desktop. The specification card and the "No photo yet" box are gone. With a bike saved the button reads *Change bike*, not *Check compatibility* under an answer already given.
- **Lists:** the whole row opens the part; Add stays its own button. Category pages drop the filter panel that repeated the bike bar; a category with one place opens it.
- **Footer:** link groups fold on phones and use two columns on desktop. Every link is still in the page.
- **Selects** stay native, with our own inset chevron.
- **Service kit:** on phones the *Add N items* button stays at the bottom of the screen.
- **Top bar** is one line on phones: "Prices may vary. We confirm before you pay."
- **No match in search** offers WhatsApp with the query filled in.

## Not done
`DESIGN.md` is not updated (still "no animation"): it needs impeccable's documenter. No real-phone or screen-reader test.
