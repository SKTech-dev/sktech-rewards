export const REFERRAL_COOKIE_NAME = "sktech_ref";
export const REFERRAL_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

/**
 * Sanitizes an incoming referral code to uppercase alphanumeric, max 12 chars.
 */
export function sanitizeReferralCode(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  return cleaned.length >= 4 ? cleaned : null;
}

/**
 * Masks a referral code for compact UI display (e.g. "SK••••9P").
 */
export function maskReferralCode(code: string | null | undefined): string {
  if (!code) return "SK••••••";
  if (code.length <= 4) return `${code.slice(0, 2)}••••`;
  return `${code.slice(0, 2)}••••${code.slice(-2)}`;
}

/**
 * Masks a user's display name for privacy (no emails leaked).
 */
export function maskDisplayName(name: string | null | undefined): string {
  if (!name || !name.trim()) return "SKTech Member";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
  }
  const single = parts[0];
  if (single.length <= 3) return `${single[0]}••`;
  return `${single.slice(0, 3)}•••`;
}
