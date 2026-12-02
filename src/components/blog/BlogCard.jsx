import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import Image from 'next/image'
import { Clock } from 'lucide-react'
import { BlogCoverPanel } from './BlogCoverPanel.jsx'
import { blogCategory } from '../../data/config.js'
import { formatPostDate } from '../../lib/format.js'

/**
 * A post in the /blog grid: cover (or the category panel), category, title, excerpt, date · read time.
 * The whole card is one link. `featured` = the large card at the top of /blog (cover beside the text).
 */
export function BlogCard({ post, featured = false }) {
  const cat = blogCategory(post.category)
  return (
    <article className="blog-card" data-featured={featured || undefined}>
      <Link href={`/blog/${post.slug}`} className="blog-card-link">
        <div className="blog-card-cover">
          {post.cover_image_url ? (
            <Image
              src={post.cover_image_url}
              alt={post.cover_image_alt || ''}
              fill
              sizes={featured ? '(min-width: 1024px) 55vw, 100vw' : '(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw'}
              priority={featured}
              className="blog-card-image"
            />
          ) : (
            <BlogCoverPanel category={post.category} size={featured ? 'featured' : 'card'} />
          )}
        </div>
        <div className="blog-card-body">
          {cat && (
            <span className="blog-category-label" style={{ '--blog-category-color': cat.color }}>
              {cat.label}
            </span>
          )}
          {featured ? <h2 className="blog-card-title">{post.title}</h2> : <h3 className="blog-card-title">{post.title}</h3>}
          {post.excerpt && <p className="blog-card-excerpt">{post.excerpt}</p>}
          <p className="blog-card-meta">
            <time dateTime={post.published_at}>{formatPostDate(post.published_at)}</time>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" /> {post.read_minutes} min read
            </span>
          </p>
        </div>
      </Link>
    </article>
  )
}
