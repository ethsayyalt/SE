# School Explorer

School Explorer is a full-stack web application designed to help **Senior High School (Grades 11–12)** and **incoming College students** in the Philippines discover, research, organize, and compare educational institutions.

---

## Implemented Features (Phases 1–4)

### 1. Authentication & Preferences
- Username-and-password registration and login without requiring or inventing email addresses.
- Argon2id password hashing (`argon2`), PostgreSQL-backed sessions (`sessions`) with `HttpOnly` cookies + in-memory `Authorization: Bearer` fallback, sliding-window login rate limiting, and CSRF protection.
- Persistent Light / Dark mode (`user_preferences`) synchronized with PostgreSQL across sessions.

### 2. Explore Schools
- 18 seeded Philippine institutions across NCR, CAR, Region III, Region IV-A, Region VII, and Region XI, each with local vector SVG logos (`public/logos/*.svg`).
- Combinable filters for search (name, region, province, city/municipality, program), education level (`All levels`, `Senior High`, `College`), public/private classification, region, province, city, SHS strand (`STEM`, `ABM`, `HUMSS`, `GAS`, `TVL`, `Arts & Design`), college academic field, and tuition availability.
- Dedicated **School Details** view with full location breakdown, SHS strands, college degree programs, verified official contact channels, and tuition records that explicitly separate **Exact** figures (such as RA 10931 free tuition) from **Estimated** ranges, with academic year, verification date, and source URL.

### 3. Notes — In Consideration
- Save and remove schools from your shortlist (`saved_schools`).
- Create, edit, and delete private personal research notes (`personal_notes`, up to 5,000 characters) scoped strictly to the signed-in user.

### 4. AI Observations & Two-School Comparison
- **AI-Generated Observations (`school_pros_cons`):** Generates balanced pros, trade-offs, and data limitations powered server-side by Gemini (`gemini-4-hydrogen`), grounded strictly in stored database facts, cached by canonical school facts signature, and including applicable disability/PWD benefits and statutory RA 7277 / RA 9442 / RA 10754 reminders without fabricating unverified facilities.
- **Compare Two Schools:** Side-by-side AI comparison across offerings, tuition & subsidies, location & accessibility, and institutional profile with optional student priority focus and explicit limitations.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, `lucide-react`
- **Backend:** Express (`src/server/app.ts`), Node.js / `tsx` (`server.ts`), Vercel Serverless entry (`api/index.ts`)
- **Database:** PostgreSQL + Drizzle ORM (`drizzle-orm`, `pg`)
- **Validation & Security:** `zod`, `argon2`, `cookie-parser`
- **AI SDK:** `@google/genai` (server-side only)

---

## Project Structure

```text
├── api/
│   └── index.ts                  # Vercel serverless API entrypoint
├── docs/
│   └── DEPLOYMENT.md             # Step-by-step GitHub & Vercel publishing guide
├── public/
│   └── logos/                    # 18 institutional SVG emblems
├── src/
│   ├── components/
│   │   ├── AuthView.tsx          # Sign in & registration tabs
│   │   ├── Navbar.tsx            # Desktop top nav & mobile bottom tab bar
│   │   ├── SettingsView.tsx      # Theme persistence & account/session view
│   │   ├── explore/              # Search, filters, school cards, school details
│   │   └── notes/                # Saved schools, private notes, AI pros/cons & compare
│   ├── context/AuthContext.tsx   # Session bootstrap, auth actions, theme sync
│   ├── db/
│   │   ├── drizzle.config.ts     # Drizzle Kit configuration
│   │   ├── index.ts              # PostgreSQL pool configuration
│   │   ├── schema.ts             # Relational schema (10 tables)
│   │   └── seed.ts               # Idempotent 18-school seed + logo backfill
│   ├── lib/api.ts                # Typed fetch wrapper with in-memory Bearer token
│   ├── server/
│   │   ├── ai.ts                 # Server-side Gemini SDK integration
│   │   ├── app.ts                # Express API app factory & middleware wiring
│   │   ├── auth.ts               # Argon2id hashing & session management
│   │   ├── middleware.ts         # Security headers, CSRF, auth middleware
│   │   └── routes/               # auth.ts, schools.ts, notes.ts, ai.ts
│   ├── types/app.ts              # Shared frontend TypeScript interfaces
│   └── utils/                    # Validation schemas, formatters, rate limiter & tests
├── server.ts                     # Local dev (Vite middleware) & Node production server
├── vercel.json                   # Vercel build & API/SPA rewrite configuration
└── .env.example                  # Required environment variable template
```

