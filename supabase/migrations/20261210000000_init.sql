-- Hearix: first schema.
-- Every table holds one user's own rows. Row level security keeps users apart.
-- Run with: npx supabase db push   (after supabase link)

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  premium boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.prefs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  new_releases boolean not null default true,
  creator_posts boolean not null default true,
  download_quality text not null default 'standard' check (download_quality in ('standard', 'high')),
  updated_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  item_id text not null,
  played_at timestamptz not null default now()
);

create index if not exists history_user_time on public.history (user_id, played_at desc);

create table if not exists public.progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  item_id text not null,
  position_sec integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.follows (
  user_id uuid not null references auth.users (id) on delete cascade,
  creator_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, creator_id)
);

create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.playlist_items (
  playlist_id uuid not null references public.playlists (id) on delete cascade,
  item_id text not null,
  position integer not null default 0,
  primary key (playlist_id, item_id)
);

alter table public.profiles enable row level security;
alter table public.prefs enable row level security;
alter table public.favorites enable row level security;
alter table public.history enable row level security;
alter table public.progress enable row level security;
alter table public.follows enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_items enable row level security;

-- profiles: a user reads and changes only their own row.
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own prefs" on public.prefs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own favorites" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own history" on public.history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own progress" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own follows" on public.follows
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own playlists" on public.playlists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own playlist items" on public.playlist_items
  for all using (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_items.playlist_id and p.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_items.playlist_id and p.user_id = auth.uid()
    )
  );

-- New account: create the profile and the default prefs.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  insert into public.prefs (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
