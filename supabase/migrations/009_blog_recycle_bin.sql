-- ════════════════════════════════════════════════════════════════════════════
-- 009 · The blog's Recycle bin
-- "Delete" now moves a post to the Recycle bin (deleted_at is set): it disappears from the website at once,
-- an SEO writer can restore it, and after 15 days the database deletes it for good by itself (a daily job).
-- Run once in Supabase → SQL Editor (in the site's project). Check at the end: 2 · true · 1.
-- ════════════════════════════════════════════════════════════════════════════

-- 1. When it was moved to the bin, and by whom (empty = not in the bin)
alter table public.blog_posts
  add column deleted_at timestamptz,
  add column deleted_by uuid references public.profiles (id) on delete set null;

create index blog_posts_deleted_at_idx on public.blog_posts (deleted_at);

-- 2. The website never shows a post that's in the bin (SEO writers still see everything, bin included)
drop policy "Anyone reads live posts" on public.blog_posts;

create policy "Anyone reads live posts" on public.blog_posts
for select to anon, authenticated
using (status = 'published' and published_at <= now() and deleted_at is null);

-- 3. Empty the bin every day: posts deleted more than 15 days ago are removed for good.
--    pg_cron is Supabase's built-in scheduler (Database → Extensions → pg_cron); this switches it on if needed.
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'purge-blog-recycle-bin',          -- the job's name (running this again just updates it)
  '30 21 * * *',                     -- every day at 21:30 UTC = 3:00 am India time
  $$delete from public.blog_posts where deleted_at is not null and deleted_at < now() - interval '15 days'$$
);

-- 4. Check (read only) - expect 2 · true · 1
select
  (select count(*) from information_schema.columns where table_name = 'blog_posts' and column_name in ('deleted_at', 'deleted_by')) as new_columns,
  exists (select 1 from pg_policies where tablename = 'blog_posts' and policyname = 'Anyone reads live posts'
          and qual like '%deleted_at IS NULL%') as website_hides_bin,
  (select count(*) from cron.job where jobname = 'purge-blog-recycle-bin') as daily_cleanup;
