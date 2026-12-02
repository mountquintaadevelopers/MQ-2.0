'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'

/**
 * The public site's links (use this, not next/link). Next.js normally fetches every page a visible link points
 * to - on Vercel's free plan each of those is a counted request, and a page with the 32 footer links made 60-140
 * of them per visit. Here nothing is fetched while links scroll past; the page is fetched the moment a visitor
 * points at, touches or tabs to a link - a split second before the click - so moving around still feels instant.
 * `prefetch` can still be passed to opt a link back in.
 */
export default function Link({ href, prefetch = false, onMouseEnter, onTouchStart, onFocus, ...props }) {
  const router = useRouter()
  const warm = () => {
    // only this site's own pages (not "tel:", "mailto:", other sites or bare "#section" links)
    if (prefetch === false && typeof href === 'string' && href.startsWith('/') && !href.startsWith('//')) router.prefetch(href)
  }
  return (
    <NextLink
      href={href}
      prefetch={prefetch}
      onMouseEnter={(e) => {
        warm()
        onMouseEnter?.(e)
      }}
      onTouchStart={(e) => {
        warm()
        onTouchStart?.(e)
      }}
      onFocus={(e) => {
        warm()
        onFocus?.(e)
      }}
      {...props}
    />
  )
}
