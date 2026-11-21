import { redirect } from 'next/navigation'
import { site } from '@/data/config.js'
import { getSessionProfile, isBlogWriterRole } from '@/lib/supabaseServer.js'
import { DashboardBlogs } from '@/views/DashboardBlogs.jsx'

export const metadata = { title: `Blogs | ${site.name}`, robots: { index: false, follow: false } }

/** /dashboard/blogs - SEO writers only (admins and managers have no blog access → /dashboard). */
export default async function Page() {
  const { profile } = await getSessionProfile()
  if (!isBlogWriterRole(profile?.role)) redirect('/dashboard')
  return <DashboardBlogs />
}
