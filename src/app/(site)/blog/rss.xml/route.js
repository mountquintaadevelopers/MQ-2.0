import { blogCategory, pages, site } from '@/data/config.js'
import { getPublishedPosts } from '@/lib/blogPosts.js'

/**
 * /blog/rss.xml - the blog as an RSS feed (newest 50 posts), for feed readers and services that pick up
 * new articles. Refreshed with the blog (every 5 minutes, and at once on publish / update).
 */
export const revalidate = 3600 // an hour; saving a post in the dashboard refreshes it at once (blogActions.js revalidatePath)

const xml = (text) =>
  String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

export async function GET() {
  const posts = (await getPublishedPosts()).slice(0, 50)
  const feedUrl = `${site.url}/blog/rss.xml`
  const items = posts
    .map((p) => {
      const url = `${site.url}/blog/${p.slug}`
      const category = blogCategory(p.category)
      return [
        '    <item>',
        `      <title>${xml(p.title)}</title>`,
        `      <link>${xml(url)}</link>`,
        `      <guid isPermaLink="true">${xml(url)}</guid>`,
        `      <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>`,
        p.excerpt && `      <description>${xml(p.excerpt)}</description>`,
        category && `      <category>${xml(category.label)}</category>`,
        `      <dc:creator>${xml(p.author_name)}</dc:creator>`,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n')

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xml(`${site.name} Blog`)}</title>
    <link>${xml(`${site.url}/blog`)}</link>
    <description>${xml(pages['/blog']?.description)}</description>
    <language>en-IN</language>
    <lastBuildDate>${new Date(posts[0]?.updated_at || Date.now()).toUTCString()}</lastBuildDate>
    <atom:link href="${xml(feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
