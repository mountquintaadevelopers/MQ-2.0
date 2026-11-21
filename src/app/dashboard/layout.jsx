import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { site } from '@/data/config.js'
import { canUseDashboard, getSessionProfile, supabaseConfigured } from '@/lib/supabaseServer.js'
import { AuthCard, AuthMessage } from '@/components/auth/AuthCard.jsx'
import { DashboardShell } from '@/components/dashboard/DashboardShell.jsx'

export const metadata = { title: `Leads | ${site.name}`, robots: { index: false, follow: false } }

/**
 * Every /dashboard page passes through here: the REAL role check, on the server, on every request.
 * Logged out → /login; signed in but not admin / manager / SEO writer → /account. (The database checks the role
 * again on every read and write, so this is the first lock, not the only one.)
 */
export default async function DashboardLayout({ children }) {
  await connection() // always checked per request, never prerendered
  if (!supabaseConfigured) {
    return (
      <AuthCard title="Leads dashboard">
        <AuthMessage>Supabase isn’t connected yet. The dashboard opens once it is set up.</AuthMessage>
      </AuthCard>
    )
  }
  const { user, profile } = await getSessionProfile()
  if (!user) redirect('/login?next=/dashboard')
  // admin / manager (Leads) and the SEO writer (Blogs); each page checks its own role again
  if (!canUseDashboard(profile?.role)) redirect('/account')
  // only what the browser needs (name, email, role) goes to the dashboard frame
  const { id, full_name, email, role } = profile
  return <DashboardShell profile={{ id, full_name, email: email || user.email, role }}>{children}</DashboardShell>
}
