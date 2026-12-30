import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const taskPlatformEnum = pgEnum("task_platform", [
  "facebook",
  "youtube",
  "tiktok",
  "whatsapp",
  "instagram",
  "telegram",
]);

export const transactionSourceEnum = pgEnum("transaction_source", [
  "task",
  "referral",
  "game",
  "redeem",
  "admin",
]);

export const rewardCategoryEnum = pgEnum("reward_category", [
  "vouchers",
  "digital",
  "passes",
]);

export const redemptionStatusEnum = pgEnum("redemption_status", [
  "pending",
  "approved",
  "rejected",
]);

export const referralStatusEnum = pgEnum("referral_status", [
  "pending",
  "rewarded",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  role: userRoleEnum("role").notNull().default("user"),
  referralCode: text("referral_code").notNull().unique(),
  referredBy: uuid("referred_by").references((): AnyPgColumn => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const wallets = pgTable(
  "wallets",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    balance: integer("balance").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [check("wallets_balance_non_negative", sql`${table.balance} >= 0`)]
);

export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  platform: taskPlatformEnum("platform").notNull(),
  titleEn: text("title_en").notNull(),
  titleSi: text("title_si").notNull(),
  url: text("url").notNull(),
  coinValue: integer("coin_value").notNull(),
  secretCode: text("secret_code").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const coinTransactions = pgTable(
  "coin_transactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    source: transactionSourceEnum("source").notNull(),
    amount: integer("amount").notNull(),
    externalRefId: text("external_ref_id").unique(),
    taskId: uuid("task_id").references(() => tasks.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("coin_transactions_user_task_unique")
      .on(table.userId, table.taskId)
      .where(sql`${table.source} = 'task' AND ${table.taskId} IS NOT NULL`),
  ]
);

export const rewards = pgTable("rewards", {
  id: uuid("id").defaultRandom().primaryKey(),
  titleEn: text("title_en").notNull(),
  titleSi: text("title_si").notNull(),
  category: rewardCategoryEnum("category").notNull(),
  coinCost: integer("coin_cost").notNull(),
  stock: integer("stock"),
  isActive: boolean("is_active").notNull().default(true),
});

export const redemptions = pgTable("redemptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  rewardId: uuid("reward_id")
    .notNull()
    .references(() => rewards.id, { onDelete: "restrict" }),
  coinCost: integer("coin_cost").notNull(),
  status: redemptionStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const referrals = pgTable("referrals", {
  id: uuid("id").defaultRandom().primaryKey(),
  inviterId: uuid("inviter_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  inviteeId: uuid("invitee_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  status: referralStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Wallet = typeof wallets.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type CoinTransaction = typeof coinTransactions.$inferSelect;
export type Reward = typeof rewards.$inferSelect;
export type Redemption = typeof redemptions.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
