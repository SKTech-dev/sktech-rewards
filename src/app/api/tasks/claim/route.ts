import { timingSafeEqual } from "node:crypto";
import { and, eq, ne, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { coinTransactions, referrals, tasks, wallets } from "@/db/schema";
import { requireUser } from "@/lib/auth-guards";
import {
  checkTaskClaimRateLimit,
  clearTaskClaimRateLimit,
  recordFailedTaskClaim,
} from "@/lib/rate-limit";

const REFERRAL_BONUS_COINS =
  Number.parseInt(process.env.REFERRAL_BONUS_COINS ?? "100", 10) || 100;

const claimSchema = z.object({
  taskId: z.string().uuid("Invalid task ID"),
  code: z
    .string()
    .trim()
    .min(1, "Secret code is required")
    .max(64, "Secret code is too long")
    .transform((v) => v.toUpperCase()),
});

class ClaimFlowError extends Error {
  constructor(
    public readonly kind: "NOT_FOUND" | "INVALID_CODE" | "ALREADY_CLAIMED"
  ) {
    super(kind);
  }
}

function timingSafeEqualCode(input: string, expected: string): boolean {
  const a = Buffer.from(input.trim().toUpperCase(), "utf8");
  const b = Buffer.from(expected.trim().toUpperCase(), "utf8");
  if (a.length !== b.length) {
    timingSafeEqual(a, a);
    return false;
  }
  return timingSafeEqual(a, b);
}

function isDuplicateTaskClaimError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const pgError = error as {
    code?: string;
    constraint?: string;
    cause?: { code?: string; constraint?: string };
  };
  const code = pgError.code ?? pgError.cause?.code;
  const constraint = pgError.constraint ?? pgError.cause?.constraint;
  if (code !== "23505") return false;
  return !constraint || constraint === "coin_transactions_user_task_unique";
}

function rateLimitedResponse(retryAfterSeconds: number) {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return NextResponse.json(
    {
      ok: false,
      code: "RATE_LIMITED",
      retryAfterSeconds,
      error: `Too many incorrect attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      errorEn: `Too many incorrect attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      errorSi: `වැරදි උත්සාහයන් වැඩියි. කරුණාකර මිනිත්තු ${minutes}කින් නැවත උත්සාහ කරන්න.`,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
      },
    }
  );
}

