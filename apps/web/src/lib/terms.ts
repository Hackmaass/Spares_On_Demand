// The terms and conditions, from the owner's draft of 2026-12-25 (docs/decisions/020-terms-and-conditions.md).
// Kept out of strings.ts because client components import that file, and this text would ship to every visitor.
// Change `updated` with any change to the text. Clauses refer to sections by number: check them if you add or move one.

/** A clause is a sentence or two, or a lead line with a list under it. */
export type Clause = string | { lead: string; items: string[] };
export type Section = { id: string; title: string; clauses: Clause[]; link?: { href: string; label: string } };
/** What a legal page shows (components/legal-page.tsx). The labels and business details below are shared by all of them. */
export type LegalDoc = { description: string; updated: string; key: string[][]; sections: Section[] };

export const terms = {
  description: "The terms for ordering from Spares on Demand: prices and quotes, delivery, returns, refunds, warranty and complaints.",
  updated: "25 December 2026",
  updatedLabel: "Last updated",
  contents: "On this page",
  keyTitle: "The main points",
  key: [
    ["Price", "We confirm the price, delivery charge and stock on WhatsApp before you pay."],
    ["Cancelling", "Full refund if you cancel before the order ships. Special-order parts are the exception."],
    ["Problem with a part", "Contact us within 48 hours of delivery if it is wrong, damaged, defective or not as described."],
    ["You chose the wrong part", "We may keep 70% of the invoice value as a restocking fee, and you pay return shipping. Check the fit before you order."],
  ],
  businessTitle: "Business details",
  business: { name: "Business name", gstin: "GSTIN", website: "Website", phone: "Phone", email: "Email" },
  legalName: "Nirakar Engineers",
  gstin: "27AVZPR1435L1ZQ",
  sections: [
    {
      id: "about",
      title: "About these terms",
      clauses: [
        "This website, www.sparesondemand.com, is run by Nirakar Engineers under the name Spares on Demand. “We” and “us” mean Nirakar Engineers. “You” means anyone who uses the website or orders from us.",
        "By using the website, asking for a quote or placing an order, you agree to these terms and to our Privacy policy.",
        "Nothing in these terms takes away the rights you have under the Consumer Protection Act, 2019 or any other law that cannot be set aside by agreement.",
      ],
    },
    {
      id: "ordering",
      title: "Who can order",
      clauses: [
        "You must be 18 or older and legally able to enter into a contract.",
        "You do not need an account. Give us correct contact, delivery and bike details, because we rely on them to choose and send the right part.",
        "We may refuse orders where we see misuse, fraud or a breach of these terms.",
      ],
    },
    {
      id: "fitment",
      title: "Products and fit",
      clauses: [
        "We sell genuine manufacturer parts, OEM-equivalent parts and aftermarket parts. If a listing does not say which type a part is, ask us and we will tell you before you pay.",
        "Check that a part suits your bike before you order, using the model, year, part number or VIN (chassis number). If you are not sure, send us the details and ask.",
        "The fit check on this website compares parts with the parts books and brand catalogues we hold. It is there to help you choose and does not guarantee that a part will fit.",
        "Pictures, drawings and descriptions are for guidance. The part you receive may differ slightly in appearance or packaging.",
      ],
    },
    {
      id: "pricing",
      title: "Prices and payment",
      clauses: [
        "Prices are in Indian rupees. A price shown on the website is the maximum retail price (MRP), including GST. Prices may vary, so the price that applies to your order is the one in our quote.",
        "Our quote also gives the delivery charge and the total. You pay after you have seen it, not when you send an order request.",
        "Payment options may include UPI, cards, net banking and cash on delivery. We tell you which ones are available for your order. Online payments are processed by third-party payment providers under their own terms.",
        "An order request is not a confirmed order. An order is accepted only when we send you an order confirmation.",
        "We may decline or cancel an order if the part is out of stock, we suspect fraud, we cannot deliver to your pincode, or the price or listing was wrong. If you have already paid, you get a full refund.",
      ],
    },
    {
      id: "quotes",
      title: "Quotes, bulk and special orders",
      clauses: [
        "A quote is valid for the period written in it and depends on stock. If it gives no period, check the price with us again before you pay.",
        "Business customers must give a valid GSTIN when ordering to receive a tax invoice in the business's name.",
        "A special-order part is one we order from a supplier, or have made, for you. We tell you before you pay if a part is a special order. Once we have ordered it from the supplier, you may not be able to cancel it.",
      ],
    },
    {
      id: "delivery",
      title: "Shipping and delivery",
      clauses: [
        "We ship across India to pincodes our couriers serve. Delivery dates are estimates, not guarantees.",
        "The parts are at our risk until they are delivered to you, and at yours after that.",
        "Inspect the package when it arrives. Report any damage within 48 hours of delivery, with photos of the part and the packaging.",
        "We are not liable for delays outside our control, such as courier delays, weather or strikes.",
      ],
    },
    {
      id: "returns",
      title: "Cancellations, returns and refunds",
      clauses: [
        "You can cancel an order before it ships for a full refund, except a special-order part that we have already ordered from the supplier (section 5).",
        {
          lead: "Contact us within 48 hours of delivery to return a part that is:",
          items: ["not the part you ordered", "damaged when it arrived", "defective", "not as described"],
        },
        "In those cases we pay for return shipping. Send us your order number, the invoice and photos of the part, and wait for our reply before you send anything back.",
        "Returned parts must be unused, not installed, in the original packaging and with the invoice. If a fault shows only after the part is fitted, contact us and we will handle it under section 8.",
        {
          lead: "We do not accept returns of:",
          items: [
            "parts that were installed, modified or damaged after delivery",
            "electrical or electronic parts once the seal is opened, unless the part is defective, not the one you ordered or not as described",
            "special-order parts, unless the part is defective, not the one you ordered or not as described",
          ],
        },
        "If we sent the part you ordered and it does not fit because of your own selection, contact us within the same 48 hours. We may charge you for return shipping and a restocking fee of 70% of the invoice value. For example, on a ₹1,000 invoice the refund would be ₹300, less return shipping.",
        "If the bike details you gave us were correct and our listing or advice was wrong, that is not your own selection. We treat the part as not as described and the restocking fee does not apply.",
        "We inspect returned parts. Refunds go to your original payment method within 5 to 7 business days of the part passing inspection. If you paid cash on delivery, we refund you by UPI or bank transfer.",
      ],
    },
    {
      id: "warranty",
      title: "Warranty",
      clauses: [
        "Genuine and OEM parts carry the manufacturer's warranty, on the manufacturer's terms.",
        "Aftermarket parts carry a warranty only if the listing or invoice says so. Otherwise they are sold without one.",
        "A warranty does not cover wear and tear, incorrect installation, misuse, accidents, modification or use outside the part's specification.",
        "To make a claim, send us the invoice. We may also ask for photos or to inspect the part.",
        "Where the law allows, the remedy is repair, replacement or refund.",
      ],
    },
    {
      id: "safety",
      title: "Safety and installation",
      clauses: [
        "Some parts are critical to safety, such as brakes, steering, suspension, wheel, drive and electrical parts. Have them installed by a qualified technician.",
        "We are not liable for loss caused by incorrect installation.",
        "Some performance parts, such as exhausts and engine tuning units, can affect your bike's warranty, its insurance or whether it is legal on the road. Check before you fit one.",
      ],
    },
    {
      id: "ip",
      title: "Brand names and our content",
      clauses: [
        "Brand names, logos and part numbers belong to their owners. We use them only to identify a part or say what it fits. It does not mean that the owner endorses us or is connected with us.",
        "The rest of the website's content, design and software is owned by us or licensed to us. Do not copy, scrape or reuse it without our written permission.",
      ],
    },
    {
      id: "conduct",
      title: "Using the website",
      clauses: [
        {
          lead: "You may not:",
          items: [
            "use the website for anything unlawful",
            "give false details or send fake orders",
            "try to hack, scrape or overload the website, or get around its security",
            "upload or send anything harmful, such as malware",
            "pretend to be someone else, or to act for us",
          ],
        },
        "We may block access for anyone who breaks these rules.",
        "We try to keep the website available and correct, but we do not promise that it will always work or be free of errors.",
      ],
    },
    {
      id: "liability",
      title: "Our liability",
      clauses: [
        "If we are liable to you for an order, our liability is limited to the amount you paid for that order.",
        "We are not liable for indirect losses, such as lost income, workshop time or towing.",
        "These limits do not apply to fraud, to death or injury caused by our negligence, to our responsibility for defective products, or to anything else the law does not let us limit.",
      ],
    },
    {
      id: "privacy",
      title: "Your personal details",
      clauses: [
        "Your order request opens in WhatsApp with your name, address and parts filled in, and reaches us when you send it. WhatsApp's own terms apply to that service.",
        "We use your details to answer you and to handle your order, as our Privacy policy explains.",
      ],
      link: { href: "/policies/privacy", label: "Privacy policy" },
    },
    {
      id: "complaints",
      title: "Complaints",
      clauses: [
        "If something goes wrong, call or email us using the business details below. Include your order number if you have one.",
        "We acknowledge a complaint within 48 hours and aim to resolve it within one month of receiving it.",
      ],
    },
    {
      id: "law",
      title: "Governing law",
      clauses: [
        "These terms are governed by the laws of India. Disputes go to the courts in Maharashtra.",
        "If you are a consumer, you can also take a complaint to the consumer commission for the place where you live or work.",
      ],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      clauses: [
        "We may update these terms. The date at the top shows the latest version. The version in force when you place an order applies to that order.",
        "If a court finds that one part of these terms cannot be enforced, the rest still applies.",
      ],
    },
  ] satisfies Section[] as Section[],
};
