import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { referrals, users, wallets } from "@/db/schema";
import { sanitizeReferralCode } from "@/lib/referral";

const REFERRAL_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateReferralCode(): string {
  const bytes = randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += REFERRAL_ALPHABET[bytes[i] % REFERRAL_ALPHABET.length];
  }
  return `SK${suffix}`;
}

interface ProvisionUserInput {
  email: string;
  name?: string | null;
  avatarUrl?: string | null;
  refCode?: string | null;
}

export interface ProvisionedUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: "user" | "admin";
  referralCode: string;
}

function isUniqueConstraintError(error: unknown, constraintName?: string): boolean {
  if (!error || typeof error !== "object") return false;
  const pgError = error as { code?: string; constraint?: string; cause?: { code?: string; constraint?: string } };
  const code = pgError.code ?? pgError.cause?.code;
  const constraint = pgError.constraint ?? pgError.cause?.constraint;
  if (code !== "23505") return false;
  if (constraintName && constraint && constraint !== constraintName) return false;
  return true;
}

/**
 * Atomically provisions a Google-authenticated user, their zero-balance wallet,
 * and optional first-touch pending referral (never overwriting existing users).
 */
export async function provisionGoogleUser(
  input: ProvisionUserInput
): Promise<ProvisionedUser> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const sanitizedRef = sanitizeReferralCode(input.refCode);
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  return db.transaction(async (tx) => {
    const existingRows = await tx
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        avatarUrl: users.avatarUrl,
        role: users.role,
        referralCode: users.referralCode,
      })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existingRows.length > 0) {
      const existing = existingRows[0];

      // Refresh profile fields if updated on Google, never touch referredBy/referralCode
      if (
        (input.name && input.name !== existing.name) ||
        (input.avatarUrl && input.avatarUrl !== existing.avatarUrl)
      ) {
        await tx
          .update(users)
          .set({
            name: input.name ?? existing.name,
            avatarUrl: input.avatarUrl ?? existing.avatarUrl,
          })
          .where(eq(users.id, existing.id));
      }

      // Defensive guarantee that wallet exists
      await tx
        .insert(wallets)
        .values({ userId: existing.id, balance: 0 })
        .onConflictDoNothing();

      return {
        ...existing,
        name: input.name ?? existing.name,
        avatarUrl: input.avatarUrl ?? existing.avatarUrl,
      };
    }

    // Look up inviter before inserting if a valid first-touch referral cookie exists
    let inviterId: string | null = null;
    if (sanitizedRef) {
      const inviterRows = await tx
        .select({ id: users.id, email: users.email })
        .from(users)
        .where(eq(users.referralCode, sanitizedRef))
        .limit(1);

      if (
        inviterRows.length > 0 &&
        inviterRows[0].email.toLowerCase() !== normalizedEmail
      ) {
        inviterId = inviterRows[0].id;
      }
    }

    const assignedRole: "user" | "admin" =
      adminEmail && normalizedEmail === adminEmail ? "admin" : "user";

    // Generate a unique 8-character referral code with collision retry
    let createdUser: ProvisionedUser | null = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const candidateCode = generateReferralCode();
      try {
        const [inserted] = await tx
          .insert(users)
          .values({
            email: normalizedEmail,
            name: input.name ?? null,
            avatarUrl: input.avatarUrl ?? null,
            role: assignedRole,
            referralCode: candidateCode,
            referredBy: null,
          })
          .returning({
            id: users.id,
            email: users.email,
            name: users.name,
            avatarUrl: users.avatarUrl,
            role: users.role,
            referralCode: users.referralCode,
          });
        createdUser = inserted;
        break;
      } catch (error) {
        if (isUniqueConstraintError(error, "users_referral_code_unique")) {
          continue;
        }
        throw error;
      }
    }

    if (!createdUser) {
      throw new Error("Failed to generate a unique referral code after retries.");
    }

    // Create matching wallet with balance = 0
    await tx.insert(wallets).values({
      userId: createdUser.id,
      balance: 0,
    });

    // Attach referral only if inviter exists and is strictly not the new user
    if (inviterId && inviterId !== createdUser.id) {
      await tx
        .update(users)
        .set({ referredBy: inviterId })
        .where(eq(users.id, createdUser.id));

      await tx.insert(referrals).values({
        inviterId,
        inviteeId: createdUser.id,
        status: "pending",
      });
    }

    return createdUser;
  });
}
