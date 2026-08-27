// SideShift demo seed.
//
//   1. Add SUPABASE_SERVICE_ROLE_KEY=... to .env.local
//      (Supabase dashboard -> Project Settings -> API -> service_role key).
//      .env.local is gitignored — the key never leaves your machine.
//   2. node scripts/seed.mjs --reset
//
// --reset DELETES every auth user (and, by cascade, all profiles / campaigns /
// applications / matches / messages) and rebuilds the demo dataset. Without
// --reset the script refuses to run.

// Uses plain fetch against the Auth Admin API + PostgREST — no @supabase/
// supabase-js, so no realtime-js / WebSocket dependency (Node 20 friendly).
import { readFileSync } from "node:fs";

if (!process.argv.includes("--reset")) {
  console.error(
    "Refusing to run without --reset (this wipes all users and data).",
  );
  process.exit(1);
}

// --- env -------------------------------------------------------------------
function loadEnv() {
  const env = { ...process.env };
  try {
    for (const line of readFileSync(".env.local", "utf8").split("\n")) {
      const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      let v = m[2].trim();
      if (
        (v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'"))
      ) {
        v = v.slice(1, -1);
      }
      env[m[1]] ??= v;
    }
  } catch {
    /* no .env.local — rely on process.env */
  }
  return env;
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}

const base = url.replace(/\/$/, "");
const authHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  "Content-Type": "application/json",
};

async function api(path, init = {}) {
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: { ...authHeaders, ...(init.headers ?? {}) },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`${init.method ?? "GET"} ${path} -> ${res.status} ${text}`);
  }
  return text ? JSON.parse(text) : null;
}

// PostgREST insert — returns the inserted row.
async function insert(table, row) {
  const rows = await api(`/rest/v1/${table}`, {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(row),
  });
  return rows[0];
}

