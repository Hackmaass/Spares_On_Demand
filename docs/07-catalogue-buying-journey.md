# 07 — Buying from the catalogue: the customer journey

How a rider or mechanic gets from "my bike needs a part" to a paid order **by working through an RE illustrated parts catalogue**, the way Boodmo users go through its OEM catalogue (doc 01 §7). The generic selection flow and the fitment engine are in [doc 03](03-part-selection-flow.md); this doc covers **what a real RE catalogue makes the buyer decide**, and how the store handles each decision.

Reference book: *Thunderbird 350 & 500 Spare Parts Catalogue*, Part No. 888189/a, v1.01, Apr 2013, updated up to SB/Tech/687 (192 pages). Other RE books follow the same layout.

## 1. What the book looks like (and what each element becomes)

| In the book | What it is | In our store |
|---|---|---|
| **Group index pictorial** (00-10) | Thumbnails of ~45 groups: `01-10 Engine`, `02-30 Air Filter (500cc)`, `05-20 Rear Wheel`… | Diagram groups page for the bike. Group code kept as the figure's reference |
| **Group page** | Exploded drawing on the left page, part table on the right | Diagram viewer: hotspots ↔ table rows (dev/04 §7) |
| **Key No. (numeric)** `1…n` | A callout on the drawing | Hotspot + row |
| **Key No. (alpha)** `A1, A2…` | A serviceable **assembly or kit**, made of listed key nos ("Key Nos. 2 to 5, 7, 8, 13") | A kit row. Tapping it highlights all its member hotspots |
| **Two part-number columns** (TB350 / TB500) | One book, two models. Blank cell = not used on that model | Fitment per config. Rows with no part for the active bike are hidden |
| **No part number** | "Not individually serviced" | Greyed row that names the assembly to buy instead |
| **QTY** | Per vehicle (4 bolts, 2 studs) | Pre-filled quantity |
| **Reference** column | Child part no. inside a kit, or a Service Bulletin no. | Kit membership (`kit_item`); SB no. goes into `source_ref` only |
| **Remarks: "Old No. X"** | X was replaced by this number | Supersession |
| **Remarks: "Alt. No. Y"** | Y is interchangeable | Cross-reference (exact) |
| **Remarks: "Served in Kit Ref. A5"** | Can't be bought alone | Redirect to kit A5 |
| **Remarks: "Old Type / New Type", "< Feb '13", "> Mar '13"** | A change mid-life, split by **build date** | Fitment condition on build month (see §3) |
| **Remarks: STD / 0.1 mm / 0.2 mm oversize** | Repair sizes; only one applies to a given engine | A size picker (see §4.2) |
| **Remarks: colour/finish** ("Matt Black, Powder Coated") | Cosmetic variant | Colour fitment (doc 03 §2) |
| **MOQ** | RE's pack size for **dealers** ordering from RE's spare parts department (40 for a screw) | **Never shown to customers, never a minimum.** Sellers may use it to set their own pack offers |
| **Part Number Index** (10-00) | Part no. → page | Part-number search |
| Special tools (08), wall charts, service publications (09-00…09-30) | Dealer material | Not sold at launch |
| After Market Parts (09-40) | RE accessories | Accessories category; separate decision |

**Finding:** this book never splits a part by frame or engine number. Mid-life changes are marked **Old Type / New Type**, sometimes with a build date. That changes doc 02's assumption ("up to frame no. X"): for this book the deciding fact is **month and year of manufacture** (printed on the RC), or a picture of the old and new part. Check other books before generalising.

## 2. The journey

```mermaid
flowchart TD
    S([Needs a part]) --> P{Has a part no.?<br/>from mechanic, old box, this book}
    P -->|Yes| PN[Search part no.<br/>follows Old No. → current]
    P -->|No| B[Identify bike<br/>doc 03 §2]
    B --> Q[Ask only what this book splits on:<br/>TB350/500 · carb/EFI · build month]
    Q --> G[Diagram groups<br/>= book's pictorial index]
    G --> F[Figure: drawing + table<br/>other model's rows hidden]
    F --> H[Tap hotspot ↔ row]
    H --> C{Row type?}
    C -->|Normal part| PDP
    C -->|Served in kit only| K[“Comes in Kit A5” →<br/>kit row, shows what else is in it]
    C -->|Assembly A1…| AS[Whole assembly or<br/>pick components]
    C -->|Sizes STD/O/S| SZ[Pick one size<br/>deliberately]
    C -->|Old/New Type| T[Build month or<br/>photo question]
    K --> PDP
    AS --> PDP
    SZ --> PDP
    T --> PDP
    PN --> PDP[Product page: fitment banner,<br/>offers from sellers]
    PDP --> CART[Cart: qty pre-filled from book,<br/>fitment per line, “you'll also need”]
    CART --> CO[Checkout: bike context +<br/>book reference stored on order]
    CO --> D([Order placed])
```

