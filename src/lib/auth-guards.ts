import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { auth } from "@/auth";

type AuthenticatedUser = Session["user"];

type GuardResult =
  | { error: null; user: AuthenticatedUser }
  | { error: NextResponse; user: null };

/**
 * Ensures the request has an authenticated session; otherwise returns 401.
 */
export async function requireUser(): Promise<GuardResult> {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      error: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
      user: null,
    };
  }

  return {
    error: null,
    user: session.user,
  };
}

/**
 * Ensures the request has an authenticated admin session; otherwise returns 401/403.
 */
export async function requireAdmin(): Promise<GuardResult> {
  const result = await requireUser();
  if (result.error) {
    return result;
  }

  if (result.user.role !== "admin") {
    return {
      error: NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      ),
      user: null,
    };
  }

  return result;
}
