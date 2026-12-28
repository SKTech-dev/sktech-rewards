import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { coinTransactions, tasks } from "@/db/schema";
import { requireUser } from "@/lib/auth-guards";

function buildLabels(row: {
  source: "task" | "referral" | "game" | "redeem" | "admin";
  amount: number;
  taskTitleEn: string | null;
  taskTitleSi: string | null;
}) {
  switch (row.source) {
    case "task":
      return {
        labelEn: row.taskTitleEn ?? "Social Task Completed",
        labelSi: row.taskTitleSi ?? "සමාජ මාධ්‍ය කාර්යය සම්පූර්ණයි",
      };
    case "referral":
      return {
        labelEn: "Verified Referral Bonus",
        labelSi: "තහවුරු කළ ආරාධනා ප්‍රසාදය",
      };
    case "game":
      return {
        labelEn: "Mini-Game Reward",
        labelSi: "ක්‍රීඩා ත්‍යාගය",
      };
    case "redeem":
      return {
        labelEn: "Reward Redemption",
        labelSi: "ත්‍යාග හුවමාරුව",
      };
    case "admin":
      return row.amount >= 0
        ? {
            labelEn: "Admin Credit / Refund",
            labelSi: "පරිපාලක බැර කිරීම / ආපසු ගෙවීම",
          }
        : {
            labelEn: "Admin Adjustment",
            labelSi: "පරිපාලක සැකසුම",
          };
  }
}

export async function GET() {
  const { error, user } = await requireUser();
  if (error) {
    return error;
  }

  const rows = await db
    .select({
      id: coinTransactions.id,
      source: coinTransactions.source,
      amount: coinTransactions.amount,
      createdAt: coinTransactions.createdAt,
      taskTitleEn: tasks.titleEn,
      taskTitleSi: tasks.titleSi,
    })
    .from(coinTransactions)
    .leftJoin(tasks, eq(coinTransactions.taskId, tasks.id))
    .where(eq(coinTransactions.userId, user.id))
    .orderBy(desc(coinTransactions.createdAt))
    .limit(30);

  return NextResponse.json({
    transactions: rows.map((row) => {
      const labels = buildLabels(row);
      return {
        id: row.id,
        source: row.source,
        amount: row.amount,
        labelEn: labels.labelEn,
        labelSi: labels.labelSi,
        createdAt: row.createdAt,
      };
    }),
  });
}
