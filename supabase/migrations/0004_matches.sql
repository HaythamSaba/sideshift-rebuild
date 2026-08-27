-- M3 — matches. Approving an application creates a match, which is the single
-- thread where brief + chat + approval + payment live (M4/M5). A campaign can
-- have several matches (a brand can hire multiple creators).

create table if not exists public.matches (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.applications (id) on delete cascade,
  brief_id       uuid not null references public.briefs (id) on delete cascade,
  brand_id       uuid not null references public.profiles (id) on delete cascade,
  creator_id     uuid not null references public.profiles (id) on delete cascade,
  status         text not null default 'active' check (
    status in ('active', 'completed', 'cancelled')
  ),
  agreed_amount  integer check (agreed_amount is null or agreed_amount > 0),
  payout_status  text not null default 'unpaid' check (
    payout_status in ('unpaid', 'paid')
  ),
  paid_at        timestamptz,
  created_at     timestamptz not null default now()
);

create index if not exists matches_brand_id_idx on public.matches (brand_id);
create index if not exists matches_creator_id_idx on public.matches (creator_id);
create index if not exists matches_brief_id_idx on public.matches (brief_id);

alter table public.matches enable row level security;

-- Both participants can read a match.
drop policy if exists "matches_select" on public.matches;
create policy "matches_select"
  on public.matches for select
  to authenticated
  using (brand_id = auth.uid() or creator_id = auth.uid());

-- Only the owning brand can create a match, and only for its own campaign /
-- an application to that campaign.
drop policy if exists "matches_insert_brand" on public.matches;
create policy "matches_insert_brand"
  on public.matches for insert
  to authenticated
  with check (
    brand_id = auth.uid()
    and exists (
      select 1 from public.briefs b
      where b.id = brief_id and b.brand_id = auth.uid()
    )
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.brief_id = brief_id
    )
  );

-- The owning brand updates a match (agreed amount, payout, status).
drop policy if exists "matches_update_brand" on public.matches;
create policy "matches_update_brand"
  on public.matches for update
  to authenticated
  using (brand_id = auth.uid())
  with check (brand_id = auth.uid());
