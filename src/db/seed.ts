import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { rewards, tasks } from "./schema";

config({ path: ".env.local" });
config();

const SAMPLE_TASKS: (typeof tasks.$inferInsert)[] = [
  {
    platform: "facebook",
    titleEn: "Follow S.K.Tech on Facebook",
    titleSi: "S.K.Tech Facebook පිටුව Follow කරන්න",
    url: "https://facebook.com/sktechlk",
    coinValue: 50,
    secretCode: "SKFB50",
    isActive: true,
    sortOrder: 1,
  },
  {
    platform: "youtube",
    titleEn: "Subscribe to S.K.Tech YouTube",
    titleSi: "S.K.Tech YouTube නාලිකාව Subscribe කරන්න",
    url: "https://youtube.com/@sktechlk",
    coinValue: 80,
    secretCode: "SKYT80",
    isActive: true,
    sortOrder: 2,
  },
  {
    platform: "tiktok",
    titleEn: "Follow S.K.Tech on TikTok",
    titleSi: "S.K.Tech TikTok ගිණුම Follow කරන්න",
    url: "https://tiktok.com/@sktechlk",
    coinValue: 100,
    secretCode: "SKTT100",
    isActive: true,
    sortOrder: 3,
  },
  {
    platform: "whatsapp",
    titleEn: "Join S.K.Tech WhatsApp Channel",
    titleSi: "S.K.Tech WhatsApp නාලිකාවට එක්වන්න",
    url: "https://whatsapp.com/channel/sktechlk",
    coinValue: 40,
    secretCode: "SKWA40",
    isActive: true,
    sortOrder: 4,
  },
];

const SAMPLE_REWARDS: (typeof rewards.$inferInsert)[] = [
  {
    titleEn: "Monthly Reload Draw Ticket",
    titleSi: "මාසික රීලෝඩ් දිනුම් ඇදීමේ ටිකට්පත",
    category: "passes",
    coinCost: 100,
    stock: null,
    isActive: true,
  },
  {
    titleEn: "Rs. 500 Voucher",
    titleSi: "රු. 500 වවුචරය",
    category: "vouchers",
    coinCost: 500,
    stock: 25,
    isActive: true,
  },
  {
    titleEn: "Pro Template Pack",
    titleSi: "Pro ටෙම්ප්ලේට් පැකේජය",
    category: "digital",
    coinCost: 300,
    stock: null,
    isActive: true,
  },
  {
    titleEn: "Early Access Pass",
    titleSi: "පූර්ව ප්‍රවේශ අවසරපත",
    category: "passes",
    coinCost: 250,
    stock: 50,
    isActive: true,
  },
];

async function seed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is missing. Set it in .env.local before running the seed script."
    );
  }

  const pool = new Pool({ connectionString });
  const db = drizzle(pool, { schema });

  try {
    let insertedTasks = 0;
    for (const task of SAMPLE_TASKS) {
      const existing = await db
        .select({ id: tasks.id })
        .from(tasks)
        .where(eq(tasks.titleEn, task.titleEn))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(tasks).values(task);
        insertedTasks += 1;
      }
    }

    let insertedRewards = 0;
    for (const reward of SAMPLE_REWARDS) {
      const existing = await db
        .select({ id: rewards.id })
        .from(rewards)
        .where(eq(rewards.titleEn, reward.titleEn))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(rewards).values(reward);
        insertedRewards += 1;
      }
    }

    console.log(
      `Seed complete: inserted ${insertedTasks} tasks and ${insertedRewards} rewards (existing rows preserved).`
    );
  } finally {
    await pool.end();
  }
}

seed().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});
