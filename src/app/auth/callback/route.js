import { NextResponse } from 'next/server'
import { createSupabaseServer, homeFor, safeNext, supabaseConfigured } from '@/lib/supabaseServer.js'

/**
 * /auth/callback - where the sign-up confirmation email's link lands. Supabase sends either a
 * ?code= (the default) or ?token_hash=&type= (a custom email template); both are swapped for a
 * session cookie here, then the person goes to their home page. A bad or expired link → /login
 * with a message.
 */
export async function GET(request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const tokenHash = url.searchParams.get('token_hash')
  const type = url.searchParams.get('type')
  const next = safeNext(url.searchParams.get('next'))
  const failed = NextResponse.redirect(new URL('/login?error=link', request.url))
  if (!supabaseConfigured) return failed

  const supabase = await createSupabaseServer()
  const { data, error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      : { data: null, error: true }
  if (error || !data?.user) return failed

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle()
  return NextResponse.redirect(new URL(next || homeFor(profile?.role), request.url))
}
