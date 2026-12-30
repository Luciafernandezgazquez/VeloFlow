-- Run once in the Supabase SQL Editor before using ride tracking in the app.
-- Rides are recorded by the app itself (CityBikes has no user trips): one row per finished ride.
begin;

create table public.rides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  start_station_id text not null check (length(trim(start_station_id)) > 0),
  start_station_name text not null,
  end_station_id text not null check (length(trim(end_station_id)) > 0),
  end_station_name text not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  -- Estimated cost from the chosen Velo plan; null when no plan or prices are set.
  cost_cents integer check (cost_cents is null or cost_cents >= 0),
  created_at timestamptz not null default now(),
  check (ended_at > started_at),
  -- One ride per user per start time. Also the (user_id, started_at) index for month lists,
  -- and lets the app retry an upload without creating a duplicate.
  unique (user_id, started_at)
);

alter table public.rides enable row level security;

revoke all on table public.rides from anon, authenticated;
grant select, insert, update, delete on table public.rides to authenticated;

create policy "Read own rides" on public.rides
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own rides" on public.rides
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Update own rides" on public.rides
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Delete own rides" on public.rides
  for delete to authenticated using ((select auth.uid()) = user_id);

commit;
