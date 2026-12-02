import { pages, site } from '@/data/config.js'
import '@/data/pseo/build.js' // adds the pSEO pages (/farmland…) to `pages` - the thin ones stay noindex, so out of here
import { getPublishedPosts } from '@/lib/blogPosts.js'

/**
 * /sitemap.xml - every indexable route in `pages` (config.js, the /farmland pages included), plus the blog:
 * /blog and every published post (once there are posts). Refreshed every 5 minutes, and at once when a post
 * is published or changed.
 */
export const revalidate = 3600 // an hour; saving a post in the dashboard refreshes it at once (blogActions.js revalidatePath)

export default async function sitemap() {
  const lastModified = new Date().toISOString().slice(0, 10)
  const entries = Object.entries(pages)
    .filter(([, p]) => !p.noindex)
    .map(([path, p]) => ({
      url: `${site.url}${path === '/' ? '/' : path}`,
      // the date the page's facts were last updated (pSEO pages carry it), not just the build date
      lastModified: p.modified || lastModified,
      priority: Number(p.priority || 0.5),
    }))

  const posts = await getPublishedPosts()
  if (posts.length) {
    // /blog itself is "noindex" in config.js only until there are posts
    if (!entries.some((e) => e.url === `${site.url}/blog`)) {
      entries.push({ url: `${site.url}/blog`, lastModified: posts[0].updated_at?.slice(0, 10) || lastModified, priority: Number(pages['/blog']?.priority || 0.6) })
    }
    for (const post of posts) {
      entries.push({ url: `${site.url}/blog/${post.slug}`, lastModified: (post.updated_at || post.published_at).slice(0, 10), priority: 0.6 })
    }
  }
  return entries
}
