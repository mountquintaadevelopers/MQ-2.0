-- ════════════════════════════════════════════════════════════════════════════
-- 002 · Saving the website's leads (staff Step 2)
-- ALREADY RUN in Supabase (Nov 2026) - kept here as the record. Do not run again.
-- Only the website's server adds leads (secret key = service_role); staff read and update; admins delete.
-- ════════════════════════════════════════════════════════════════════════════

-- 1. Status and source lists (one source per form on the site)
create type public.lead_status as enum ('new', 'follow_up', 'converted', 'rejected');
create type public.lead_source as enum ('site_visit', 'consultation', 'brochure', 'price_sheet', 'plot_enquiry', 'exit_intent');

-- 2. The leads table
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 6 and 20),
  email text check (email is null or email = lower(email)),
  city text,
  budget text,
  plot text,
  visit_date date,
  visitors text,
  interest text,
  callback boolean,
  source public.lead_source not null,
  page_path text,
  landing_page text,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  status public.lead_status not null default 'new'
);

create trigger leads_set_updated_at
before update on public.leads
for each row execute function public.set_updated_at();

-- 3. Indexes
create index leads_created_at_idx on public.leads (created_at desc);
create index leads_phone_idx on public.leads (phone);
create index leads_email_idx on public.leads (email);
create index leads_status_idx on public.leads (status);

-- 4. Security rules (no insert rule: nobody adds leads from the browser)
alter table public.leads enable row level security;

create policy "Staff read leads" on public.leads
for select to authenticated using (public.is_staff());

create policy "Staff update leads" on public.leads
for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Admins delete leads" on public.leads
for delete to authenticated using (public.my_role() = 'admin');

revoke all on public.leads from anon;
revoke insert on public.leads from authenticated;
grant select, update, delete on public.leads to authenticated;

-- 5. Added after the first test ("permission denied for table leads"): this project doesn't open new
--    tables to Supabase's roles automatically, so the server's role and the helpers are granted here.
grant select, insert on public.leads to service_role;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.my_role() to authenticated;
