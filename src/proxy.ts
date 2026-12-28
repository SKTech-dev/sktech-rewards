import { NextResponse, type NextRequest } from "next/server";
import {
  REFERRAL_COOKIE_MAX_AGE_SECONDS,
  REFERRAL_COOKIE_NAME,
  sanitizeReferralCode,
} from "@/lib/referral";

export function proxy(request: NextRequest) {
  const response = NextResponse.next();

  const incomingRef = request.nextUrl.searchParams.get("ref");
  if (!incomingRef) {
    return response;
  }

  // First-touch attribution: only set cookie if not already present
  const existingCookie = request.cookies.get(REFERRAL_COOKIE_NAME)?.value;
  if (existingCookie) {
    return response;
  }

  const sanitized = sanitizeReferralCode(incomingRef);
  if (!sanitized) {
    return response;
  }

  response.cookies.set(REFERRAL_COOKIE_NAME, sanitized, {
    httpOnly: true,
    maxAge: REFERRAL_COOKIE_MAX_AGE_SECONDS,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.ico|manifest\\.json|icon\\.svg).*)",
  ],
};
