-- Fix: the live staff table has no role column.
-- Because of that, is_staff() and is_admin() fail with 42703,
-- so every staff policy errors and the admin cannot load items or settings.
--
-- Run this whole file in: Supabase Dashboard > SQL Editor > New query > Run.
-- Safe to run more than once.

-- 1. Restore the column and give the owner its role.
alter table public.staff add column if not exists role text;

update public.staff set role = 'owner' where role is null;

alter table public.staff alter column role set default 'editor';
alter table public.staff alter column role set not null;

alter table public.staff drop constraint if exists staff_role_check;
alter table public.staff add constraint staff_role_check
  check (role in ('owner', 'admin', 'editor'));

-- 2. Helpers the policies use. Without role these fail.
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

-- 3. Policies on staff and admin_settings.
alter table public.staff enable row level security;

drop policy if exists "own staff row" on public.staff;
drop policy if exists "admins manage staff" on public.staff;

create policy "own staff row" on public.staff
  for select using (auth.uid() = user_id);

create policy "admins manage staff" on public.staff
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.admin_settings enable row level security;

drop policy if exists "admins read settings" on public.admin_settings;
drop policy if exists "admins write settings" on public.admin_settings;

create policy "admins read settings" on public.admin_settings
  for select using (public.is_admin());

create policy "admins write settings" on public.admin_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- 4. Content policies. They call is_staff(), so they must exist and be correct.
alter table public.items enable row level security;

drop policy if exists "read published items" on public.items;
drop policy if exists "staff write items" on public.items;

create policy "read published items" on public.items
  for select using (status = 'published' or public.is_staff());

create policy "staff write items" on public.items
  for all using (public.is_staff()) with check (public.is_staff());

-- 5. updated_at trigger for admin_settings.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists admin_settings_touch on public.admin_settings;
create trigger admin_settings_touch
  before update on public.admin_settings
  for each row execute function public.touch_updated_at();

-- 6. Tell the API to pick up the new column at once.
notify pgrst, 'reload schema';

-- 7. Check: must return one row with role owner.
select user_id, role, created_at from public.staff;
