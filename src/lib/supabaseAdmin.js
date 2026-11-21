import 'server-only'
import { createClient } from '@supabase/supabase-js'

/**
 * Supabase with the SECRET key - it skips every row-level-security rule, so it is used for one job
 * only: adding the website's leads (lib/leadActions.js), which nobody may insert directly.
 * `server-only` makes the build fail if this file is ever imported into browser code, and the key
 * has no NEXT_PUBLIC_ prefix, so it can never be sent to the browser.
 *
 *   const supabase = createSupabaseAdmin()   // null until the keys are set
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY

export function createSupabaseAdmin() {
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) return null
  return createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
}
