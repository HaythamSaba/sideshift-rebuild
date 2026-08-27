# SideShift (rebuild)

A two-sided creator-marketing marketplace, rebuilt from the real
[sideshift.app](https://sideshift.app). Brands post a campaign, vetted creators
apply with a pitch, the brand approves in a few clicks, and every approved
creator becomes **one thread** that combines the brief, chat, the agreed amount,
and payout — then the brand pays everyone in a single pass and tracks
performance (views, engagement, cost per view).

**Live:** https://sideshift-rebuild.vercel.app

**Stack:** Next.js 16 (App Router, Server Actions) · TypeScript · Tailwind v4 ·
Supabase (Postgres + Auth, RLS) · deployed on Vercel.

The brand side is built deep; the creator side is intentionally shallow but
fully functional — matching where the real product puts its weight.

---

## Run it locally

```bash
npm install
cp .env.example .env.local          # then fill in the two NEXT_PUBLIC_SUPABASE_* values
```

1. Create a Supabase project. Put its URL and anon key in `.env.local`.
2. In **Authentication → User Signups**, turn **"Confirm email" off** (this build
   assumes signup returns a session immediately).
3. Run the SQL in `supabase/migrations/` in filename order (Supabase SQL Editor).
4. `npm run dev` → http://localhost:3000

### Demo data

```bash
# add SUPABASE_SERVICE_ROLE_KEY=... to .env.local first (Project Settings → API)
npm run seed
```

`npm run seed` **deletes all users and data**, then loads 2 brands, 6 creators,
4 campaigns, 9 applications in mixed states, 3 matches (one paid with real
metrics), and a couple of message threads.

**Every seeded account uses the password `demopass123`:**

| Role | Email | Notes |
|---|---|---|
| Brand | `glowlabs@acmebrand.co` | 2 campaigns, applicants to review, 2 threads, 1 paid + 1 unpaid payout |
| Brand | `northwind@acmebrand.co` | 2 campaigns, 1 approved creator (amount set, unpaid) |
| Creator | `casey@acmebrand.co` | approved + paid on Hydration Serum — has a thread |
| Creator | `mia@acmebrand.co` | approved on Everyday Glow, pending on Hydration Serum |
| Creator | `devon@acmebrand.co` | approved on Onboarding Shorts, pending on Dev Tools |
| Creator | `priya@acmebrand.co` | declined on Hydration Serum |
| Creator | `sam@acmebrand.co` | two pending applications |
| Creator | `jordan@acmebrand.co` | one pending application |

---

## Routes

| Path | Role | Purpose |
|---|---|---|
| `/login`, `/signup` | — | email + password, role picker, no verification |
| `/` | — | role router → `/dashboard` or `/browse` |
| `/dashboard` | brand | campaigns list + stat tiles |
| `/briefs/new` | brand | launch a campaign |
| `/briefs/[id]` | brand | campaign detail + applicants + approve / decline |
| `/threads/[matchId]` | both | the combined thread — brief, chat, agreed amount, payout |
| `/payouts` | brand | one-pass payout + per-creator performance |
| `/browse`, `/browse/[id]` | creator | open campaigns + platform/industry filters, apply |
| `/applications` | creator | own application statuses; approved rows link to the thread |

---

## Architecture notes

- **Auth & roles.** `profiles` holds `role` (`brand` / `creator`). `proxy.ts`
  (Next 16's renamed middleware) refreshes the Supabase session and gates
  protected route prefixes; the `(brand)` / `(creator)` route-group layouts
  enforce the role with `requireRole()`.
- **Data access.** Reads live in `lib/queries/`, writes are Server Actions in
  `lib/actions/`. Every table has RLS; the actions add belt-and-suspenders
  ownership checks. Nothing bypasses RLS (no service_role in the app — only in
  the seed script).
- **The thread** is a route outside both role groups so the two participants
  share it. `getMatchById`'s RLS returns `null` to anyone who isn't the brand or
  the creator on that match → 404.
- **Money** is whole USD everywhere. Forms accept `$5,000` / `5 000` style input.
- **No realtime.** Messages post via a Server Action and the page revalidates.
- **Performance** (`post_url`, `views`, `engagements`) is folded onto `matches`
  rather than a separate table.

### Schema

`profiles` → `briefs` → `applications` → `matches` → `messages`, each referencing
the one before it, all `on delete cascade`. Migrations `0001`–`0006` in
`supabase/migrations/`.

---

## Out of scope (deliberately)

Marketing homepage, real payments/Stripe, email verification, realtime chat,
creator profiles/portfolios, agency accounts, the AI "we build your campaign"
onboarding, withdraw/re-open flows. The build is a working slice of the core
loop, not a clone of every page.
