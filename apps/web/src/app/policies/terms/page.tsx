import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { terms } from "@/lib/terms";
import { s } from "@/lib/strings";

const title = s.policies.pages.terms;

// no robots rule of its own: it is indexed like the rest of the site (layout.tsx), only in production
export const metadata: Metadata = { title, description: terms.description };

export default function Terms() {
  return <LegalPage title={title} doc={terms} />;
}
