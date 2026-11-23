-- ════════════════════════════════════════════════════════════════════════════
-- 008 · A new lead source: "chatbot" (the website's chat assistant saves its leads)
-- Run this ON ITS OWN: Postgres only lets a new value be used once this has been saved.
-- The chatbot asks only for a phone number; lib/leadActions.js saves those leads as "Chat visitor" with the
-- questions they asked. Shown in the Leads dashboard as "Chatbot".
-- Check: select count(*) from pg_enum e join pg_type t on t.oid = e.enumtypid
--        where t.typname = 'lead_source' and e.enumlabel = 'chatbot';   → 1
-- ════════════════════════════════════════════════════════════════════════════

alter type public.lead_source add value if not exists 'chatbot';
