-- M5 — performance tracking. Folded onto matches (one row per approved creator)
-- rather than a separate table: the brand enters these manually on /payouts.

alter table public.matches
  add column if not exists post_url    text,
  add column if not exists views       integer not null default 0 check (views >= 0),
  add column if not exists engagements integer not null default 0 check (engagements >= 0);
