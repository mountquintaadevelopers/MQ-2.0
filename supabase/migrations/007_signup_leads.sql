-- ════════════════════════════════════════════════════════════════════════════
-- 007 · Website sign-ups become leads (part B) - run AFTER 006 has run on its own.
-- When someone signs up on the website (/signup), the database itself adds a lead (source "signup"), so admins
-- and managers see it in the Leads dashboard with the bell, sound and desktop alert (Realtime from 003).
-- Only website sign-ups count: they always carry a phone number. Accounts made by hand in Supabase
-- (Authentication → Add user, e.g. staff) have none, so they are not leads.
-- Check at the end: 1 · 1.
-- ════════════════════════════════════════════════════════════════════════════

-- 1. The lead, added right after the sign-up's profile is created (001 makes the profile)
create or replace function public.create_signup_lead()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.role = 'client' and nullif(trim(new.phone), '') is not null then
    insert into public.leads (name, phone, email, source, page_path)
    values (
      left(coalesce(nullif(trim(new.full_name), ''), new.email, 'Website sign-up'), 120),
      left(trim(new.phone), 20),
      lower(new.email),
      'signup',
      '/signup'
    );
  end if;
  return new;
exception when others then
  -- a lead that can't be added must never stop someone from signing up
  raise warning 'create_signup_lead: %', sqlerrm;
  return new;
end;
$$;

create trigger profiles_create_signup_lead
after insert on public.profiles
for each row execute function public.create_signup_lead();

-- 2. (Optional) people who signed up BEFORE this - add them as leads too. Remove the two dashes in front of
--    each line below to run it; it skips anyone already in the leads list with the same phone.
-- insert into public.leads (name, phone, email, source, page_path, created_at)
-- select left(coalesce(nullif(trim(p.full_name), ''), p.email), 120), left(trim(p.phone), 20), lower(p.email), 'signup', '/signup', p.created_at
-- from public.profiles p
-- where p.role = 'client' and nullif(trim(p.phone), '') is not null
--   and not exists (select 1 from public.leads l where l.phone = trim(p.phone));

-- 3. Check (read only) - expect 1 · 1
select
  (select count(*) from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'lead_source' and e.enumlabel = 'signup') as signup_source,
  (select count(*) from pg_trigger where tgname = 'profiles_create_signup_lead') as signup_trigger;
