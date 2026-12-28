import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { coinTransactions, redemptions, rewards, wallets } from "@/db/schema";
import { requireUser } from "@/lib/auth-guards";

const redeemSchema = z.object({
  rewardId: z.string().uuid("Invalid reward ID"),
});

class RedeemError extends Error {
  constructor(
    public readonly kind: "NOT_FOUND" | "OUT_OF_STOCK" | "INSUFFICIENT_COINS"
  ) {
    super(kind);
  }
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
        error: "Invalid request payload.",
        errorEn: "Invalid request payload.",
        errorSi: "වලංගු නොවන ඉල්ලීමකි.",
      },
      { status: 400 }
    );
  }

  const parsed = redeemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid reward selection.",
        errorEn: "Invalid reward selection.",
        errorSi: "වලංගු නොවන ත්‍යාග තේරීමකි.",
      },
      { status: 400 }
    );
  }

  const { rewardId } = parsed.data;

  try {
    const result = await db.transaction(async (tx) => {
      // Ensure wallet row exists, then lock it FOR UPDATE to prevent concurrent double-spend
      await tx
        .insert(wallets)
        .values({ userId: user.id, balance: 0 })
        .onConflictDoNothing();

      const [wallet] = await tx
        .select({ userId: wallets.userId, balance: wallets.balance })
        .from(wallets)
        .where(eq(wallets.userId, user.id))
        .for("update");

      // Lock reward row FOR UPDATE to prevent stock overselling
      const [reward] = await tx
        .select({
          id: rewards.id,
          coinCost: rewards.coinCost,
          stock: rewards.stock,
          isActive: rewards.isActive,
        })
        .from(rewards)
        .where(eq(rewards.id, rewardId))
        .for("update");

      if (!reward || !reward.isActive) {
        throw new RedeemError("NOT_FOUND");
      }

      if (reward.stock !== null && reward.stock <= 0) {
        throw new RedeemError("OUT_OF_STOCK");
      }

      if (!wallet || wallet.balance < reward.coinCost) {
        throw new RedeemError("INSUFFICIENT_COINS");
      }

      const [updatedWallet] = await tx
        .update(wallets)
        .set({
          balance: sql`${wallets.balance} - ${reward.coinCost}`,
          updatedAt: new Date(),
        })
        .where(eq(wallets.userId, user.id))
        .returning({ balance: wallets.balance });

      let remainingStock: number | null = reward.stock;
      if (reward.stock !== null) {
        const [updatedReward] = await tx
          .update(rewards)
          .set({
            stock: sql`${rewards.stock} - 1`,
          })
          .where(eq(rewards.id, reward.id))
          .returning({ stock: rewards.stock });
        remainingStock = updatedReward?.stock ?? reward.stock - 1;
      }

      await tx.insert(coinTransactions).values({
        userId: user.id,
        source: "redeem",
        amount: -reward.coinCost,
      });

      const [createdRedemption] = await tx
        .insert(redemptions)
        .values({
          userId: user.id,
          rewardId: reward.id,
          coinCost: reward.coinCost,
          status: "pending",
        })
        .returning({ id: redemptions.id });

      return {
        redemptionId: createdRedemption.id,
        newBalance: updatedWallet.balance,
        remainingStock,
      };
    });

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    if (error instanceof RedeemError) {
      if (error.kind === "NOT_FOUND") {
        return NextResponse.json(
          {
            ok: false,
            error: "Reward not found or unavailable.",
            errorEn: "Reward not found or unavailable.",
            errorSi: "මෙම ත්‍යාගය දැනට ලබා ගත නොහැක.",
          },
          { status: 404 }
        );
      }

      if (error.kind === "OUT_OF_STOCK") {
        return NextResponse.json(
          {
            ok: false,
            error: "Out of stock.",
            errorEn: "Out of stock.",
            errorSi: "තොග අවසන් වී ඇත.",
          },
          { status: 409 }
        );
      }

      if (error.kind === "INSUFFICIENT_COINS") {
        return NextResponse.json(
          {
            ok: false,
            error: "Insufficient coins.",
            errorEn: "Insufficient coins.",
            errorSi: "ඔබගේ කාසි ප්‍රමාණය ප්‍රමාණවත් නොවේ.",
          },
          { status: 400 }
        );
      }
    }

    console.error("Failed to redeem reward:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to complete redemption right now.",
        errorEn: "Unable to complete redemption right now.",
        errorSi: "දැනට ත්‍යාගය ලබා ගත නොහැක. පසුව උත්සාහ කරන්න.",
      },
      { status: 500 }
    );
  }
}
