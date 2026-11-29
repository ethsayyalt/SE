# Publishing Guide: GitHub & Vercel

Follow these steps to publish **School Explorer** to GitHub and deploy it live on Vercel with a managed PostgreSQL database.

---

## Part 1 — Create and Push to a GitHub Repository

Because this workspace does not hold your personal GitHub credentials, you can publish the repository using either **Option A (AI Studio Export)** or **Option B (Git CLI)**.

### Option A: Using AI Studio GitHub Export (Fastest)
1. Use the **GitHub / Export** option in Google AI Studio to connect your GitHub account and push this project directly to a new repository.
2. Verify that `.env` is **not** committed (`.gitignore` excludes `.env*` while keeping `.env.example`).

### Option B: Using Git CLI Locally
1. Export/download the project folder to your local machine (or open your project directory if working locally).
2. On [github.com/new](https://github.com/new), create a new **empty** repository (do not initialize with a README or license so there are no merge conflicts).
3. In your terminal inside the project root, run:

```bash
git init
git add .
git commit -m "Initial release: School Explorer (Phases 1-4)"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

---

## Part 2 — Provision a Hosted PostgreSQL Database

AI Studio's internal Cloud SQL instance is private to the AI Studio runtime, so Vercel needs a publicly reachable PostgreSQL database (such as **Neon**, **Supabase**, or **Google Cloud SQL** with a public IP/authorized network).

1. Create a PostgreSQL database and copy its connection fields:
   - **Host** (`SQL_HOST`)
   - **Port** (`SQL_PORT` — usually `5432`, or `6543` for Supabase transaction pooler)
   - **User** (`SQL_USER`)
   - **Password** (`SQL_PASSWORD`)
   - **Database Name** (`SQL_DB_NAME`)
2. Push the Drizzle schema to your new production database once from your local terminal:

```bash
SQL_HOST="<HOST>" \
SQL_PORT="5432" \
SQL_USER="<USER>" \
SQL_PASSWORD="<PASSWORD>" \
SQL_DB_NAME="<DB_NAME>" \
SQL_SSL="true" \
npx drizzle-kit push --config=src/db/drizzle.config.ts
```

> **Note:** On the first request to `/api/schools`, the app automatically seeds all 18 Philippine institutions, programs, sources, fee records, and local `/logos/*.svg` paths.

---

## Part 3 — Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Keep the build configuration (automatically read from `vercel.json`):
   - **Framework Preset:** `Vite` (or `Other`)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Open **Environment Variables** and add:

| Name | Example / Value | Required |
| :--- | :--- | :--- |
| `SQL_HOST` | `ep-xxxx.ap-southeast-1.aws.neon.tech` | Yes |
| `SQL_PORT` | `5432` | Yes |
| `SQL_USER` | `neondb_owner` | Yes |
| `SQL_PASSWORD` | `<your-db-password>` | Yes |
| `SQL_DB_NAME` | `neondb` | Yes |
| `SQL_SSL` | `true` | Yes (for cloud Postgres) |
| `GEMINI_API_KEY` | `<your-gemini-api-key>` | Yes (for Phase 4 AI features) |
| `APP_URL` | `https://<your-project>.vercel.app` | Yes |
| `NODE_ENV` | `production` | Yes |

4. Click **Deploy**.

---

## Part 4 — Post-Deployment Verification

After Vercel finishes building:

1. Visit `https://<your-project>.vercel.app/api/health` and confirm it returns `{"status":"ok"}`.
2. Open the main URL and create an account (username + password).
3. Verify **Explore** loads all **18 institutions** with crisp SVG logos and combinable filters.
4. Save 2 schools, open **Notes**, create a personal note, switch **Dark mode** in **Settings**, and reload the page to verify PostgreSQL session and preference persistence.
5. Run **Generate AI Pros & Cons** and **Compare Two Schools** in **Notes** to confirm `GEMINI_API_KEY` works server-side.
