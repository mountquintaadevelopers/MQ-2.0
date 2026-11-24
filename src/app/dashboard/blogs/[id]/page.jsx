import { notFound, redirect } from 'next/navigation'
import { site } from '@/data/config.js'
import { getSessionProfile, isBlogWriterRole } from '@/lib/supabaseServer.js'
import { BlogEditor } from '@/views/BlogEditor.jsx'

export const metadata = { title: `Edit post | ${site.name}`, robots: { index: false, follow: false } }

/** /dashboard/blogs/<id> - the editor (SEO writers only). The post is read as the signed-in writer. */
export default async function Page({ params }) {
  const { supabase, profile } = await getSessionProfile()
  if (!isBlogWriterRole(profile?.role)) redirect('/dashboard')
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const { data: post } = await supabase.from('blog_posts').select('*').eq('id', id).maybeSingle()
  if (!post) notFound()
  // a post in the Recycle bin can't be edited - restore it from the list first
  if (post.deleted_at) redirect('/dashboard/blogs')
  // key: a fresh editor for each post (and after a reload)
  return <BlogEditor key={`${post.id}-${post.updated_at}`} initialPost={post} />
}
