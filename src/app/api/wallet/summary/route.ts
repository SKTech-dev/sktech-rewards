import { and, asc, eq, gt, gte, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { coinTransactions, rewards, wallets } from "@/db/schema";
import { requireUser } from "@/lib/auth-guards";

function getLast7UtcDates(): string[] {
  const dates: string[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i)
    );
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

export async function GET() {
  const { error, user } = await requireUser();
  if (error) {
    return error;
  }

  const dates = getLast7UtcDates();
  const sevenDaysAgo = new Date(`${dates[0]}T00:00:00.000Z`);

  const [walletRows, totalsRows, dailyRows] = await Promise.all([
    db
      .select({ balance: wallets.balance })
      .from(wallets)
      .where(eq(wallets.userId, user.id))
      .limit(1),
    db
      .select({
        socialCoins: sql<number>`COALESCE(SUM(${coinTransactions.amount}) FILTER (WHERE ${coinTransactions.source} IN ('task', 'referral')), 0)::int`,
        gameCoins: sql<number>`COALESCE(SUM(${coinTransactions.amount}) FILTER (WHERE ${coinTransactions.source} = 'game'), 0)::int`,
        totalEarned: sql<number>`COALESCE(SUM(${coinTransactions.amount}) FILTER (WHERE ${coinTransactions.amount} > 0), 0)::int`,
      })
      .from(coinTransactions)
      .where(eq(coinTransactions.userId, user.id)),
    db
      .select({
        day: sql<string>`to_char(${coinTransactions.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`,
        coins: sql<number>`COALESCE(SUM(${coinTransactions.amount}), 0)::int`,
      })
      .from(coinTransactions)
      .where(
        and(
          eq(coinTransactions.userId, user.id),
          gt(coinTransactions.amount, 0),
          gte(coinTransactions.createdAt, sevenDaysAgo)
        )
      )
      .groupBy(
        sql`to_char(${coinTransactions.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`
      ),
  ]);

  const balance = walletRows[0]?.balance ?? 0;
  const totals = totalsRows[0] ?? {
    socialCoins: 0,
    gameCoins: 0,
    totalEarned: 0,
  };

  // Next active reward strictly above current balance, fallback to highest active or 500
  const [nextAbove] = await db
    .select({ coinCost: rewards.coinCost })
    .from(rewards)
    .where(and(eq(rewards.isActive, true), gt(rewards.coinCost, balance)))
    .orderBy(asc(rewards.coinCost))
    .limit(1);

  let nextRewardCost = nextAbove?.coinCost ?? 500;
  if (!nextAbove) {
    const [lowestActive] = await db
      .select({ coinCost: rewards.coinCost })
      .from(rewards)
      .where(eq(rewards.isActive, true))
      .orderBy(asc(rewards.coinCost))
      .limit(1);
    if (lowestActive) {
      nextRewardCost = Math.max(lowestActive.coinCost, balance || 500);
    }
  }

  const dailyMap = new Map(dailyRows.map((r) => [r.day, r.coins]));
  const dailyActivity = dates.map((date) => ({
    date,
    coins: dailyMap.get(date) ?? 0,
  }));

  return NextResponse.json({
    balance,
    socialCoins: totals.socialCoins,
    gameCoins: totals.gameCoins,
    totalEarned: totals.totalEarned,
    nextRewardCost,
    dailyActivity,
  });
}
