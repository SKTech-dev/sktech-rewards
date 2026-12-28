import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { requireAdmin } from "@/lib/auth-guards";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) {
    return error;
  }

  const allTasks = await db
    .select({
      id: tasks.id,
      platform: tasks.platform,
      titleEn: tasks.titleEn,
      titleSi: tasks.titleSi,
      url: tasks.url,
      coinValue: tasks.coinValue,
      secretCode: tasks.secretCode,
      isActive: tasks.isActive,
      sortOrder: tasks.sortOrder,
    })
    .from(tasks)
    .orderBy(asc(tasks.sortOrder));

  return NextResponse.json({ tasks: allTasks });
}
