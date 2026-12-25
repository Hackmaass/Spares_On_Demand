// The privacy policy (docs/decisions/021-privacy-policy.md). It describes what the site does today: a new cookie, form field, analytics tool,
// saved order or outside service must be added here in the same change (NEXT_PUBLIC_PRICES=on brings back the pincode box and its cookie, sod_pin). Kept out of strings.ts for the same reason as terms.ts.
// Change `updated` with any change to the text.
import type { LegalDoc } from "./terms";

export const privacy: LegalDoc = {
  description: "What personal details Spares on Demand collects when you order motorcycle parts, why, who we share them with, and how to see, correct or delete them.",
  updated: "25 December 2026",
  key: [
    ["What we collect", "Your name, delivery address and order, and whatever else you send us on WhatsApp, by email or on a call."],
    ["On this website", "No account, no advertising and no tracking. The address you type at checkout goes into a WhatsApp message. The website does not save it."],
    ["Sharing", "We do not sell your details. We share them only to complete your order, to run the shop or where the law requires it."],
    ["Your choices", "You can ask us at any time to show you, correct or delete the details we hold about you."],
  ],
  sections: [
    {
      id: "about",
      title: "About this policy",
      clauses: [
        "This website, www.sparesondemand.com, is run by Nirakar Engineers under the name Spares on Demand. “We” and “us” mean Nirakar Engineers, which decides how your personal details are used.",
        "This policy covers the details we receive through the website, on WhatsApp, by phone, by email and when we handle an order.",
        "We follow the Information Technology Act, 2000 and its rules, and the Digital Personal Data Protection Act, 2023 as its provisions come into force.",
      ],
      link: { href: "/policies/terms", label: "Terms and conditions" },
    },
    {
      id: "collect",
      title: "What we collect",
      clauses: [
        {
          lead: "When you send an order request:",
          items: ["your name and delivery address", "the parts you want and any note you add", "the bike you saved on the website, if you saved one"],
        },
        {
          lead: "When you message, call or email us:",
          items: [
            "your phone number or email address, and the name on your WhatsApp profile",
            "what you tell us or send us, such as photos of a part, or your bike's registration number or VIN (chassis number)",
            "your business name and GSTIN, if you want a tax invoice for a business",
          ],
        },
        {
          lead: "When you pay us or we refund you:",
          items: ["the amount, the date, how you paid and the payment reference", "your UPI ID or bank account details, if we need them to send a refund"],
        },
        "When you visit the website, our hosting provider handles technical details such as your IP address, your browser type and the pages you open. Every website needs these to work and to block misuse.",
        "We never ask for your card number, CVV, UPI PIN, passwords or one-time passwords (OTP). Do not send them to us, and do not give them to anyone who says they are calling from our shop.",
      ],
    },
    {
      id: "whatsapp",
      title: "Ordering through WhatsApp",
      clauses: [
        "When you press “Send order on WhatsApp”, the website puts your name, address, note, bike and parts into a message and opens it in WhatsApp. The website does not keep a copy.",
        "The message reaches us only when you send it. WhatsApp may receive the text as soon as the message opens, before you press send.",
        "WhatsApp is run by Meta and handles your details under its own privacy policy. If you would rather not use it, call or email us to order.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies and searches",
      clauses: [
        {
          lead: "The website uses two small cookies so that it works as you move between pages:",
          items: ["the bike and paint you saved, or your choice to shop without a bike", "the parts in your cart"],
        },
        "Each one is deleted 30 days after you last changed it. You can delete them sooner in your browser settings. Your saved bike and cart will then be empty.",
        "We do not use advertising or analytics cookies, and we do not follow you on other websites.",
        "What you type in the search box becomes part of the page address, which our hosting provider can see. Search by part name or part number, and do not type your phone number, registration number or VIN there.",
      ],
    },
    {
      id: "use",
      title: "How we use your details",
      clauses: [
        {
          lead: "We use them to:",
          items: [
            "answer you, check which part suits your bike and give you a quote",
            "take payment, send your order and tell you about its progress",
            "handle returns, refunds, warranty claims and complaints",
            "issue invoices and keep the records the law requires",
            "prevent fraud and misuse",
          ],
        },
        "We use the details you give us for the purpose you gave them for, or where the law allows or requires it.",
        "We send you offers only if you have agreed to receive them. You can stop them at any time by telling us.",
      ],
    },
    {
      id: "share",
      title: "Who we share them with",
      clauses: [
        "We do not sell or rent your personal details.",
        {
          lead: "We share only what each of these needs:",
          items: [
            "couriers: your name, address and phone number, to deliver your order",
            "suppliers and manufacturers: details of the part and the bike, and your name or invoice if a warranty claim needs them",
            "banks and payment providers, to take payments and send refunds",
            "the services we work with: WhatsApp for messages, Google for email and Vercel for hosting the website",
            "those who help us with accounts and tax",
            "government authorities, courts and the police, where the law requires it",
          ],
        },
        "Some of these companies may handle your details on computers outside India, as Indian law allows.",
      ],
    },
    {
      id: "keep",
      title: "How long we keep them",
      clauses: [
        "The website does not store your order or address. We hold them in our WhatsApp chats, emails and invoices.",
        "We keep invoices and order records for as long as tax law requires. Under GST law that is 72 months from the due date of the annual return for the year of your order.",
        "We keep messages, photos and refund details for as long as we need them for your order, a return, a warranty claim or a dispute. After that we delete them.",
      ],
    },
    {
      id: "security",
      title: "How we protect them",
      clauses: [
        "The connection between your browser and the website is encrypted. We let only people who need your details for their work see them.",
        "No way of sending or storing information is completely safe. If a breach affects your personal details, we will tell you and the authorities as the law requires.",
      ],
    },
    {
      id: "choices",
      title: "Your rights and choices",
      clauses: [
        {
          lead: "You can ask us to:",
          items: [
            "tell you what personal details we hold about you and who we have shared them with",
            "correct or complete them",
            "delete them",
            "stop using them, if you agreed earlier and have changed your mind",
            "record a person who can use these rights for you if you die or cannot act for yourself",
          ],
        },
        "To ask, call, message or email us using the business details below. We may first check that it is you, for example by asking you to write from the number you ordered with. We reply within one month and do not charge for this.",
        "We may have to keep some details even if you ask us to delete them, such as invoices. If you ask us to stop using details that an open order needs, we may not be able to complete that order.",
      ],
    },
    {
      id: "children",
      title: "Children",
      clauses: [
        "You must be 18 or older to order from us. We do not knowingly collect details from anyone younger. If you think a child has sent us personal details, tell us and we will delete them.",
      ],
    },
    {
      id: "links",
      title: "Other websites",
      clauses: [
        "Our website links to WhatsApp, Instagram and Facebook. Once you open one of them, its own privacy policy applies.",
      ],
    },
    {
      id: "complaints",
      title: "Complaints",
      clauses: [
        "If you are unhappy with how we have handled your details, call or email us using the business details below. We acknowledge a complaint within 48 hours and aim to resolve it within one month of receiving it.",
        "You can also complain to the Data Protection Board of India where the law gives you that right.",
      ],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      clauses: [
        "We may update this policy. The date at the top shows the latest version. If we want to use details you have already given us for a new purpose, we will ask you first where the law requires it.",
      ],
    },
  ],
};
