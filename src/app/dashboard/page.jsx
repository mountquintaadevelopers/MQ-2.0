import { redirect } from 'next/navigation'
import { getSessionProfile, isBlogWriterRole } from '@/lib/supabaseServer.js'

/** /dashboard opens each role's own page: Leads for admins and managers, Blogs for the SEO writer. */
export default async function Page() {
  const { profile } = await getSessionProfile()
  redirect(isBlogWriterRole(profile?.role) ? '/dashboard/blogs' : '/dashboard/leads')
}
