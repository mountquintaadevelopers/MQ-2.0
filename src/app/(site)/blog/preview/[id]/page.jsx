import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { site } from '@/data/config.js'
import { getSessionProfile, isBlogWriterRole } from '@/lib/supabaseServer.js'
import { BlogSitePreview } from '@/components/blog/BlogSitePreview.jsx'

/**
 * /blog/preview/<post id> - "View on site" from the blog editor: any post (drafts and scheduled ones too) inside
 * the real website, before it is published. Only a signed-in SEO writer can open it; for anyone else it's
 * "page not found". Never cached, never indexed. ("preview" is a reserved address - no post can take it.)
 */
export const metadata = { title: `Preview | ${site.name}`, robots: { index: false, follow: false } }

export default async function Page({ params }) {
  await connection() // read per request, as the signed-in person - never prebuilt
  const { supabase, profile } = await getSessionProfile()
  if (!isBlogWriterRole(profile?.role)) notFound()
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const { data: post } = await supabase.from('blog_posts').select('*').eq('id', id).maybeSingle()
  if (!post) notFound()
  return <BlogSitePreview post={post} />
}
