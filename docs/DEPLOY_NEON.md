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
