# 008: Declutter browsing (grouped lists, quiet rows, folded index)

Date: 2026-12-17. Status: built on branch `browse-declutter`, not pushed.

## Why
Phone review found the browsing screens overwhelming: a category was one flat grid (233 parts for one bike, 1,554 without, 10 to 65 pages) in book order with the same grey icon and red Add button on every card; the figure page showed about 45 red buttons; the diagrams index had 51 sections open at once.

## Decisions (owner, 2026-12-17)
- **Group by where the part sits.** Category pages list the drawing section names (brackets and " - " removed, so "Crankcase RH - Cover Side" and "Crankcase RH Cover Side" merge) with counts; a group shows its parts A to Z, fasteners last. Search stays a ranked list and shows the place under each result.
- **Add only when fit is certain.** List rows and cards (also the home kit) show Add only on FITS. No bike, CHECK and NO show View part. This matches the figure page and non-negotiable 1.
- **Quiet rows, one red action.** List and figure rows use an outlined "Add"; the red Add stays for the product page and the phone bar of the chosen drawing part.
- **Folded diagrams index.** Twelve headings with section counts; `?c=` opens one.
- **Part numbers stay masked** on list rows (Boodmo parity, owner kept it). The mask is still a conflict with the Readable Number Rule; revisit if riders compare numbers.

## Not done
Bike page spec box and duplicate routes, footer "Older models" group, name-identical search results beyond the place line. Names with underscores ("Bolt_rocker cover") escape the fastener-last rule.
