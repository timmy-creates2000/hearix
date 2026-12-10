-- Hearix: content tables and staff roles.
-- The listener app reads published items from here. Staff write from the admin app.
-- Run with: npx supabase db push   (after supabase link)

-- Staff roles ---------------------------------------------------------------
create table if not exists public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'editor')),
  created_at timestamptz not null default now()
);

alter table public.staff enable row level security;

-- Any staff member may read their own row. Only owners and admins manage staff.
drop policy if exists "own staff row" on public.staff;
drop policy if exists "admins manage staff" on public.staff;

create policy "own staff row" on public.staff
  for select using (auth.uid() = user_id);

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.staff s where s.user_id = auth.uid());
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff s
    where s.user_id = auth.uid() and s.role in ('owner', 'admin')
  );
$$;

create policy "admins manage staff" on public.staff
  for all using (public.is_admin()) with check (public.is_admin());

-- Content -------------------------------------------------------------------
create table if not exists public.creators (
  id text primary key,
  name text not null,
  bio text not null default '',
  kind text not null default 'house' check (kind in ('house', 'partner')),
  is_persona boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  slug text primary key,
  name text not null,
  blurb text not null default '',
  icon text not null default 'book',
  position integer not null default 0
);

create table if not exists public.series (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  colors text[] not null default '{#2DD4BF,#0F766E}',
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id text primary key,
  title text not null,
  description text not null default '',
  script text not null default '',
  type text not null check (type in ('motivation', 'podcast', 'summary')),
  category_slug text not null references public.categories (slug),
  creator_id text not null references public.creators (id),
  moods text[] not null default '{}',
  tags text[] not null default '{}',
  access text not null default 'free' check (access in ('free', 'premium')),
  duration_sec integer not null default 0,
  -- Object key in R2, for example audio/a-07.mp3. Empty means no audio yet.
  audio_key text not null default '',
  cover_url text,
  book jsonb,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published', 'archived')),
  published_at timestamptz,
  play_count integer not null default 0,
  editor_pick boolean not null default false,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists items_status_published on public.items (status, published_at desc);
create index if not exists items_category on public.items (category_slug);

create table if not exists public.series_items (
  series_id text not null references public.series (id) on delete cascade,
  item_id text not null references public.items (id) on delete cascade,
  position integer not null default 0,
  primary key (series_id, item_id)
);

-- Keep updated_at honest without the app having to send it.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists items_touch on public.items;
create trigger items_touch
  before update on public.items
  for each row execute function public.touch_updated_at();

-- RLS: the world reads published rows; staff write.
alter table public.creators enable row level security;
alter table public.categories enable row level security;
alter table public.series enable row level security;
alter table public.items enable row level security;
alter table public.series_items enable row level security;

drop policy if exists "read creators" on public.creators;
drop policy if exists "read categories" on public.categories;
drop policy if exists "read published series" on public.series;
drop policy if exists "read published items" on public.items;
drop policy if exists "read published series items" on public.series_items;
drop policy if exists "staff write creators" on public.creators;
drop policy if exists "staff write categories" on public.categories;
drop policy if exists "staff write series" on public.series;
drop policy if exists "staff write items" on public.items;
drop policy if exists "staff write series items" on public.series_items;

create policy "read creators" on public.creators for select using (true);
create policy "read categories" on public.categories for select using (true);
create policy "read published series" on public.series for select using (status = 'published' or public.is_staff());
create policy "read published items" on public.items for select using (status = 'published' or public.is_staff());
create policy "read published series items" on public.series_items
  for select using (
    exists (select 1 from public.items i where i.id = series_items.item_id and (i.status = 'published' or public.is_staff()))
  );

create policy "staff write creators" on public.creators for all using (public.is_staff()) with check (public.is_staff());
create policy "staff write categories" on public.categories for all using (public.is_staff()) with check (public.is_staff());
create policy "staff write series" on public.series for all using (public.is_staff()) with check (public.is_staff());
create policy "staff write items" on public.items for all using (public.is_staff()) with check (public.is_staff());
create policy "staff write series items" on public.series_items for all using (public.is_staff()) with check (public.is_staff());
