import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { rewards, wallets } from "@/db/schema";

export async function GET() {
  const [session, activeRewards] = await Promise.all([
    auth(),
    db
      .select({
        id: rewards.id,
        titleEn: rewards.titleEn,
        titleSi: rewards.titleSi,
        category: rewards.category,
        coinCost: rewards.coinCost,
        stock: rewards.stock,
      })
      .from(rewards)
      .where(eq(rewards.isActive, true))
      .orderBy(asc(rewards.coinCost)),
  ]);

  let balance: number | null = null;
  if (session?.user?.id) {
    const [wallet] = await db
      .select({ balance: wallets.balance })
      .from(wallets)
      .where(eq(wallets.userId, session.user.id))
      .limit(1);
    balance = wallet?.balance ?? 0;
  }

  return NextResponse.json({
    balance,
    rewards: activeRewards,
  });
}
