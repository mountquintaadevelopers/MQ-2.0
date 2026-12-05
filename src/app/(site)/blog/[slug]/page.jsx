import { notFound } from 'next/navigation'
import { blog, blogCategory, site } from '@/data/config.js'
import { getPublishedPost, getPublishedPosts } from '@/lib/blogPosts.js'
import { safeJson } from '@/components/seo/head.js'
import { blogBreadcrumbSchema, blogFaqSchema, blogPostingSchema } from '@/components/seo/schema.js'
import { BlogPost } from '@/views/BlogPost.jsx'

/**
 * /blog/<slug> - one published post. Drafts and posts scheduled for later are a 404 (the database
 * doesn't return them). Pages are prebuilt for every live post, new ones are built on first visit,
 * and all are refreshed at most every hour (and at once on publish / update from the dashboard).
 * SEO: canonical address, meta title / description, Open Graph + Twitter cards (the cover, or a generated
 * share image when there is none - ./share-image), and JSON-LD: BlogPosting, FAQPage, BreadcrumbList.
 */
export const revalidate = 3600 // an hour; saving a post in the dashboard refreshes it at once (blogActions.js revalidatePath)

export async function generateStaticParams() {
  const posts = await getPublishedPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

/** The picture shared on WhatsApp / LinkedIn / X and shown by Google. */
const shareImage = (post) =>
  post.cover_image_url
    ? { url: post.cover_image_url, alt: post.cover_image_alt || post.title }
    : { url: `${site.url}/blog/${post.slug}/share-image`, width: 1200, height: 630, alt: post.title }

export async function generateMetadata({ params }) {
  const { slug } = await params
  const post = await getPublishedPost(slug)
  if (!post) return {}
  const url = `${site.url}/blog/${post.slug}`
  // a meta title that only repeats the headline (the H1) is not a title of its own - site audits flag it -
  // so it gets the site name after it, as a post without one does
  const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
  const named = post.title.toLowerCase().includes(site.name.toLowerCase())
  const title =
    (post.meta_title && !same(post.meta_title, post.title) && post.meta_title) ||
    `${post.title} | ${named ? 'Farmland Blog' : site.name}`
  const description = post.meta_description || post.excerpt
  const image = shareImage(post)
  return {
    title,
    description,
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
    alternates: { canonical: url, types: { 'application/rss+xml': `${site.url}/blog/rss.xml` } },
    openGraph: {
      type: 'article',
      url,
      siteName: site.name,
      locale: 'en_IN',
      title,
      description,
      images: [image],
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
      authors: [post.author_name || blog.defaultAuthor],
      ...(blogCategory(post.category) && { section: blogCategory(post.category).label }),
      ...(post.tags?.length && { tags: post.tags }),
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  }
}

export default async function Page({ params }) {
  const { slug } = await params
  const post = await getPublishedPost(slug)
  if (!post) notFound()
  const schemas = [
    blogPostingSchema(post, { image: shareImage(post).url, categoryLabel: blogCategory(post.category)?.label, defaultAuthor: blog.defaultAuthor }),
    blogFaqSchema(post.faqs),
    blogBreadcrumbSchema(post),
  ].filter(Boolean)
  return (
    <>
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(schema) }} />
      ))}
      <BlogPost post={post} />
    </>
  )
}
