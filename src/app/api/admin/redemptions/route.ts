import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { redemptions, rewards, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth-guards";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) {
    return error;
  }

  const pending = await db
    .select({
      id: redemptions.id,
      coinCost: redemptions.coinCost,
      status: redemptions.status,
      createdAt: redemptions.createdAt,
      userName: users.name,
      userEmail: users.email,
      rewardTitleEn: rewards.titleEn,
      rewardTitleSi: rewards.titleSi,
      rewardCategory: rewards.category,
    })
    .from(redemptions)
    .innerJoin(users, eq(redemptions.userId, users.id))
    .innerJoin(rewards, eq(redemptions.rewardId, rewards.id))
    .where(eq(redemptions.status, "pending"))
    .orderBy(asc(redemptions.createdAt))
    .limit(50);

  return NextResponse.json({ redemptions: pending });
}
