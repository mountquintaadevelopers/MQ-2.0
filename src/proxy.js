import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

/**
 * Runs before the staff pages only (see `matcher` - the public website never goes through here, so
 * it stays static and fast). It keeps the Supabase session fresh and does the quick redirects:
 *   • logged out on /dashboard or /account → /login?next=<where they were going>
 *   • logged in on /login or /signup       → their own home (/dashboard for staff, /account otherwise)
 * The real role check (non-staff can't see the dashboard) is on the server in app/dashboard/layout.jsx.
 * (Next.js 16 renamed "middleware" to "proxy".)
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

export async function proxy(request) {
  // Supabase not set up yet: let the pages show their "not connected" message.
  if (!SUPABASE_URL || !SUPABASE_KEY) return NextResponse.next()

  let response = NextResponse.next({ request })
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        // a refreshed session: pass the new cookies on to the page and back to the browser
        list.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        Object.entries(headers || {}).forEach(([key, value]) => response.headers.set(key, value))
      },
    },
  })

  // getClaims() checks the session token (and refreshes it when needed)
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  const { pathname, search } = request.nextUrl
  const onAuthPage = pathname === '/login' || pathname === '/signup'

  // a redirect that keeps any refreshed session cookies
  const redirectTo = (url) => {
    const res = NextResponse.redirect(url)
    response.cookies.getAll().forEach((cookie) => res.cookies.set(cookie))
    return res
  }

  if (!userId && !onAuthPage) {
    const url = new URL('/login', request.url)
    url.searchParams.set('next', pathname + search)
    return redirectTo(url)
  }

  if (userId && onAuthPage) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle()
    const staff = profile?.role === 'admin' || profile?.role === 'manager'
    return redirectTo(new URL(staff ? '/dashboard' : '/account', request.url))
  }

  return response
}

export const config = {
  matcher: ['/dashboard/:path*', '/account/:path*', '/login', '/signup'],
}
