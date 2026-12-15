import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { db } from "@/lib/db";
import { linkGuestHistory } from "@/lib/accounts";

/**
 * Auth.js setup.
 * - Google sign-in + passwordless email links sent through Resend.
 * - Database sessions: role changes and vendor suspensions take effect on the
 *   next request, and sessions can be revoked by deleting rows.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: "database", maxAge: 30 * 24 * 60 * 60 },
  providers: [
    Google({ allowDangerousEmailAccountLinking: true }),
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: process.env.EMAIL_FROM,
    }),
  ],
  pages: {
    signIn: "/sign-in",
    verifyRequest: "/sign-in/verify",
    error: "/sign-in",
  },
  events: {
    // The email is proven (Google, or the emailed link was opened), so it's
    // safe to attach guest bookings and trip requests made with that email.
    async signIn({ user }) {
      if (user.id && user.email) await linkGuestHistory(user.id, user.email);
    },
  },
  callbacks: {
    session({ session, user }) {
      session.user.id = user.id;
      session.user.role = user.role;
      return session;
    },
  },
});
