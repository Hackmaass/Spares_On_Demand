// Google sign-in for customers and for the client (who is told apart by ADMIN_EMAILS, see lib/user.ts).
// Sessions are signed cookies; there is no users table, a customer is their Google email.
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { testLoginAllowed } from "@/server/auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google,
    // E2E tests cannot use Google. testLoginAllowed is false in production, so the provider is not even registered there.
    ...(testLoginAllowed(process.env)
      ? [Credentials({
          credentials: { email: {} },
          authorize: (c) => (typeof c.email === "string" && c.email.includes("@") ? { id: c.email, email: c.email, name: c.email.split("@")[0] } : null),
        })]
      : []),
  ],
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  callbacks: {
    // the admin check is by email, so only accept an email Google says it has verified
    signIn: ({ account, profile }) => account?.provider !== "google" || profile?.email_verified === true,
  },
});
