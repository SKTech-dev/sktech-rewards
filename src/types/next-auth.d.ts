import type { DefaultSession } from "next-auth";
import type { JWT as DefaultJWT } from "next-auth/jwt";

export type AppUserRole = "user" | "admin";

declare module "next-auth" {
  interface User {
    id?: string;
    role?: AppUserRole;
    referralCode?: string;
  }

  interface Session {
    user: {
      id: string;
      role: AppUserRole;
      referralCode: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    userId?: string;
    role?: AppUserRole;
    referralCode?: string;
  }
}
