'use client'

import { useEffect, useMemo, useState } from 'react'
import { Newspaper } from 'lucide-react'
import { PageHero } from '../components/layout/PageHero.jsx'
import { BlogCard } from '../components/blog/BlogCard.jsx'
import { BlogFilters } from '../components/blog/BlogFilters.jsx'

/**
 * /blog - the newest featured post large at the top, then a grid of the rest, with category chips,
 * search and Newest / Oldest. `posts` come from the server already published and newest first
 * (lib/blogPosts.js); filtering happens here in the browser, so the whole list is in the page's HTML.
 * A search link like /blog?q=plots (the site's search schema) fills the search box.
 */
export function BlogIndex({ posts }) {
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')

  // ?q= from a search link (read after load, so the prerendered page shows every post)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q')
    if (q) setQuery(q.slice(0, 100))
  }, [])

  const featured = posts.find((p) => p.featured) || null
  const filtering = !!(category || query.trim() || sort !== 'newest')
  const categories = useMemo(() => new Set(posts.map((p) => p.category).filter(Boolean)), [posts])

  const list = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const shown = posts.filter((p) => {
      if (!filtering && featured && p.id === featured.id) return false // already shown large
      if (category && p.category !== category) return false
      const haystack = [p.title, p.excerpt, ...(p.tags || [])].join(' ').toLowerCase()
      return words.every((w) => haystack.includes(w))
    })
    return sort === 'oldest' ? [...shown].reverse() : shown
  }, [posts, featured, filtering, category, query, sort])

  const clear = () => {
    setCategory('')
    setQuery('')
    setSort('newest')
  }

  return (
    <>
      <PageHero
        path="/blog"
        eyebrow="Journal"
        title="Notes from the land"
        intro="Guides on buying farmland near Bangalore and Hosur, weekend homes and rental income."
      />
      <section className="section-pad bg-white" aria-label="Blog posts">
        <div className="container-luxe">
          {!posts.length ? (
            <div className="blog-empty">
              <Newspaper className="blog-empty-icon" aria-hidden="true" strokeWidth={1.25} />
              <h2 className="blog-empty-title">The first articles are on their way</h2>
              <p className="blog-empty-text">Check back soon for guides on farmland, weekend homes and life around Krishnagiri.</p>
            </div>
          ) : (
            <>
              {featured && !filtering && <BlogCard post={featured} featured />}
              <BlogFilters
                categories={categories}
                category={category}
                onCategory={setCategory}
                query={query}
                onQuery={setQuery}
                sort={sort}
                onSort={setSort}
              />
              {list.length ? (
                <div className="blog-grid">
                  {list.map((post) => (
                    <BlogCard key={post.id} post={post} />
                  ))}
                </div>
              ) : (
                <div className="blog-empty">
                  <h2 className="blog-empty-title">No posts match</h2>
                  <p className="blog-empty-text">Try another category or search.</p>
                  <button type="button" className="blog-text-button" onClick={clear}>
                    Show all posts
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
