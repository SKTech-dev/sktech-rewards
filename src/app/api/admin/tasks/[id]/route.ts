import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { requireAdmin } from "@/lib/auth-guards";

const uuidSchema = z.string().uuid();

const updateTaskSchema = z
  .object({
    coinValue: z.number().int().positive().max(100000).optional(),
    isActive: z.boolean().optional(),
    secretCode: z
      .string()
      .trim()
      .min(2, "Secret code must be at least 2 characters")
      .max(64, "Secret code is too long")
      .transform((v) => v.toUpperCase())
      .optional(),
  })
  .refine(
    (data) =>
      data.coinValue !== undefined ||
      data.isActive !== undefined ||
      data.secretCode !== undefined,
    { message: "At least one field must be provided." }
  );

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
    return NextResponse.json({ error: "Invalid task ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const updates: Partial<typeof tasks.$inferInsert> = {};
  if (parsed.data.coinValue !== undefined) {
    updates.coinValue = parsed.data.coinValue;
  }
  if (parsed.data.isActive !== undefined) {
    updates.isActive = parsed.data.isActive;
  }
  if (parsed.data.secretCode !== undefined) {
    updates.secretCode = parsed.data.secretCode;
  }

  const [updated] = await db
    .update(tasks)
    .set(updates)
    .where(eq(tasks.id, id))
    .returning({
      id: tasks.id,
      platform: tasks.platform,
      titleEn: tasks.titleEn,
      titleSi: tasks.titleSi,
      url: tasks.url,
      coinValue: tasks.coinValue,
      secretCode: tasks.secretCode,
      isActive: tasks.isActive,
      sortOrder: tasks.sortOrder,
    });

  if (!updated) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, task: updated });
}
