import { createBrowserClient } from '@supabase/ssr'

/**
 * Supabase in the browser (client components: the dashboard's live updates, the bell…).
 * Keys come from .env.local (see .env.example). Until Supabase is set up they are empty:
 * `supabaseConfigured` is then false and the staff pages say "Supabase isn't connected yet".
 *
 *   const supabase = createSupabaseBrowser()
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

export const supabaseConfigured = !!(SUPABASE_URL && SUPABASE_KEY)

export function createSupabaseBrowser() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_KEY)
}
