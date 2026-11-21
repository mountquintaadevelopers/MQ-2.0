-- ════════════════════════════════════════════════════════════════════════════
-- 001 · Login and roles (staff Step 1)
-- ALREADY RUN in Supabase (Nov 2026) - kept here as the record. Do not run again.
-- Roles: admin / manager / client. Every sign-up is a client; only set_user_role() changes a role.
-- ════════════════════════════════════════════════════════════════════════════

-- 1. The three roles
create type public.app_role as enum ('admin', 'manager', 'client');

-- 2. One profile per login (deleted with the login)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role public.app_role not null default 'client',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. updated_at is stamped on every update
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- 4. A profile for every new sign-up - always a client (role is not in the insert)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, lower(new.email), new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'phone');
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- backfill: profiles for accounts that already existed
insert into public.profiles (id, email, full_name, phone)
select id, lower(email), raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'phone'
from auth.users
on conflict (id) do nothing;

-- 5. Helpers used by the security rules
create or replace function public.my_role()
returns public.app_role language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select role in ('admin', 'manager') from public.profiles where id = auth.uid()), false)
$$;

-- 6. Security rules: own profile, or staff read all; people change only their name and phone
alter table public.profiles enable row level security;

create policy "Own profile, or staff read all" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or public.is_staff());

create policy "Update own profile" on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- 7. The only way to change a role (replaced in 005_blog.sql to add the SEO writer)
create or replace function public.set_user_role(target_id uuid, new_role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
declare
  caller_role public.app_role := public.my_role();
  target_role public.app_role;
begin
  if auth.uid() is null then
    raise exception 'You need to be logged in to change a role.';
  end if;
  if target_id = auth.uid() then
    raise exception 'You cannot change your own role.';
  end if;

  select role into target_role from public.profiles where id = target_id;
  if not found then
    raise exception 'That user does not exist.';
  end if;

  if caller_role = 'admin' then
    null; -- admins may set any role
  elsif caller_role = 'manager' then
    if not (target_role = 'client' and new_role = 'manager') then
      raise exception 'A manager can only turn a client into a manager.';
    end if;
  else
    raise exception 'Only an admin or a manager can change roles.';
  end if;

  update public.profiles set role = new_role where id = target_id;
end;
$$;

revoke execute on function public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role) to authenticated;
