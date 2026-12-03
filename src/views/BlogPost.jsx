import Image from 'next/image'
import { CalendarDays, Clock, RefreshCw, UserRound } from 'lucide-react'
import { BlogBlocks, isOptimisable, tocItems } from '../components/blog/BlogBlocks.jsx'
import { BlogCoverPanel } from '../components/blog/BlogCoverPanel.jsx'
import { BlogToc } from '../components/blog/BlogToc.jsx'
import { BlogFaqs } from '../components/blog/BlogFaqs.jsx'
import { BlogEnquiryCard } from '../components/blog/BlogEnquiryCard.jsx'
import { BlogShare } from '../components/blog/BlogShare.jsx'
import { cleanSyndication } from '../lib/blogSeo.js'
import { blog, blogCategory, site } from '../data/config.js'
import { formatPostDate } from '../lib/format.js'
import { wasUpdatedLater } from '../lib/blogPosts.js'

/**
 * One post (/blog/<slug>, and the editor's preview - the same component, so they look the same):
 *  • an edge-to-edge cover hero (~65% of the screen) with the category, title, excerpt, author, date,
 *    "Updated" date and read time over it (no cover → the category's colour panel);
 *  • then: table of contents | the article (~760px) | a sticky enquiry card on wide screens; article +
 *    card on laptops; one column on phones with the card after the article (styles/blog.css);
 *  • every block, then the FAQs, then the tags and share buttons.
 * A server component: the article is plain HTML; only the FAQ accordion and the form run in the browser.
 * preview: the editor's preview (the enquiry form is shown but can't be sent).
 */
export function BlogPost({ post, preview = false }) {
  const cat = blogCategory(post.category)
  const toc = tocItems(post.content)
  const hasToc = toc.length >= 3
  const cover = post.cover_image_url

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

      <div className="container-luxe blog-layout" data-has-toc={hasToc || undefined}>
        {hasToc && (
          <div className="blog-layout-toc">
            <BlogToc items={toc} />
          </div>
        )}
        <div className="blog-layout-article">
          <BlogBlocks blocks={post.content || []} />
          <BlogFaqs faqs={post.faqs || []} />
          <BlogShare url={`${site.url}/blog/${post.slug}`} title={post.title} tags={post.tags || []} alsoOn={cleanSyndication(post.syndication)} />
        </div>
        <div className="blog-layout-aside">
          <BlogEnquiryCard preview={preview} />
        </div>
      </div>
    </article>
  )
}
