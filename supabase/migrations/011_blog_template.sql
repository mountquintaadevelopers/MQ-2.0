-- ════════════════════════════════════════════════════════════════════════════
-- 011 · The template each blog post was started with: Standard, Query Fan Out or LLM Structure
-- (src/lib/blogTemplates.js). Every existing post becomes 'standard'; nothing else about it changes.
-- Run once in Supabase → SQL Editor (in the site's project). Check at the end: 1.
-- ════════════════════════════════════════════════════════════════════════════

alter table public.blog_posts
  add column template text not null default 'standard' check (template in ('standard', 'query-fan-out', 'llm-structure'));

-- let the website's API see the new column at once
notify pgrst, 'reload schema';

-- Check (read only) - expect 1
select count(*) as template_column
from information_schema.columns
where table_schema = 'public' and table_name = 'blog_posts' and column_name = 'template';