---

## Database Schema (`src/db/schema.ts`)

| Table | Purpose |
| :--- | :--- |
| `users` | Student accounts (`id`, `username`, `username_lower`, `password_hash`) |
| `sessions` | Hashed opaque session tokens (`token_hash`, `user_id`, `expires_at`) |
| `user_preferences` | Per-user Light/Dark mode (`theme`) |
| `schools` | Core institution profiles, location, website, contact info, `image_url` |
| `school_programs` | SHS strands and College degree programs linked to `schools` |
| `school_sources` | Verified source URLs and verification timestamps |
| `school_fees` | Exact vs. estimated tuition records, academic year, and scholarship notes |
| `saved_schools` | Per-user saved schools shortlist (`user_id`, `school_id`) |
| `personal_notes` | Private per-user research notes (`user_id`, `school_id`, `content`) |
| `school_pros_cons` | Cached AI pros/cons keyed by `source_version` hash |

---

## API Reference

All state-mutating endpoints require CSRF headers (`X-Requested-With` or same-origin verification). Protected endpoints require a valid session cookie or `Authorization: Bearer <token>`.

### Health & Authentication
- `GET /api/health` — Service health check (`{ status: "ok" }`)
- `GET /api/auth/session` — Non-erroring session bootstrap (`authenticated`, `user`, `preferences`)
- `GET /api/auth/me` — Authenticated user profile & preferences (`401` if unauthenticated)
- `POST /api/auth/register` — Create account (`{ username, password, confirmPassword }`)
- `POST /api/auth/login` — Sign in with sliding-window rate limiting (`{ username, password }`)
- `POST /api/auth/logout` — Revoke current session
- `PATCH /api/preferences/theme` — Persist `{ theme: "light" | "dark" }`

### Schools & Shortlist
- `GET /api/schools` — Search & filter schools (`search`, `educationLevel`, `schoolType`, `region`, `province`, `city`, `strand`, `program`, `tuitionAvailability`)
- `GET /api/schools/:id` — Detailed institution profile, programs, fees, and sources
- `POST /api/saved-schools/:schoolId` — Save a school to Notes
- `DELETE /api/saved-schools/:schoolId` — Remove a school from Notes

### Personal Notes & AI
- `GET /api/notes` — List saved schools with private notes and cached AI pros/cons
- `PUT /api/notes/:schoolId` — Create or update personal note (`{ content }`)
- `DELETE /api/notes/:schoolId` — Delete personal note
- `POST /api/ai/pros-cons/:schoolId` — Generate or load cached AI pros/cons (`{ refresh?: boolean }`)
- `POST /api/ai/compare` — Side-by-side AI comparison (`{ schoolAId, schoolBId, focus? }`)

---

## Local Development & Verification

### 1. Environment Variables
Copy `.env.example` to `.env` and populate your PostgreSQL and Gemini credentials:

```bash
cp .env.example .env
```

| Variable | Description |
| :--- | :--- |
| `SQL_HOST` | PostgreSQL hostname |
| `SQL_PORT` | PostgreSQL port (default `5432`, or `6543` for Supabase pooler) |
| `SQL_USER` | PostgreSQL username |
| `SQL_PASSWORD` | PostgreSQL password |
| `SQL_DB_NAME` | PostgreSQL database name |
| `SQL_SSL` | Set to `"true"` for external cloud PostgreSQL (Neon, Supabase, public Cloud SQL); `"false"` for local/private socket |
| `GEMINI_API_KEY` | Server-side Google Gemini API key |
| `APP_URL` | Public URL of the app (used for origin checks in production) |

### 2. Commands

```bash
# Install dependencies
npm install

# Push Drizzle schema to PostgreSQL
npx drizzle-kit push --config=src/db/drizzle.config.ts

# Start dev server on http://localhost:3000
npm run dev

# Run unit tests
npx --yes tsx --test src/utils/*.test.ts

# Typecheck and production build
npm run lint
npm run build
```

For full GitHub and Vercel publishing steps, see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
