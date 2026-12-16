# 006: Orders go to WhatsApp, no database, for now

Date: 2026-12-16. Status: accepted. Replaces the saved-order flow of [005](005-order-requests.md) until a database is set up.

## Decision
"Send order on WhatsApp" validates the customer's name and delivery address, builds one structured message and redirects to `wa.me/<ORDER_WHATSAPP>`. Nothing is saved and no email is sent, so the checkout needs no `DATABASE_URL`, `DATA_KEY` or login. The cart is kept, so backing out of WhatsApp loses nothing.

The message has bold sections: order number, customer, delivery address, note, bike, then one numbered block per part (part number, quantity, and a `CHECK:` line when the part does not fit the saved bike, since this message is now the only place the shop sees it). Long carts drop parts, never the name or address (link cap 1800 characters). Code: `orderWhatsAppUrl` in `src/server/orders/index.ts`.

## Privacy (rule 6)
- The customer's **name and address are in the `wa.me` link**, built on the server and sent to their own device as a redirect. They are not stored or logged by us. Decided by the owner on 2026-12-16; the earlier design kept them out of the link.
- **No phone field.** The customer sends from their own WhatsApp, so the shop already has the number, and it never travels in a link.
- Rule 6 still applies to VIN, phone and number plate. A VIN or plate must not be added to this message.

## What is switched off, not deleted
`createOrder` and the order store, My orders (`/account/orders`), the owner's inbox (`/admin`, `/staff`), reorder and cancel, the order alert email, and `/checkout/success`. Nothing links to them (the My orders menu item is gone) and nothing creates orders, so they stay empty. Their E2E tests are `test.skip` with a pointer here. Switch them back on when there is a database (`DATABASE_URL`, `DATA_KEY`, `pnpm db:migrate`) by pointing `placeOrder` back at `createOrder`.

## Which number
The footer number, +91 80078 15854 (`footer.whatsapp` in `src/lib/strings.ts`), chosen by the owner on 2026-12-17. `ORDER_WHATSAPP` overrides it (digits with country code), for example to test with another number. The owner must still confirm it is registered on WhatsApp.
