import { execSync } from "node:child_process";

const branch =
  process.env.VERCEL_GIT_COMMIT_REF ||
  process.env.BRANCH ||
  process.env.GITHUB_REF_NAME ||
  "";

const allowedBranches = new Set(["main", "development"]);
const forceMigrate = process.env.RUN_DB_MIGRATE === "true";
const hasDbUrl = Boolean(process.env.DATABASE_URL);

if (!hasDbUrl) {
  console.log("[migrate-on-deploy] DATABASE_URL not set — skipping migrations.");
  process.exit(0);
}

if (!forceMigrate && branch && !allowedBranches.has(branch)) {
  console.log(
    `[migrate-on-deploy] Branch "${branch}" is a preview/feature branch — skipping auto-migration to protect shared DBs. Set RUN_DB_MIGRATE=true to override.`
  );
  process.exit(0);
}

console.log(
  `[migrate-on-deploy] Running Drizzle migrations for branch "${branch || "local"}"...`
);
execSync("npx drizzle-kit migrate", { stdio: "inherit" });
console.log("[migrate-on-deploy] Migrations complete.");
