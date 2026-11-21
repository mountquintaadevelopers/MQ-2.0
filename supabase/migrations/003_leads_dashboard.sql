-- ════════════════════════════════════════════════════════════════════════════
-- 003 · The Leads dashboard (staff Step 3)
-- ALREADY RUN in Supabase (Nov 2026) - kept here as the record. Do not run again.
-- Follow-ups, archive (admins only), notes, history written only by the database, "seen" per person,
-- functions for the bell / stats / chart, and Realtime.
-- ════════════════════════════════════════════════════════════════════════════

-- 1. New columns (phone_digits is filled by the database, for searching)
alter table public.leads
  add column follow_up_on date,
  add column archived_at timestamptz,
  add column archived_by uuid references public.profiles (id) on delete set null,
  add column phone_digits text generated always as (regexp_replace(phone, '\D', '', 'g')) stored;

create index leads_archived_at_idx on public.leads (archived_at);
create index leads_follow_up_on_idx on public.leads (follow_up_on);

-- 2. Staff may change only these columns - never what the visitor sent
revoke update on public.leads from authenticated;
grant update (status, follow_up_on, archived_at, archived_by) on public.leads to authenticated;

-- 3. Managers never see archived leads
drop policy "Staff read leads" on public.leads;
drop policy "Staff update leads" on public.leads;

create policy "Staff read leads (managers: active only)" on public.leads
for select to authenticated
using (public.is_staff() and (archived_at is null or public.my_role() = 'admin'));

create policy "Staff update leads (managers: active only)" on public.leads
for update to authenticated
using (public.is_staff() and (archived_at is null or public.my_role() = 'admin'))
with check (public.is_staff());

-- 4. Only admins archive / restore; archived_by is filled in by the database
create or replace function public.guard_lead_archive()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.archived_at is distinct from old.archived_at then
    if public.my_role() is distinct from 'admin' then
      raise exception 'Only an admin can archive or restore a lead.';
    end if;
    new.archived_by := case when new.archived_at is null then null else auth.uid() end;
  else
    new.archived_by := old.archived_by;
  end if;
  return new;
end;
$$;

create trigger leads_guard_archive
before update on public.leads
for each row execute function public.guard_lead_archive();

