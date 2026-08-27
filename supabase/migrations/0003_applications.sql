-- M2 — applications. A creator applies to an open campaign with a pitch (and an
-- optional rate). One application per creator per campaign.

create table if not exists public.applications (
  id          uuid primary key default gen_random_uuid(),
  brief_id    uuid not null references public.briefs (id) on delete cascade,
  creator_id  uuid not null references public.profiles (id) on delete cascade,
  pitch       text check (pitch is null or char_length(pitch) <= 2000),
  rate        integer check (rate is null or rate > 0),
  status      text not null default 'pending' check (
    status in ('pending', 'approved', 'rejected', 'withdrawn')
  ),
  created_at  timestamptz not null default now(),
  unique (brief_id, creator_id)
);

create index if not exists applications_brief_id_idx on public.applications (brief_id);
create index if not exists applications_creator_id_idx on public.applications (creator_id);

alter table public.applications enable row level security;

-- A creator sees their own applications; a brand sees applications to its own
-- campaigns.
drop policy if exists "applications_select" on public.applications;
create policy "applications_select"
  on public.applications for select
  to authenticated
  using (
    creator_id = auth.uid()
    or exists (
      select 1 from public.briefs b
      where b.id = brief_id and b.brand_id = auth.uid()
    )
  );

-- A creator applies as themselves, only if they are a creator and the campaign
-- is currently open.
drop policy if exists "applications_insert_own" on public.applications;
create policy "applications_insert_own"
  on public.applications for insert
  to authenticated
  with check (
    creator_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'creator'
    )
    and exists (
      select 1 from public.briefs b
      where b.id = brief_id and b.status = 'open'
    )
  );

-- A creator can update their own application (e.g. withdraw).
drop policy if exists "applications_update_own_creator" on public.applications;
create policy "applications_update_own_creator"
  on public.applications for update
  to authenticated
  using (creator_id = auth.uid())
  with check (creator_id = auth.uid());

-- A brand can update applications to its own campaigns (approve / reject in M3).
drop policy if exists "applications_update_brand" on public.applications;
create policy "applications_update_brand"
  on public.applications for update
  to authenticated
  using (
    exists (
      select 1 from public.briefs b
      where b.id = brief_id and b.brand_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.briefs b
      where b.id = brief_id and b.brand_id = auth.uid()
    )
  );
