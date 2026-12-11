import Image from 'next/image'
import { CalendarDays, Clock, RefreshCw, UserRound } from 'lucide-react'
import { BlogBlocks, isOptimisable } from '../components/blog/BlogBlocks.jsx'
import { BlogCoverPanel } from '../components/blog/BlogCoverPanel.jsx'
import { BlogFaqs } from '../components/blog/BlogFaqs.jsx'
import { BlogShare } from '../components/blog/BlogShare.jsx'
import { cleanSyndication } from '../lib/blogSeo.js'
import { faqsBefore } from '../lib/blogTemplates.js'
import { blog, blogCategory, site } from '../data/config.js'
import { formatPostDate } from '../lib/format.js'
import { wasUpdatedLater } from '../lib/blogPosts.js'

/**
 * One post (/blog/<slug>, and the editor's preview - the same component, so they look the same):
 *  • a rounded cover-photo hero just below the navbar (~60% of the screen) with the category, title,
 *    excerpt, author, date, "Updated" date and read time over it (no cover → the category's colour panel);
 *  • then the article across the page's full width - every block, the FAQs, then the tags and share
 *    buttons (no contents list or side card; styles/blog.css).
 * A server component: the article is plain HTML; only the FAQ accordion runs in the browser.
 */
export function BlogPost({ post }) {
  const cat = blogCategory(post.category)
  const cover = post.cover_image_url
  const faqs = <BlogFaqs faqs={post.faqs || []} />
  const faqsAt = faqsBefore(post) // LLM Structure: before its last section; every other post: at the end

  return (
    <article className="blog-post">
      <header className="blog-hero" style={{ '--blog-category-color': cat?.color || 'var(--color-forest)' }}>
        {cover ? (
          isOptimisable(cover) ? (
            <Image src={cover} alt={post.cover_image_alt || ''} fill priority sizes="100vw" className="blog-hero-image" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt={post.cover_image_alt || ''} className="blog-hero-image" />
          )
        ) : (
          <BlogCoverPanel category={post.category} size="hero" className="blog-hero-image" />
        )}
        <div className="blog-hero-shade" aria-hidden="true" />
        <div className="container-luxe blog-hero-content">
          {cat && <span className="blog-hero-category">{cat.label}</span>}
          <h1 className="blog-hero-title">{post.title}</h1>
          {post.excerpt && <p className="blog-hero-excerpt">{post.excerpt}</p>}
          <p className="blog-hero-meta">
            <span>
              <UserRound className="size-4" aria-hidden="true" /> {post.author_name || blog.defaultAuthor}
            </span>
            {post.published_at && (
              <span>
                <CalendarDays className="size-4" aria-hidden="true" /> <time dateTime={post.published_at}>{formatPostDate(post.published_at)}</time>
              </span>
            )}
            {wasUpdatedLater(post) && (
              <span>
                <RefreshCw className="size-4" aria-hidden="true" /> Updated <time dateTime={post.updated_at}>{formatPostDate(post.updated_at)}</time>
              </span>
            )}
            <span>
              <Clock className="size-4" aria-hidden="true" /> {post.read_minutes} min read
            </span>
          </p>
        </div>
      </header>

      <div className="container-luxe blog-layout">
        <BlogBlocks blocks={post.content || []} splitAt={faqsAt} between={faqs} />
        {faqsAt < 0 && faqs}
        <BlogShare url={`${site.url}/blog/${post.slug}`} title={post.title} tags={post.tags || []} alsoOn={cleanSyndication(post.syndication)} />
      </div>
    </article>
  )
}
