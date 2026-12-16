import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signInWithGoogle } from "@/app/actions";
import { isAdmin } from "@/server/auth";
import { currentUser } from "@/lib/user";
import { s } from "@/lib/strings";

// Not linked anywhere: the owner's way in. Customers never sign in.
export const metadata: Metadata = { title: s.staff.title, robots: { index: false, follow: false } };

export default async function Staff() {
  const user = await currentUser();
  if (user && isAdmin(user.email, process.env.ADMIN_EMAILS)) redirect("/admin/orders");
  return (
    <div className="shell max-w-md">
      <section className="card p-4">
        <h1 className="h2">{s.staff.title}</h1>
        <p className="mt-1 mb-3 text-dim">{s.staff.body}</p>
        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value="/admin/orders" />
          <button className="btn btn-primary w-full">{s.staff.google}</button>
        </form>
      </section>
    </div>
  );
}