### Step 0. Two ways in
- **Part number in hand (likely the most common way for buyers who own this book, and for every mechanic).** Search normalises it (`586025/A`, `586025A`, `586025`), follows **Old No.** links forward to the current number, and lands on the product page with the fitment banner. No diagram needed.
- **No part number.** Identify the bike, then browse the diagram the way they'd flip the book.

### Step 1. Identify the bike (what *this* book needs)
Doc 03 §2 applies. For a Thunderbird, the book only splits on:
1. **Model:** TB350 or TB500 (which part-number column)
2. **Fuel system:** CV carburettor or EFI (separate groups 02-00 / 02-10, EFI magneto)
3. **Build month and year**, only when the user opens a figure with Old/New Type rows (gear train old vs anti-skip, carb parts, silencer). Ask once, saved to the garage bike. "Don't know" falls back to a photo of both types

Following doc 03's rule: the question is asked only if the figure in front of the user has rows that differ by that attribute.

### Step 2. Diagram groups
Mirror the book's pictorial index so a mechanic holding the paper book finds the same page: groups in book order, book codes shown small (`02-30`), rider names first ("Air filter (500cc)"). Groups that don't apply to the bike (Air Filter 350cc for a TB500, CV Carb for EFI) are hidden. Dealer-only groups (tools, charts, publications) are left out.

### Step 3. Figure: drawing and table
As dev/04 §7. Additions this book needs:
- **Alpha rows (A1…)** sit at the top of the table. Selecting one highlights every member hotspot ("A1 = keys 1–14").
- **Qty from the book** pre-fills the stepper.
- **Remarks** show as short tags: `Replaces 591534/A`, `Interchangeable with 500712/2`, `New type (from Mar 2013)`.

## 3. Choice points (where wrong-part returns come from)

### 3.1 Not sold alone: "Served in Kit Ref. A5"
The row stays visible (the user found the part, so don't hide it) but has no Add button. Instead: **"Only sold in Kit A5: Eccentric Cam Spindle Repair Kit. Includes: …"** → one tap selects the kit row. Never a dead end.

### 3.2 Assembly or components
`A1 Air Filter Assembly Complete` vs `1 Air Filter Element`. Show both prices side by side when the user taps a member of an assembly: "Element ₹X, or the complete assembly ₹Y (includes 14 parts)". Most riders want the element; a crash repair wants the assembly.

### 3.3 Repair sizes: STD / 0.1 / 0.2 mm oversize
Fitment can't answer this: it depends on how the engine was last machined. The row offers a **required size choice with no default**, plus the line "Your mechanic will know; it's stamped on the old part or written on the last job card". Wrong size is a straight return, so Add stays disabled until a size is chosen.

### 3.4 Old Type / New Type
Resolved by the build month (step 1) when the book gives a date. When it gives no date, the row shows **Check** with photos of both types. If both are sold and the new one is backward compatible, show the new one as the safe choice. **Don't assume backward compatibility:** the book says "Old No." but never says whether new fits old. That flag needs a source (distributor or SB) before it is set.

### 3.5 Quantities and pack sizes
Book QTY is per bike. An offer may be a pack (a seller selling bolts in tens). The cart shows "you need 4, pack of 10". MOQ from the book never reaches the customer.

## 4. Product page, cart, checkout
Unchanged from doc 03 §4 and §6, plus:
- **Product page "Where it sits"** links back to the book figure and key no. ("Fig. 02-30, key 14").
- **"You'll also need"** uses the same figure: O-rings, washers and clips with the same parent assembly.
- **Order record** stores the bike context *and* the catalogue reference used (book no., version, SB level, figure, key no.). That is the evidence if a "doesn't fit" return comes in.

## 5. What this implies for the build docs (not applied yet)
1. `figure_item` with `part_id null` loses the child part no. the book gives in the Reference column. Keep the part (status not sold alone) and link the row to its kit.
2. `figure_item` needs a link to the kit row it is served in (`served_in_callout`, e.g. `A5`).
3. Several items on one callout after config filtering means **pick one** (sizes, old/new type, colour). Needs a rule in dev/05 and the viewer.
4. Fitment needs an optional **build month range** next to the VIN and engine-no. ranges, since this book splits on dates.
5. `source_ref` format: `888189/a v1.01 SB687 · 02-30 · key 14`.
6. `supersession.backward_compatible` stays unset until a source confirms it; the importer must not default it to true.
7. Offers may carry a pack size; book MOQ is stored for sellers only.

Diagram source is still an open decision (redraw or licence). The demo ships the book's drawings in the meantime ([decision 003](decisions/003-publish-drawings.md)); the question is still open for launch.
