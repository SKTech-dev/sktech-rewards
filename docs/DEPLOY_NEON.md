# SKTech Rewards — Production Deployment Checklist (Local pgAdmin → Neon PostgreSQL)

Because all database schema and queries use standard PostgreSQL via Drizzle ORM (`pg`), switching from your local pgAdmin database (`sktech_rewards_local`) to Neon Serverless PostgreSQL requires **zero code changes** — only a `DATABASE_URL` update.

---

## 1. Create a Neon PostgreSQL Database

1. Sign in to [Neon Console](https://console.neon.tech/) and create a new project (e.g., `sktech-rewards-prod`) in the region closest to Sri Lanka (e.g., **AWS Asia Pacific — Singapore `ap-southeast-1`**).
2. Open **Connection Details**, select **Pooled connection**, and copy the PostgreSQL connection string:
   ```text
   postgresql://<user>:<password>@<endpoint>-pooler.<region>.aws.neon.tech/neondb?sslmode=require
   ```

---

## 2. Run Drizzle Migrations & Clean Production Seed

Run migrations and seed against your **Neon** database from a clean terminal (without overwriting your local `.env.local`):

```powershell
# PowerShell — scoped to this terminal session only
$env:DATABASE_URL="postgresql://<user>:<password>@<endpoint>-pooler.<region>.aws.neon.tech/neondb?sslmode=require"

# 1. Apply all versioned SQL migrations from drizzle/
npx drizzle-kit migrate

# 2. Seed the 4 initial social tasks and 4 rewards (idempotent, NO dummy users or test rows)
npm run db:seed
```

> **Note:** Never run test scripts or insert dummy `source = 'game'` rows into your production Neon database.

---

## 3. Configure Hosting Environment Variables (Vercel / Netlify)

Add the following environment variables in your Vercel or Netlify project settings (**Production** scope):

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Pooled Neon PostgreSQL connection string (`?sslmode=require`) |
| `AUTH_SECRET` | Fresh 32-byte random secret (`npx auth secret` or `openssl rand -base64 32`) — do **not** reuse your local secret |
| `AUTH_GOOGLE_ID` | Google OAuth 2.0 Web Client ID |
| `AUTH_GOOGLE_SECRET` | Google OAuth 2.0 Web Client Secret (`GOCSPX-...`) |
| `ADMIN_EMAIL` | Your exact Google email address that should receive `role = 'admin'` on first sign-in |
| `AUTH_TRUST_HOST` | Set to `true` on Netlify (`trustHost: true` is also enabled in `src/auth.ts`) |
| `REFERRAL_BONUS_COINS` | Optional override for dual referral bonus (defaults to `100`) |

---

## 4. Update Google Cloud Console OAuth Redirect URI

1. Open **Google Cloud Console → APIs & Services → Credentials** and edit your Web OAuth Client.
2. Under **Authorized JavaScript origins**, add:
   ```text
   https://<your-production-domain>
   ```
3. Under **Authorized redirect URIs**, add:
   ```text
   https://<your-production-domain>/api/auth/callback/google
   ```
4. If your OAuth Consent Screen is still in **Testing** mode, publish it to **In production** so any Sri Lankan community member can sign in with Google.

---

## 5. Post-Deploy Security Action: Rotate Sample Secret Codes

Immediately after deploying and signing in with your `ADMIN_EMAIL` account:

1. Navigate directly to `https://<your-production-domain>/admin` (not shown in public navigation).
2. Rotate all 4 seeded sample secret codes away from their defaults (`SKFB50`, `SKYT80`, `SKTT100`, `SKWA40`) to real codes hidden inside your live S.K.Tech Facebook, YouTube, TikTok, and WhatsApp Channel posts.
3. Click **Save Changes** on each task and verify the live `/tasks` page reflects your updated tasks.

---

## 6. CI/CD & Separate Branch Hosting (`development` vs `main`)

This repository includes full CI/CD support for separate `development` and `main` deployments:

### A. Pull Request Checks (`.github/workflows/ci.yml`)
- Runs automatically on every PR and push to `development` or `main`.
- Verifies `npx tsc --noEmit`, `npm run lint`, and `npm run build` before merge.
- **Never** touches your databases on unmerged PRs.

### B. Automatic Migrations on Host Deploy (`npm run build:deploy`) — Recommended
Since your hosting platform (Vercel / Netlify) already holds separate `DATABASE_URL` values per branch:
1. Set your host's **Build Command** to:
   ```bash
   npm run build:deploy
   ```
2. Configure branch-scoped environment variables in your host dashboard:
   - **`development` branch** → Neon Development branch `DATABASE_URL`
   - **`main` branch** → Neon Production `DATABASE_URL`
3. How `scripts/migrate-on-deploy.mjs` protects your databases:
   - When deploying `development` or `main`, it automatically runs `npx drizzle-kit migrate` against that branch's `DATABASE_URL` before `next build`.
   - When deploying any other feature/PR preview branch, it **skips** auto-migration automatically (unless `RUN_DB_MIGRATE=true` is explicitly set) so unmerged PRs cannot alter shared databases.

### C. Optional: GitHub Actions Branch Migrations (`.github/workflows/db-migrate.yml`)
If you prefer GitHub Actions to run migrations instead of your host build:
1. In GitHub → **Settings → Environments**, create two environments: `development` and `production`.
2. Add a `DATABASE_URL` secret to each environment.
3. Pushing migration changes (`drizzle/**`) to `development` migrates the `development` DB; merging to `main` migrates the `production` DB (with concurrency locks to prevent race conditions).

