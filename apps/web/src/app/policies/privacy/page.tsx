import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { privacy } from "@/lib/privacy";
import { s } from "@/lib/strings";

const title = s.policies.pages.privacy;

// no robots rule of its own: it is indexed like the rest of the site (layout.tsx), only in production
export const metadata: Metadata = { title, description: privacy.description };

export default function Privacy() {
  return <LegalPage title={title} doc={privacy} />;
}
