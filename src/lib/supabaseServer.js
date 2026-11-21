import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

/**
 * Supabase on the server (server components, server actions, route handlers), acting as the
 * signed-in person: the session is read from the auth cookies, so the database's row-level
 * security decides what they may see. A new client per request (never share one).
 *
 *   const supabase = await createSupabaseServer()
 *   const { user, profile } = await getSessionProfile()   // who is signed in, and their role
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

export const supabaseConfigured = !!(SUPABASE_URL && SUPABASE_KEY)

/** Staff = the two roles that may open the dashboard. */
export const isStaffRole = (role) => role === 'admin' || role === 'manager'

/** Where a person lands after logging in. */
export const homeFor = (role) => (isStaffRole(role) ? '/dashboard' : '/account')

/** Only same-site paths for ?next= (never "//evil.com" or a full URL). */
export const safeNext = (next) => (typeof next === 'string' && /^\/(?!\/)/.test(next) ? next : null)

export async function createSupabaseServer() {
  const cookieStore = await cookies()
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(list) {
        // Server components can't write cookies (only actions and route handlers can); the proxy
        // refreshes the session on staff pages, so ignoring it here is safe.
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          /* called from a server component - ignore */
        }
      },
    },
  })
}

/** The signed-in person and their profile row ({ id, email, full_name, phone, role }), or nulls. */
export async function getSessionProfile() {
  if (!supabaseConfigured) return { supabase: null, user: null, profile: null }
  const supabase = await createSupabaseServer()
  // getUser() asks Supabase to confirm the session (a cookie alone could be forged)
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, profile: null }
  const { data: profile } = await supabase.from('profiles').select('id, email, full_name, phone, role').eq('id', user.id).maybeSingle()
  return { supabase, user, profile }
}
