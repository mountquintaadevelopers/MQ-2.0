import { notFound, redirect } from 'next/navigation'
import { site } from '@/data/config.js'
import { getSessionProfile, isBlogWriterRole } from '@/lib/supabaseServer.js'
import { BlogPreview } from '@/components/dashboard/blog/BlogPreview.jsx'

export const metadata = { title: `Preview | ${site.name}`, robots: { index: false, follow: false } }

/** /dashboard/blogs/<id>/preview - a post (drafts too) as the website will show it. SEO writers only. */
export default async function Page({ params }) {
  const { supabase, profile } = await getSessionProfile()
  if (!isBlogWriterRole(profile?.role)) redirect('/dashboard')
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const { data: post } = await supabase.from('blog_posts').select('*').eq('id', id).maybeSingle()
  if (!post) notFound()
  return <BlogPreview post={post} />
}
