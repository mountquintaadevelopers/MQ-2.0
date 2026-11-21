import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getSessionProfile, isStaffRole } from '@/lib/supabaseServer.js'
import { DashboardLeads } from '@/views/DashboardLeads.jsx'

/**
 * /dashboard/leads - admins and managers only (the SEO writer goes to Blogs; the database shows them no
 * leads anyway). The page reads its filters from the URL.
 */
export default async function Page() {
  const { profile } = await getSessionProfile()
  if (!isStaffRole(profile?.role)) redirect('/dashboard')
  return (
    <Suspense>
      <DashboardLeads />
    </Suspense>
  )
}
