// Who may see /admin, and when the test-only login may exist. Pure so it can be tested; the Auth.js wiring is in src/auth.ts.

/** ADMIN_EMAILS is a comma separated list of Google accounts. Empty or missing means nobody. */
export function isAdmin(email: string | null | undefined, list: string | undefined): boolean {
  const wanted = email?.trim().toLowerCase();
  if (!wanted) return false;
  return (list ?? "").split(",").some((e) => e.trim().toLowerCase() === wanted);
}

/** The email-only login used by E2E tests. It must never exist on the live site. */
export const testLoginAllowed = (env: Record<string, string | undefined>) =>
  env.E2E_LOGIN === "1" && env.VERCEL_ENV !== "production";
