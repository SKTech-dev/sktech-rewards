import { and, asc, eq, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { coinTransactions, tasks } from "@/db/schema";

export async function GET() {
  const [session, activeTasks] = await Promise.all([
    auth(),
    db
      .select({
        id: tasks.id,
        platform: tasks.platform,
        titleEn: tasks.titleEn,
        titleSi: tasks.titleSi,
        url: tasks.url,
        coinValue: tasks.coinValue,
        sortOrder: tasks.sortOrder,
      })
      .from(tasks)
      .where(eq(tasks.isActive, true))
      .orderBy(asc(tasks.sortOrder)),
  ]);

  let completedTaskIds = new Set<string>();

  if (session?.user?.id) {
    const claimed = await db
      .select({ taskId: coinTransactions.taskId })
      .from(coinTransactions)
      .where(
        and(
          eq(coinTransactions.userId, session.user.id),
          eq(coinTransactions.source, "task"),
          isNotNull(coinTransactions.taskId)
        )
      );

    completedTaskIds = new Set(
      claimed.map((row) => row.taskId).filter((id): id is string => Boolean(id))
    );
  }

  return NextResponse.json({
    tasks: activeTasks.map((task) => ({
      ...task,
      completed: completedTaskIds.has(task.id),
    })),
  });
}
