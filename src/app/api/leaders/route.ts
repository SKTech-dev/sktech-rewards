import { and, gte, inArray, gt, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { coinTransactions, users } from "@/db/schema";
import { maskDisplayName } from "@/lib/referral";

const SRI_LANKA_OFFSET_MS = (5 * 60 + 30) * 60 * 1000; // UTC+5:30

/**
 * Returns the UTC Date representing Monday 00:00:00.000 in Asia/Colombo (UTC+5:30).
 */
function getSriLankaWeekStartUtc(now: Date = new Date()): Date {
  const slNow = new Date(now.getTime() + SRI_LANKA_OFFSET_MS);
  const dayOfWeek = slNow.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  const slMondayUtcMs = Date.UTC(
    slNow.getUTCFullYear(),
    slNow.getUTCMonth(),
    slNow.getUTCDate() - daysSinceMonday,
    0,
    0,
    0,
    0
  );

  return new Date(slMondayUtcMs - SRI_LANKA_OFFSET_MS);
}

export async function GET() {
  const session = await auth();
  const currentUserId = session?.user?.id ?? null;
  const weekStart = getSriLankaWeekStartUtc();

  const earnedSum = sql<number>`COALESCE(SUM(${coinTransactions.amount}), 0)::int`;
  const earliestEarn = sql<Date>`MIN(${coinTransactions.createdAt})`;

  const rankedRows = await db
    .select({
      userId: coinTransactions.userId,
      name: users.name,
      weeklyCoins: earnedSum,
    })
    .from(coinTransactions)
    .innerJoin(users, sql`${users.id} = ${coinTransactions.userId}`)
    .where(
      and(
        gte(coinTransactions.createdAt, weekStart),
        gt(coinTransactions.amount, 0),
        inArray(coinTransactions.source, ["task", "referral", "game"])
      )
    )
    .groupBy(coinTransactions.userId, users.name)
    .orderBy(sql`${earnedSum} DESC`, sql`${earliestEarn} ASC`);

  const topTen = rankedRows.slice(0, 10).map((row, index) => ({
    rank: index + 1,
    displayName: maskDisplayName(row.name),
    weeklyCoins: row.weeklyCoins,
    isMe: currentUserId !== null && row.userId === currentUserId,
  }));

  let myRank: number | null = null;
  let myWeeklyCoins = 0;

  if (currentUserId) {
    const myIndex = rankedRows.findIndex((r) => r.userId === currentUserId);
    if (myIndex !== -1) {
      myRank = myIndex + 1;
      myWeeklyCoins = rankedRows[myIndex].weeklyCoins;
    }
  }

  return NextResponse.json({
    weekStart: weekStart.toISOString(),
    leaders: topTen,
    ...(currentUserId ? { myRank, myWeeklyCoins } : {}),
  });
}
