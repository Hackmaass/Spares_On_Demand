# 021: Privacy policy

Date: 2026-12-25. Status: accepted; the owner asked for it to be written and published. Text: `apps/web/src/lib/privacy.ts`, page: `/policies/privacy`. It shares its layout with the terms ([020](020-terms-and-conditions.md)): `src/components/legal-page.tsx`.

## It describes the site as it is
Checked in the code and on the live site on 2026-12-25:
- Checkout saves nothing. The name and address go into the WhatsApp link ([006](006-whatsapp-only-orders.md)), so WhatsApp can receive them before the customer presses send. The policy says so.
- Two cookies for shoppers, `sod_bike` and `sod_cart`, 30 days each. No analytics, no advertising, no request to another website. A test in `tests/shop.spec.ts` checks this.
- Hosting is Vercel, the shop's email is Gmail, messages are on WhatsApp.

**Change the policy in the same change** as any of these: a new cookie, form field, analytics tool or outside service, `NEXT_PUBLIC_PRICES=on` (the pincode box and `sod_pin`), or saved orders coming back (database, Resend emails, `sod_device`).

## Promises the shop has to keep
Written for the owner, who still has to confirm them:
- Offers go only to people who agreed to receive them.
- Messages, photos and refund details are deleted once the order, return, warranty claim or dispute is over. Invoices are kept for the GST period (72 months from the due date of that year's annual return).
- A request to see, correct or delete details is answered within one month, free of charge. Complaints are acknowledged within 48 hours, as in the terms.
- The shop never asks for a card number, CVV, UPI PIN, password or OTP.

## The law it is written for
The 2011 rules under the Information Technology Act, 2000 (a published privacy policy, a named grievance officer, one month to resolve a grievance) and the Digital Personal Data Protection Act, 2023, whose main duties start in May 2027. Both were read in commentaries, not in the official text.

## Still missing
- The grievance officer (name, designation, contact) and the shop's address, for both legal pages.
- A lawyer's review.
