-- Hearix: user data in the database.
-- Run this after 20261211010000_fix_staff_role.sql, in the Supabase SQL editor.
-- Safe to run more than once.

-- 1. One row for each listen. The admin panel reads this for real numbers.
create table if not exists public.item_plays (
  id bigserial primary key,
  -- No foreign key: the app also plays the seed items that ship in its bundle.
  item_id text not null,
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists item_plays_item on public.item_plays (item_id, created_at desc);
create index if not exists item_plays_time on public.item_plays (created_at desc);

alter table public.item_plays enable row level security;

drop policy if exists "anyone records a play" on public.item_plays;
drop policy if exists "staff read plays" on public.item_plays;

-- Guests and signed-in users may add a play. Nobody may edit or delete one.
create policy "anyone records a play" on public.item_plays
  for insert with check (true);

create policy "staff read plays" on public.item_plays
  for select using (public.is_staff());

-- 2. One play = one row + one more on items.play_count.
create or replace function public.bump_play_count(p_item text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.item_plays (item_id, user_id) values (p_item, auth.uid());
  update public.items
     set play_count = play_count + 1
   where id = p_item and status = 'published';
end;
$$;

grant execute on function public.bump_play_count(text) to anon, authenticated;

-- 3. App state for each account: goals, voice, favorites, history, progress.
create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

drop policy if exists "own state" on public.user_state;
drop policy if exists "staff read state" on public.user_state;

create policy "own state" on public.user_state
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "staff read state" on public.user_state
  for select using (public.is_staff());

drop trigger if exists user_state_touch on public.user_state;
create trigger user_state_touch
  before update on public.user_state
  for each row execute function public.touch_updated_at();

-- 4. Show the app rows at once.
notify pgrst, 'reload schema';

-- 5. Check: both tables must exist.
select table_name from information_schema.tables
 where table_schema = 'public' and table_name in ('item_plays', 'user_state');
