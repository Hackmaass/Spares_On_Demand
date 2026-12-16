import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { isAdmin } from "@/server/auth";

export type User = { email: string; name: string };

export async function currentUser(): Promise<User | null> {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  return email ? { email, name: session?.user?.name || email } : null;
}

/** Everyone who is not on ADMIN_EMAILS gets the ordinary 404 page, so /admin does not advertise itself. */
export async function requireAdmin(): Promise<{ email: string }> {
  const user = await currentUser();
  if (!user || !isAdmin(user.email, process.env.ADMIN_EMAILS)) notFound();
  return { email: user.email };
}
