import type { Metadata } from "next";
import { requireAdmin } from "@/lib/user";
import { s } from "@/lib/strings";

export const metadata: Metadata = {
  title: s.admin.title,
  robots: { index: false, follow: false },
  manifest: "/admin/manifest.webmanifest",
  appleWebApp: { capable: true, title: s.admin.app },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // second line of defence: every admin page and action checks for itself too
  await requireAdmin();
  return children;
}
