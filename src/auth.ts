import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { cookies } from "next/headers";
import { provisionGoogleUser } from "@/lib/auth-user";
import { REFERRAL_COOKIE_NAME } from "@/lib/referral";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [Google],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/profile",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.email) {
        return false;
      }

      const cookieStore = await cookies();
      const refCode = cookieStore.get(REFERRAL_COOKIE_NAME)?.value ?? null;

      const dbUser = await provisionGoogleUser({
        email: user.email,
        name: user.name,
        avatarUrl: user.image,
        refCode,
      });

      user.id = dbUser.id;
      user.role = dbUser.role;
      user.referralCode = dbUser.referralCode;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
        token.role = user.role ?? "user";
        token.referralCode = user.referralCode ?? "";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId ?? "";
        session.user.role = token.role ?? "user";
        session.user.referralCode = token.referralCode ?? "";
      }
      return session;
    },
  },
});