async function listUsers(page) {
  const data = await api(`/auth/v1/admin/users?page=${page}&per_page=200`);
  return data.users ?? [];
}
const createAuthUser = (email, password) =>
  api("/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
const deleteAuthUser = (id) =>
  api(`/auth/v1/admin/users/${id}`, { method: "DELETE" });

const PASSWORD = "demopass123";
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString();
const hoursAgo = (n) => new Date(Date.now() - n * 3_600_000).toISOString();

// --- data -----------------------------------------------------------------
const brands = [
  {
    key: "glow",
    email: "glowlabs@acmebrand.co",
    display_name: "Glow Labs",
    company_name: "Glow Labs",
  },
  {
    key: "north",
    email: "northwind@acmebrand.co",
    display_name: "Northwind Apps",
    company_name: "Northwind Apps",
  },
];

const creators = [
  {
    key: "casey",
    email: "casey@acmebrand.co",
    display_name: "Casey Rivera",
    primary_platform: "tiktok",
    bio: "Skincare-routine TikToks with a documentary feel.",
  },
  {
    key: "mia",
    email: "mia@acmebrand.co",
    display_name: "Mia Chen",
    primary_platform: "instagram",
    bio: "Fashion & beauty Reels — clean, bright, product-forward.",
  },
  {
    key: "devon",
    email: "devon@acmebrand.co",
    display_name: "Devon Brooks",
    primary_platform: "youtube",
    bio: "Dev-tools explainers and Shorts. 120k subs.",
  },
  {
    key: "priya",
    email: "priya@acmebrand.co",
    display_name: "Priya Anand",
    primary_platform: "tiktok",
    bio: "Food & CPG. Fast cuts, big hooks.",
  },
  {
    key: "sam",
    email: "sam@acmebrand.co",
    display_name: "Sam Okafor",
    primary_platform: "instagram",
    bio: "Health & wellness — routine and habit content.",
  },
  {
    key: "jordan",
    email: "jordan@acmebrand.co",
    display_name: "Jordan Lee",
    primary_platform: "youtube",
    bio: "Gaming + tech. Long-form reviews and Shorts.",
  },
];

const campaigns = [
  {
    key: "serum",
    brand: "glow",
    title: "Hydration Serum Launch — TikTok UGC",
    platform: "tiktok",
    industry: "beauty",
    budget_total: 8000,
    budget_per_creator: 400,
    reference_link: "https://glowlabs.co",
    description:
      "3 TikToks per creator, 15–30s each. Show the serum in a real morning routine. Hook in the first 2 seconds. No competitor mentions. Deliver raw + captioned versions within 10 days.",
    created_at: daysAgo(9),
  },
  {
    key: "everyday",
    brand: "glow",
    title: "Everyday Glow — Instagram Reels",
    platform: "instagram",
    industry: "beauty",
    budget_total: 5000,
    budget_per_creator: 350,
    reference_link: "https://glowlabs.co",
    description:
      "1–2 Reels per creator. Natural light, minimal edits. Show the product in a real get-ready-with-me. Keep the label visible in at least one shot.",
    created_at: daysAgo(6),
  },
  {
    key: "onboarding",
    brand: "north",
    title: "Onboarding in 60 Seconds — YouTube Shorts",
    platform: "youtube",
    industry: "tech_saas",
    budget_total: 12000,
    budget_per_creator: 600,
    reference_link: "https://apps.apple.com/app/northwind",
    description:
      "2 Shorts per creator, under 60s. Walk through the first-run experience and land the 'aha' moment fast. CTA: download link in the description.",
    created_at: daysAgo(4),
  },
  {
    key: "devtools",
    brand: "north",
    title: "Dev Tools Demo — TikTok",
    platform: "tiktok",
    industry: "tech_saas",
    budget_total: 6000,
    budget_per_creator: 450,
    reference_link: "https://northwindapps.co",
    description:
      "1 TikTok per creator. Screen-record a real workflow end to end. Under 45s. Punchy first line — no long intro.",
    created_at: daysAgo(2),
  },
];

// [campaignKey, creatorKey, status, rate, pitch]
const applications = [
  [
    "serum",
    "casey",
    "approved",
    450,
    "Skincare-routine TikToks are my whole thing — 2M views last quarter on a similar hydration launch. I can shoot all 3 in a week and match the raw + captioned spec.",
  ],
  [
    "serum",
    "mia",
    "pending",
    null,
    "I'd frame this as a bright, aspirational morning routine. Happy to do a test clip first so you can see the vibe.",
  ],
  [
    "serum",
    "priya",
    "rejected",
    380,
    "Fast-paced, high-hook edits. I know beauty isn't my main lane but my CPG numbers are strong.",
  ],
  [
    "everyday",
    "mia",
    "approved",
    350,
    "This is exactly my format. Natural light, clean grade, product always in frame. Can post the first Reel this weekend.",
  ],
  [
    "everyday",
    "sam",
    "pending",
    null,
    "Routine-focused, calm tone. I'd tie the product into an existing skincare habit rather than a hard sell.",
  ],
  [
    "onboarding",
    "devon",
    "approved",
    600,
    "I make dev-tool explainers for a living. I'll show the real first-run, no staged screens, and land the aha in under 15s.",
  ],
  [
    "onboarding",
    "jordan",
    "pending",
    700,
    "Tech Shorts are half my channel. I can do a punchy walkthrough plus a 'why it matters' angle for devs.",
  ],
  [
    "devtools",
    "devon",
    "pending",
    500,
    "Screen-recorded real workflow, tight edit, no intro. I can turn this around in 3 days.",
  ],
  [
    "devtools",
    "sam",
    "pending",
    null,
    "Not my usual niche but I use tools like this daily — happy to bring an outsider's 'first impression' take.",
  ],
];

// [campaignKey, creatorKey, agreed, paid?, views, engagements, post_url, paidDaysAgo]
const matches = [
  [
    "serum",
    "casey",
    450,
    true,
    142000,
    9100,
    "https://tiktok.com/@caseyrivera/video/1",
    2,
  ],
  [
    "everyday",
    "mia",
    350,
    false,
    61000,
    4200,
    "https://instagram.com/reel/2",
    null,
  ],
  ["onboarding", "devon", 600, false, 0, 0, null, null],
];

// [campaignKey, creatorKey, senderRole, body, hoursAgo]
const messages = [
  [
    "serum",
    "casey",
    "brand",
    "Approved — welcome aboard! Payment's on the way. Aim for the first cut by Friday.",
    40,
  ],
  [
    "serum",
    "casey",
    "creator",
    "Amazing, thank you! Shooting tomorrow morning — raw + captioned to you by Thursday.",
    36,
  ],
  [
    "serum",
    "casey",
    "brand",
    "Perfect. One note: keep the serum label visible in at least one shot per video.",
    30,
  ],
  [
    "everyday",
    "mia",
    "brand",
    "Love the portfolio. Let's lock it in — $350 for 2 Reels.",
    20,
  ],
  [
    "everyday",
    "mia",
    "creator",
    "Sounds good. Posting the first one this weekend, second early next week.",
    18,
  ],
];

// --- run -----------------------------------------------------------------
async function wipe() {
  console.log("Deleting all auth users (cascades to all data)…");
  let deleted = 0;
  for (let page = 1; ; page++) {
    const users = await listUsers(page);
    if (users.length === 0) break;
    for (const u of users) {
      await deleteAuthUser(u.id);
      deleted++;
    }
    if (users.length < 200) break;
  }
  console.log(`  removed ${deleted} users`);
}

async function makeUser(spec, role) {
  let user;
  try {
    user = await createAuthUser(spec.email, PASSWORD);
  } catch (e) {
    throw new Error(`createUser ${spec.email}: ${e.message}`);
  }
  const id = user.id;
  await insert("profiles", {
    id,
    role,
    display_name: spec.display_name,
    company_name: spec.company_name ?? null,
    bio: spec.bio ?? null,
    primary_platform: spec.primary_platform ?? null,
  });
  return id;
}

async function main() {
  await wipe();

  const id = {}; // key -> uuid
  for (const b of brands) id[b.key] = await makeUser(b, "brand");
  for (const c of creators) id[c.key] = await makeUser(c, "creator");
  console.log(`Created ${brands.length} brands, ${creators.length} creators`);

  const briefId = {};
  for (const c of campaigns) {
    const row = await insert("briefs", {
      brand_id: id[c.brand],
      title: c.title,
      description: c.description,
      platform: c.platform,
      industry: c.industry,
      budget_total: c.budget_total,
      budget_per_creator: c.budget_per_creator,
      reference_link: c.reference_link,
      status: "open",
      created_at: c.created_at,
    });
    briefId[c.key] = row.id;
  }
  console.log(`Created ${campaigns.length} campaigns`);

  const appId = {}; // `${campaign}:${creator}` -> uuid
  for (const [camp, cr, status, rate, pitch] of applications) {
    const row = await insert("applications", {
      brief_id: briefId[camp],
      creator_id: id[cr],
      pitch,
      rate,
      status,
    });
    appId[`${camp}:${cr}`] = row.id;
  }
  console.log(`Created ${applications.length} applications`);

  const matchId = {};
  for (const [
    camp,
    cr,
    agreed,
    paid,
    views,
    engagements,
    post_url,
    paidDays,
  ] of matches) {
    const c = campaigns.find((x) => x.key === camp);
    const row = await insert("matches", {
      application_id: appId[`${camp}:${cr}`],
      brief_id: briefId[camp],
      brand_id: id[c.brand],
      creator_id: id[cr],
      agreed_amount: agreed,
      payout_status: paid ? "paid" : "unpaid",
      paid_at: paid ? daysAgo(paidDays) : null,
      views,
      engagements,
      post_url,
    });
    matchId[`${camp}:${cr}`] = row.id;
  }
  console.log(`Created ${matches.length} matches`);

  for (const [camp, cr, senderRole, body, hrs] of messages) {
    const c = campaigns.find((x) => x.key === camp);
    const senderId = senderRole === "brand" ? id[c.brand] : id[cr];
    await insert("messages", {
      match_id: matchId[`${camp}:${cr}`],
      sender_id: senderId,
      body,
      created_at: hoursAgo(hrs),
    });
  }
  console.log(`Created ${messages.length} messages`);

  console.log("\nDone. Demo accounts (password for all: demopass123):");
  for (const b of brands) console.log(`  brand    ${b.email}`);
  for (const c of creators) console.log(`  creator  ${c.email}`);
}

main().catch((e) => {
  console.error("\nSeed failed:", e.message);
  process.exit(1);
});
