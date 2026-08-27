-- M1 — campaigns (stored as "briefs"). A brand creates a campaign; creators
-- browse open ones and apply (M2). Money is whole USD (no cents).

create table if not exists public.briefs (
  id                 uuid primary key default gen_random_uuid(),
  brand_id           uuid not null references public.profiles (id) on delete cascade,
  title              text not null check (char_length(title) between 1 and 120),
  description        text,
  platform           text not null check (
    platform in ('instagram', 'tiktok', 'youtube', 'facebook')
  ),
  industry           text not null check (
    industry in (
      'fashion', 'tech_saas', 'cpg', 'beauty', 'food_bev',
      'health', 'ecommerce', 'travel', 'gaming', 'financial'
    )
  ),
  budget_total       integer not null check (budget_total > 0),
  budget_per_creator integer check (budget_per_creator is null or budget_per_creator > 0),
  reference_link     text,
  status             text not null default 'open' check (
    status in ('open', 'closed', 'archived')
  ),
  created_at         timestamptz not null default now()
);

create index if not exists briefs_brand_id_idx on public.briefs (brand_id);
create index if not exists briefs_status_idx on public.briefs (status);

alter table public.briefs enable row level security;

-- A brand sees its own campaigns; any authenticated user sees open ones
-- (creators browse these in M2).
drop policy if exists "briefs_select" on public.briefs;
create policy "briefs_select"
  on public.briefs for select
  to authenticated
  using (status = 'open' or brand_id = auth.uid());

-- Only a brand can create a campaign, and only under its own id.
drop policy if exists "briefs_insert_own" on public.briefs;
create policy "briefs_insert_own"
  on public.briefs for insert
  to authenticated
  with check (
    brand_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'brand'
    )
  );

-- A brand can update / delete only its own campaigns.
drop policy if exists "briefs_update_own" on public.briefs;
create policy "briefs_update_own"
  on public.briefs for update
  to authenticated
  using (brand_id = auth.uid())
  with check (brand_id = auth.uid());

drop policy if exists "briefs_delete_own" on public.briefs;
create policy "briefs_delete_own"
  on public.briefs for delete
  to authenticated
  using (brand_id = auth.uid());
