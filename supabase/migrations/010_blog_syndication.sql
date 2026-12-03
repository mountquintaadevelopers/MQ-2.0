-- ════════════════════════════════════════════════════════════════════════════
-- 010 · "Also published on": where else a blog post was posted (Quora, Medium, Substack, Blogger, LinkedIn,
-- WordPress, other). A list of { platform, url } saved with the post; shown at the end of the post ("Also on: …")
-- and given to Google in the post's structured data (BlogPosting sameAs).
-- Run once in Supabase → SQL Editor (in the site's project). Check at the end: 1.
-- ════════════════════════════════════════════════════════════════════════════

alter table public.blog_posts
  add column syndication jsonb not null default '[]'::jsonb check (jsonb_typeof(syndication) = 'array');

-- Check (read only) - expect 1
select count(*) as syndication_column
from information_schema.columns
where table_name = 'blog_posts' and column_name = 'syndication';
