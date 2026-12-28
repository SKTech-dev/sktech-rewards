import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { referrals, users } from "@/db/schema";
import { requireUser } from "@/lib/auth-guards";
import { maskDisplayName } from "@/lib/referral";

export async function GET() {
  const { error, user } = await requireUser();
  if (error) {
    return error;
  }

  const rows = await db
    .select({
      id: referrals.id,
      status: referrals.status,
      createdAt: referrals.createdAt,
      inviteeName: users.name,
    })
    .from(referrals)
    .innerJoin(users, eq(referrals.inviteeId, users.id))
    .where(eq(referrals.inviterId, user.id))
    .orderBy(desc(referrals.createdAt))
    .limit(50);

  return NextResponse.json({
    referralCode: user.referralCode,
    referrals: rows.map((row) => ({
      id: row.id,
      maskedName: maskDisplayName(row.inviteeName),
      status: row.status,
      createdAt: row.createdAt,
    })),
  });
}
