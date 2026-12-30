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
    url: "https://www.facebook.com/profile.php?id=61596869137175",
    coinValue: 50,
    secretCode: "SKFB50",
    isActive: true,
    sortOrder: 1,
  },
  {
    platform: "youtube",
    titleEn: "Subscribe to S.K.Tech YouTube",
    titleSi: "S.K.Tech YouTube නාලිකාව Subscribe කරන්න",
    url: "https://www.youtube.com/@sktechlk-dev",
    coinValue: 80,
    secretCode: "SKYT80",
    isActive: true,
    sortOrder: 2,
  },
  {
    platform: "tiktok",
    titleEn: "Follow S.K.Tech on TikTok",
    titleSi: "S.K.Tech TikTok ගිණුම Follow කරන්න",
    url: "https://www.tiktok.com/@sktech.dev?lang=en",
    coinValue: 100,
    secretCode: "SKTT100",
    isActive: true,
    sortOrder: 3,
  },
  {
    platform: "whatsapp",
    titleEn: "Join S.K.Tech WhatsApp Channel",
    titleSi: "S.K.Tech WhatsApp නාලිකාවට එක්වන්න",
    url: "https://whatsapp.com/channel/0029VbEUJfkH5JLqeKpB6u1X",
    coinValue: 40,
    secretCode: "SKWA40",
    isActive: true,
    sortOrder: 4,
  },
  {
    platform: "instagram",
    titleEn: "Follow S.K.Tech on Instagram",
    titleSi: "S.K.Tech Instagram ගිණුම Follow කරන්න",
    url: "https://www.instagram.com/accounts/edit/",
    coinValue: 60,
    secretCode: "SKIG60",
    isActive: true,
    sortOrder: 5,
  },
  {
    platform: "telegram",
    titleEn: "Join S.K.Tech Telegram",
    titleSi: "S.K.Tech Telegram සමූහයට එක්වන්න",
    url: "https://t.me/sktechlk",
    coinValue: 40,
    secretCode: "SKTG40",
    isActive: true,
    sortOrder: 6,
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
    let updatedTaskUrls = 0;
    for (const task of SAMPLE_TASKS) {
      const existing = await db
        .select({ id: tasks.id, url: tasks.url })
        .from(tasks)
        .where(eq(tasks.titleEn, task.titleEn))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(tasks).values(task);
        insertedTasks += 1;
      } else if (existing[0].url !== task.url) {
        await db
          .update(tasks)
          .set({ url: task.url })
          .where(eq(tasks.id, existing[0].id));
        updatedTaskUrls += 1;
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
      `Seed complete: inserted ${insertedTasks} tasks, updated ${updatedTaskUrls} task URLs, inserted ${insertedRewards} rewards (existing values preserved).`
    );
  } finally {
    await pool.end();
  }
}

seed().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});
