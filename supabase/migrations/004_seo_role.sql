-- ════════════════════════════════════════════════════════════════════════════
-- 004 · The SEO writer role (blog Step 1, migration A)
-- Run this ON ITS OWN, before 005: Postgres only lets a new role value be used once this has been
-- saved (committed). Shown in the dashboard as "SEO writer".
-- ════════════════════════════════════════════════════════════════════════════

alter type public.app_role add value if not exists 'seo';
