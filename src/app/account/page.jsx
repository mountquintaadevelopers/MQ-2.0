import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { site } from '@/data/config.js'
import { getSessionProfile, supabaseConfigured } from '@/lib/supabaseServer.js'
import { Account } from '@/views/Account.jsx'

export const metadata = { title: `Your account | ${site.name}`, robots: { index: false, follow: false } }

export default async function Page() {
  await connection() // always checked per request, never prerendered
  if (!supabaseConfigured) return <Account connected={false} />
  const { user, profile } = await getSessionProfile()
  if (!user) redirect('/login?next=/account')
  return <Account profile={profile} email={user.email} />
}
