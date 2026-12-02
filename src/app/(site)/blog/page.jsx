import { routeMetadata, safeJson } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { blogSchema } from '@/components/seo/schema.js'
import { site } from '@/data/config.js'
import { getPublishedPosts } from '@/lib/blogPosts.js'
import { BlogIndex } from '@/views/BlogIndex.jsx'

// Rebuilt at most every 5 minutes (so scheduled posts appear by themselves), and at once when a post
// is published or changed from the dashboard.
export const revalidate = 3600 // an hour; saving a post in the dashboard refreshes it at once (blogActions.js revalidatePath)

/** Title / description from `pages['/blog']` in config.js; indexed by Google once there are posts; RSS link. */
export async function generateMetadata() {
  const meta = routeMetadata('/blog')
  const posts = await getPublishedPosts()
  return {
    ...meta,
    alternates: { ...meta.alternates, types: { 'application/rss+xml': `${site.url}/blog/rss.xml` } },
    ...(posts.length && { robots: { index: true, follow: true, 'max-image-preview': 'large' } }),
  }
}

export default async function Page() {
  const posts = await getPublishedPosts()
  return (
    <>
      <JsonLd path="/blog" />
      {posts.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(blogSchema(posts)) }} />}
      <BlogIndex posts={posts} />
    </>
  )
}