export async function POST(request: Request) {
  const { error: authError, user } = await requireUser();
  if (authError) {
    return authError;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_BODY",
        error: "Invalid request payload.",
        errorEn: "Invalid request payload.",
        errorSi: "වලංගු නොවන ඉල්ලීමකි.",
      },
      { status: 400 }
    );
  }

  const parsed = claimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Please enter a valid secret code.",
        errorEn: "Please enter a valid secret code.",
        errorSi: "කරුණාකර වලංගු රහස් කේතයක් ඇතුළත් කරන්න.",
      },
      { status: 400 }
    );
  }

  const { taskId, code } = parsed.data;

  // Rate-limit check: max 5 wrong code attempts per (userId, taskId) per 15 minutes
  const limitStatus = checkTaskClaimRateLimit(user.id, taskId);
  if (limitStatus.limited) {
    return rateLimitedResponse(limitStatus.retryAfterSeconds);
  }

  try {
    const result = await db.transaction(async (tx) => {
      const [task] = await tx
        .select({
          id: tasks.id,
          coinValue: tasks.coinValue,
          secretCode: tasks.secretCode,
        })
        .from(tasks)
        .where(and(eq(tasks.id, taskId), eq(tasks.isActive, true)))
        .limit(1);

      if (!task) {
        throw new ClaimFlowError("NOT_FOUND");
      }

      if (!timingSafeEqualCode(code, task.secretCode)) {
        throw new ClaimFlowError("INVALID_CODE");
      }

      // Insert append-only ledger entry; unique partial index enforces 1 claim per (user, task)
      try {
        await tx.insert(coinTransactions).values({
          userId: user.id,
          source: "task",
          amount: task.coinValue,
          taskId: task.id,
        });
      } catch (insertError) {
        if (isDuplicateTaskClaimError(insertError)) {
          throw new ClaimFlowError("ALREADY_CLAIMED");
        }
        throw insertError;
      }

      // Ensure wallet exists and atomically increment balance
      await tx
        .insert(wallets)
        .values({ userId: user.id, balance: 0 })
        .onConflictDoNothing();

      const [updatedWallet] = await tx
        .update(wallets)
        .set({
          balance: sql`${wallets.balance} + ${task.coinValue}`,
          updatedAt: new Date(),
        })
        .where(eq(wallets.userId, user.id))
        .returning({ balance: wallets.balance });

      let newBalance = updatedWallet?.balance ?? task.coinValue;
      let referralBonusUnlocked = false;

      // UC-07: Trigger dual referral bonus on first verified task if pending referral exists
      const [unlockedReferral] = await tx
        .update(referrals)
        .set({ status: "rewarded" })
        .where(
          and(
            eq(referrals.inviteeId, user.id),
            eq(referrals.status, "pending"),
            ne(referrals.inviterId, user.id)
          )
        )
        .returning({
          id: referrals.id,
          inviterId: referrals.inviterId,
        });

      if (unlockedReferral) {
        referralBonusUnlocked = true;

        await tx.insert(coinTransactions).values([
          {
            userId: unlockedReferral.inviterId,
            source: "referral",
            amount: REFERRAL_BONUS_COINS,
          },
          {
            userId: user.id,
            source: "referral",
            amount: REFERRAL_BONUS_COINS,
          },
        ]);

        // Credit inviter wallet
        await tx
          .insert(wallets)
          .values({ userId: unlockedReferral.inviterId, balance: 0 })
          .onConflictDoNothing();

        await tx
          .update(wallets)
          .set({
            balance: sql`${wallets.balance} + ${REFERRAL_BONUS_COINS}`,
            updatedAt: new Date(),
          })
          .where(eq(wallets.userId, unlockedReferral.inviterId));

        // Credit invitee wallet
        const [bonusWallet] = await tx
          .update(wallets)
          .set({
            balance: sql`${wallets.balance} + ${REFERRAL_BONUS_COINS}`,
            updatedAt: new Date(),
          })
          .where(eq(wallets.userId, user.id))
          .returning({ balance: wallets.balance });

        if (bonusWallet) {
          newBalance = bonusWallet.balance;
        }
      }

      return {
        coinsAwarded: task.coinValue,
        referralBonusUnlocked,
        referralBonusCoins: referralBonusUnlocked ? REFERRAL_BONUS_COINS : 0,
        newBalance,
      };
    });

    clearTaskClaimRateLimit(user.id, taskId);

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    if (error instanceof ClaimFlowError) {
      if (error.kind === "NOT_FOUND") {
        return NextResponse.json(
          {
            ok: false,
            code: "NOT_FOUND",
            error: "Task not found or no longer active.",
            errorEn: "Task not found or no longer active.",
            errorSi: "මෙම කාර්යය හමු නොවීය හෝ අක්‍රීය කර ඇත.",
          },
          { status: 404 }
        );
      }

      if (error.kind === "ALREADY_CLAIMED") {
        return NextResponse.json(
          {
            ok: false,
            code: "ALREADY_CLAIMED",
            error: "Task already claimed.",
            errorEn: "Task already claimed.",
            errorSi: "මෙම කාර්යය දැනටමත් සම්පූර්ණ කර ඇත.",
          },
          { status: 409 }
        );
      }

      if (error.kind === "INVALID_CODE") {
        const afterFailure = recordFailedTaskClaim(user.id, taskId);
        if (afterFailure.limited) {
          return rateLimitedResponse(afterFailure.retryAfterSeconds);
        }

        return NextResponse.json(
          {
            ok: false,
            code: "INVALID_CODE",
            error: "Invalid secret code. Please check and try again.",
            errorEn: "Invalid secret code. Please check and try again.",
            errorSi: "වැරදි රහස් කේතයකි. කරුණාකර පරීක්ෂා කර නැවත උත්සාහ කරන්න.",
          },
          { status: 400 }
        );
      }
    }

    console.error("Failed to claim task:", error);
    return NextResponse.json(
      {
        ok: false,
        code: "INTERNAL_ERROR",
        error: "Unable to verify task right now.",
        errorEn: "Unable to verify task right now.",
        errorSi: "දැනට සත්‍යාපනය කළ නොහැක. පසුව උත්සාහ කරන්න.",
      },
      { status: 500 }
    );
  }
}
