-- Sideshift rebuild — initial schema (M0: profiles only).
-- Later milestones add briefs, applications, matches, messages.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user, created by the signup server action.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  role             text not null check (role in ('brand', 'creator')),
  display_name     text not null,
  company_name     text,
  bio              text,
  primary_platform text check (
    primary_platform in ('instagram', 'tiktok', 'youtube', 'x', 'twitch')
  ),
  avatar_url       text,
  created_at       timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Any authenticated user can read profiles (names must render everywhere).
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all"
  on public.profiles for select
  to authenticated
  using (true);

-- A user may create only their own profile row.
drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- A user may update only their own profile row.
drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
