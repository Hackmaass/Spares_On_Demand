# 011: More than one make; category-first home

Date: 2026-12-21. Design: `docs/superpowers/specs/2026-12-21-multi-make-picker-design.md`.

## Decision
The shop is no longer "Royal Enfield only" by design. Bike choice is **Make → Model → Variant (→ Tank paint)**. Eleven makes are listed with no models yet: Kawasaki, Bajaj, Triumph, Jawa, Yezdi, Husqvarna, KTM, Honda, Suzuki, Harley-Davidson, Yamaha. Royal Enfield holds every bike we have a parts book for.

- A make with no bikes shows "Catalogue coming soon" in the picker and has no Search button. It never reaches a part page or a fitment answer. Its first bike is added together with its imported book (`server/bike/registry.ts`: set `makeId`; the make itself is already in `MAKES`).
- "Java" is spelled **Jawa** and "Harley Davidson" Harley-Davidson, the brands' own spellings.
- The picker starts on the saved bike's make, else Royal Enfield, so a Royal Enfield rider taps no extra select.
- Home keeps the bike picker in the red hero at the top (the owner asked for it back there on 2026-12-21, after a first version that put a "Find parts for your bike" button below the categories). The categories grid follows it. Category pages show "Parts for <bike> · Change · All bikes". Choosing a bike while on a category page keeps the shopper on it (`safeNext` allows only `/c/<known category>`).
- Choosing a bike from a category page **replaces the saved garage bike**. The model is one saved bike.

## Why not a makes table
The registry is code with one entry per imported book. A table would need a migration and a seed for no gain.

## Left as is, on purpose
- The home headline and SEO copy still say "Royal Enfield spare parts". That stays true while Royal Enfield is the only make with parts. **Change it when the first other make is imported.**
- The footer bike list is still one plain list: with one populated make, grouping would change nothing.
- "Royal Enfield" appears only as plain text naming the make (CLAUDE.md rule 8). Brand and trade-dress rules are unchanged.
