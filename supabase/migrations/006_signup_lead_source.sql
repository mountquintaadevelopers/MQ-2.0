-- ════════════════════════════════════════════════════════════════════════════
-- 006 · A new lead source: "signup" (website sign-ups become leads - part A)
-- Run this ON ITS OWN, before 007: Postgres only lets a new value be used once this has been saved.
-- Shown in the Leads dashboard as "Sign-up".
-- ════════════════════════════════════════════════════════════════════════════

alter type public.lead_source add value if not exists 'signup';
