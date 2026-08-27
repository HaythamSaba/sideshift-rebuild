# sideshift (rebuild)

Two-sided creator-marketing marketplace. Brands post campaign briefs, creators
apply, brands approve applicants, and each approved match becomes one thread
combining brief + chat + approval + payment. Brands pay out in one pass with
basic performance tracking.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind v4 · Supabase
(Postgres + Auth) · deployed on Vercel.

## Local setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Supabase project's URL
   and anon key (Project Settings → API).
3. Run the SQL in `supabase/migrations/` against your Supabase project (SQL
   Editor, in filename order).
4. In Supabase → Authentication → Providers → Email, **disable "Confirm email"**
   so signups get a session immediately.
5. `npm run dev` → http://localhost:3000

## Routes

| Path | Role | Purpose |
|---|---|---|
| `/login`, `/signup` | — | email + password auth (no verification) |
| `/` | — | role router → `/dashboard` or `/browse` |
| `/dashboard` | brand | own briefs + stats *(M1)* |
| `/briefs/new`, `/briefs/[id]` | brand | create brief, applicants, approve *(M1–M3)* |
| `/threads/[matchId]` | brand | combined brief/chat/approval/payment *(M4)* |
| `/payouts` | brand | one-pass payout + performance *(M5)* |
| `/browse`, `/browse/[id]` | creator | open briefs + filters, apply *(M2)* |
| `/applications` | creator | own application statuses *(M2)* |

## Build milestones

M0 scaffold + auth · M1 briefs CRUD · M2 creator browse/apply · M3 applicants +
approval · M4 the thread · M5 payouts + performance · M6 polish + seed.