-- 5. Notes (staff add them as themselves; author_id can't be sent)
create table public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  author_id uuid default auth.uid() references public.profiles (id) on delete set null,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index lead_notes_lead_id_idx on public.lead_notes (lead_id, created_at desc);

alter table public.lead_notes enable row level security;

create policy "Staff read notes" on public.lead_notes
for select to authenticated
using (public.is_staff() and exists (select 1 from public.leads l where l.id = lead_notes.lead_id));

create policy "Staff add notes as themselves" on public.lead_notes
for insert to authenticated
with check (public.is_staff() and author_id = (select auth.uid())
            and exists (select 1 from public.leads l where l.id = lead_notes.lead_id));

revoke all on public.lead_notes from anon, authenticated;
grant select on public.lead_notes to authenticated;
grant insert (lead_id, body) on public.lead_notes to authenticated;

-- 6. History - written only by the trigger; staff read it, nobody writes it directly
create type public.lead_event_kind as enum ('status', 'follow_up', 'archived', 'restored');

create table public.lead_events (
  id bigint generated always as identity primary key,
  lead_id uuid not null references public.leads (id) on delete cascade,
  kind public.lead_event_kind not null,
  from_status public.lead_status,
  to_status public.lead_status,
  follow_up_on date,
  actor_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index lead_events_lead_id_idx on public.lead_events (lead_id, created_at);

alter table public.lead_events enable row level security;

create policy "Staff read history" on public.lead_events
for select to authenticated
using (public.is_staff() and exists (select 1 from public.leads l where l.id = lead_events.lead_id));

revoke all on public.lead_events from anon, authenticated;
grant select on public.lead_events to authenticated;

create or replace function public.log_lead_events()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    insert into public.lead_events (lead_id, kind, from_status, to_status, actor_id)
    values (new.id, 'status', old.status, new.status, auth.uid());
  end if;
  if new.follow_up_on is distinct from old.follow_up_on then
    insert into public.lead_events (lead_id, kind, follow_up_on, actor_id)
    values (new.id, 'follow_up', new.follow_up_on, auth.uid());
  end if;
  if new.archived_at is distinct from old.archived_at then
    insert into public.lead_events (lead_id, kind, actor_id)
    values (new.id, (case when new.archived_at is null then 'restored' else 'archived' end)::public.lead_event_kind, auth.uid());
  end if;
  return null;
end;
$$;

create trigger leads_log_events
after update on public.leads
for each row execute function public.log_lead_events();

-- 7. "Seen" per person (the NEW tag and the bell)
create table public.lead_views (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  lead_id uuid not null references public.leads (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (user_id, lead_id)
);
create index lead_views_lead_id_idx on public.lead_views (lead_id);

alter table public.lead_views enable row level security;

create policy "Read own views" on public.lead_views
for select to authenticated using (user_id = (select auth.uid()));

create policy "Mark seen for yourself" on public.lead_views
for insert to authenticated with check (user_id = (select auth.uid()) and public.is_staff());

revoke all on public.lead_views from anon, authenticated;
grant select on public.lead_views to authenticated;
grant insert (lead_id) on public.lead_views to authenticated;

-- 8. Functions for the bell, stats and chart (run as the signed-in person, so the rules still apply)
create or replace function public.my_unseen_leads(max_rows int default 8)
returns table (id uuid, name text, source public.lead_source, created_at timestamptz)
language sql stable set search_path = '' as $$
  select l.id, l.name, l.source, l.created_at
  from public.leads l
  where l.archived_at is null
    and not exists (select 1 from public.lead_views v where v.lead_id = l.id and v.user_id = auth.uid())
  order by l.created_at desc
  limit greatest(max_rows, 0)
$$;

create or replace function public.my_unseen_lead_count()
returns integer language sql stable set search_path = '' as $$
  select count(*)::int
  from public.leads l
  where l.archived_at is null
    and not exists (select 1 from public.lead_views v where v.lead_id = l.id and v.user_id = auth.uid())
$$;

create or replace function public.mark_all_leads_seen()
returns void language sql set search_path = '' as $$
  insert into public.lead_views (lead_id)
  select l.id from public.leads l where l.archived_at is null
  on conflict (user_id, lead_id) do nothing
$$;

create or replace function public.lead_status_counts(from_ts timestamptz default null, to_ts timestamptz default null, archived boolean default false)
returns table (status public.lead_status, total bigint)
language sql stable set search_path = '' as $$
  select l.status, count(*)
  from public.leads l
  where (from_ts is null or l.created_at >= from_ts)
    and (to_ts is null or l.created_at < to_ts)
    and (case when archived then l.archived_at is not null else l.archived_at is null end)
  group by l.status
$$;

create or replace function public.leads_per_day(from_ts timestamptz, to_ts timestamptz, archived boolean default false)
returns table (day date, total bigint)
language sql stable set search_path = '' as $$
  select (l.created_at at time zone 'Asia/Kolkata')::date, count(*)
  from public.leads l
  where l.created_at >= from_ts and l.created_at < to_ts
    and (case when archived then l.archived_at is not null else l.archived_at is null end)
  group by 1
  order by 1
$$;

revoke execute on function public.my_unseen_leads(int), public.my_unseen_lead_count(), public.mark_all_leads_seen(),
  public.lead_status_counts(timestamptz, timestamptz, boolean), public.leads_per_day(timestamptz, timestamptz, boolean) from public, anon;
grant execute on function public.my_unseen_leads(int), public.my_unseen_lead_count(), public.mark_all_leads_seen(),
  public.lead_status_counts(timestamptz, timestamptz, boolean), public.leads_per_day(timestamptz, timestamptz, boolean) to authenticated;

-- 9. Live updates for open dashboards
alter publication supabase_realtime add table public.leads;

-- 10. Check (read only) - expect 4 · 3 · 5 · true
select
  (select count(*) from information_schema.columns where table_name = 'leads' and column_name in ('follow_up_on','archived_at','archived_by','phone_digits')) as new_columns,
  (select count(*) from information_schema.tables where table_name in ('lead_notes','lead_events','lead_views')) as new_tables,
  (select count(*) from pg_proc where proname in ('my_unseen_leads','my_unseen_lead_count','mark_all_leads_seen','lead_status_counts','leads_per_day')) as functions,
  exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'leads') as realtime_on;
