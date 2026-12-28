import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { coinTransactions, redemptions, rewards, wallets } from "@/db/schema";
import { requireAdmin } from "@/lib/auth-guards";

const uuidSchema = z.string().uuid();

const updateRedemptionSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

class AdminRedemptionError extends Error {
  constructor(public readonly kind: "NOT_FOUND" | "ALREADY_PROCESSED") {
    super(kind);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) {
    return error;
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid redemption ID" },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateRedemptionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Status must be 'approved' or 'rejected'" },
      { status: 400 }
    );
  }

  const nextStatus = parsed.data.status;

  try {
    const updated = await db.transaction(async (tx) => {
      const [row] = await tx
        .select({
          id: redemptions.id,
          userId: redemptions.userId,
          rewardId: redemptions.rewardId,
          coinCost: redemptions.coinCost,
          status: redemptions.status,
        })
        .from(redemptions)
        .where(eq(redemptions.id, id))
        .for("update");

      if (!row) {
        throw new AdminRedemptionError("NOT_FOUND");
      }

      if (row.status !== "pending") {
        throw new AdminRedemptionError("ALREADY_PROCESSED");
      }

      const [saved] = await tx
        .update(redemptions)
        .set({ status: nextStatus })
        .where(eq(redemptions.id, row.id))
        .returning({
          id: redemptions.id,
          status: redemptions.status,
          coinCost: redemptions.coinCost,
        });

      // On reject: atomically refund coins + compensating ledger entry + restore stock if tracked
      if (nextStatus === "rejected") {
        await tx
          .insert(wallets)
          .values({ userId: row.userId, balance: 0 })
          .onConflictDoNothing();

        await tx
          .update(wallets)
          .set({
            balance: sql`${wallets.balance} + ${row.coinCost}`,
            updatedAt: new Date(),
          })
          .where(eq(wallets.userId, row.userId));

        await tx.insert(coinTransactions).values({
          userId: row.userId,
          source: "admin",
          amount: row.coinCost,
        });

        await tx
          .update(rewards)
          .set({
            stock: sql`CASE WHEN ${rewards.stock} IS NOT NULL THEN ${rewards.stock} + 1 ELSE NULL END`,
          })
          .where(eq(rewards.id, row.rewardId));
      }

      return saved;
    });

    return NextResponse.json({ ok: true, redemption: updated });
  } catch (err) {
    if (err instanceof AdminRedemptionError) {
      if (err.kind === "NOT_FOUND") {
        return NextResponse.json(
          { error: "Redemption not found" },
          { status: 404 }
        );
      }
      if (err.kind === "ALREADY_PROCESSED") {
        return NextResponse.json(
          { error: "Redemption already processed" },
          { status: 409 }
        );
      }
    }

    console.error("Failed to process redemption:", err);
    return NextResponse.json(
      { error: "Unable to process redemption" },
      { status: 500 }
    );
  }
}
