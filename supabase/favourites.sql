-- Run once in the Supabase SQL Editor before using favourites in the app.
begin;

create table public.favourites (
  station_id text not null check (length(trim(station_id)) > 0),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  primary key (user_id, station_id)
);

alter table public.favourites enable row level security;

revoke all on table public.favourites from anon, authenticated;
grant select, insert, delete on table public.favourites to authenticated;

create policy "Read own favourites" on public.favourites
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own favourites" on public.favourites
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Delete own favourites" on public.favourites
  for delete to authenticated using ((select auth.uid()) = user_id);

-- No UPDATE grant or policy: favourites are added or removed, never reassigned.
commit;
