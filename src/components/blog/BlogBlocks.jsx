import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { unwrittenBlocks } from '../../lib/blogTemplates.js'
import { MERGED } from '../../data/pseo/merged.js'

/**
 * A post content (blog_posts.content - an array of blocks) as the website shows it. Used by the public
 * post page and the editor's preview, so both look exactly the same.
 *
 *   intro { text } · h2 { text } · h3 { text } · paragraph { text } · quote { text } · answer { text }
 *   list { items[], ordered? } · table { headers[], rows[][] } · tip { text } · warning { text }
 *   image { src, alt, caption?, credit? } · services { items: [{ slug, name, reason }] } (site pages)
 *   cta { text, buttonText, buttonLink }
 *
 * Text is never HTML: **bold** and [link text](address) are the only formatting, turned into elements
 * here (so a post can't inject code). Addresses: "/…" stays on the site, "https://…" opens in a new tab,
 * anything else shows as plain text.
 */

/** A link address the blog accepts: a site page ("/…") or a secure website ("https://…"); otherwise null.
 *  A site page that was folded into another (pseo/merged.js) links straight to the page that took it in - the
 *  posts in the database keep the old address, and a link through a redirect is a wasted step for Google. */
export function safeHref(href) {
  const h = String(href || '').trim()
  if (/^\/(?!\/)[^\s]*$/.test(h)) {
    const [, path, rest] = h.match(/^([^?#]*)(.*)$/)
    const to = MERGED[path.replace(/\/$/, '')]
    return to ? to + rest : h
  }
  if (/^https:\/\/[^\s]+$/i.test(h)) return h
  return null
}

/** Text without the formatting marks (for heading anchors, word counts, meta). */
export const plainText = (text) =>
  String(text || '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')

/** **bold** and [text](address) → elements. */
export function InlineText({ text }) {
  const source = String(text || '')
  const parts = []
  const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0
  let match
  while ((match = pattern.exec(source))) {
    if (match.index > last) parts.push(source.slice(last, match.index))
    const key = match.index
    if (match[1] != null) {
      parts.push(
        <strong key={key}>
          <InlineText text={match[1]} />
        </strong>
      )
    } else {
      const href = safeHref(match[3])
      if (!href) parts.push(match[2])
      else if (href.startsWith('/'))
        parts.push(
          <Link key={key} href={href}>
            {match[2]}
          </Link>
        )
      else
        parts.push(
          <a key={key} href={href} target="_blank" rel="noopener noreferrer">
            {match[2]}
          </a>
        )
    }
    last = pattern.lastIndex
  }
  parts.push(source.slice(last))
  return <>{parts}</>
}

/** One anchor per H2 / H3, unique within the post ("why-krishnagiri", "why-krishnagiri-2"…). */
export function headingIds(blocks = []) {
  const used = new Map()
  return blocks.map((block) => {
    if (block?.type !== 'h2' && block?.type !== 'h3') return null
    const base =
      plainText(block.text)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'section'
    const n = (used.get(base) || 0) + 1
    used.set(base, n)
    return n === 1 ? base : `${base}-${n}`
  })
}

// A contents list written into a post ("In this article" + a list of its headings) isn't shown on the site:
// the heading and the list right after it are skipped. (Posts keep it in the editor - nothing is deleted.)
const CONTENTS_HEADING = /^(in this (article|post|blog|page|guide)|table of contents|contents|what('s| is) (inside|in this (article|post)))\s*:?$/i
const isContentsHeading = (block) => (block?.type === 'h2' || block?.type === 'h3') && CONTENTS_HEADING.test(plainText(block.text).trim())

/** The blocks the site leaves out: a written-in contents heading and the list that follows it, and anything left empty. */
function hiddenBlocks(blocks) {
  const hidden = unwrittenBlocks(blocks)
  blocks.forEach((block, i) => {
    if (!isContentsHeading(block)) return
    hidden.add(i)
    if (blocks[i + 1]?.type === 'list') hidden.add(i + 1)
  })
  return hidden
}

// next/image only for the site's own files and the blog's Supabase folder (allowed in next.config.mjs);
// any other address (e.g. pasted from a template) is shown with a plain <img>
const SUPABASE_IMAGES = `${process.env.NEXT_PUBLIC_SUPABASE_URL || ''}/storage/v1/object/public/blog-images/`
export const isOptimisable = (src) => !!src && ((src.startsWith('/') && !src.startsWith('//')) || src.startsWith(SUPABASE_IMAGES))

function BlogImage({ block }) {
  if (!block.src) return null
  return (
    <figure className="blog-figure">
      {isOptimisable(block.src) ? (
        <Image src={block.src} alt={block.alt || ''} width={1600} height={1000} sizes="(min-width: 48rem) 44rem, 100vw" className="blog-figure-image" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={block.src} alt={block.alt || ''} loading="lazy" decoding="async" className="blog-figure-image" />
      )}
      {(block.caption || block.credit) && (
        <figcaption>
          {block.caption && <InlineText text={block.caption} />}
          {block.credit && <span className="blog-figure-credit">Photo: {block.credit}</span>}
        </figcaption>
      )}
    </figure>
  )
}

function Block({ block, id }) {
  switch (block?.type) {
    case 'intro':
      return (
        <p className="blog-intro">
          <InlineText text={block.text} />
        </p>
      )
    case 'h2':
      return (
        <h2 id={id} className="blog-h2">
          <InlineText text={block.text} />
        </h2>
      )
    case 'h3':
      return (
        <h3 id={id} className="blog-h3">
          <InlineText text={block.text} />
        </h3>
      )
    case 'paragraph':
      return (
        <p className="blog-paragraph">
          <InlineText text={block.text} />
        </p>
      )
    case 'answer':
      // the quick answer: the whole post in a couple of sentences
      return (
        <aside className="blog-quick-answer">
          <p>
            <strong>In short:</strong> <InlineText text={block.text} />
          </p>
        </aside>
      )
    case 'quote':
      return (
        <blockquote className="blog-quote">
          <p>
            <InlineText text={block.text} />
          </p>
        </blockquote>
      )
    case 'list': {
      const items = (block.items || []).filter((item) => String(item).trim())
      if (!items.length) return null
      const List = block.ordered ? 'ol' : 'ul'
      return (
        <List className="blog-list" data-ordered={block.ordered || undefined}>
          {items.map((item, i) => (
            <li key={i}>
              <InlineText text={item} />
            </li>
          ))}
        </List>
      )
    }
    case 'table':
      return (
        <div className="blog-table-wrap">
          <table className="blog-table">
            {block.headers?.some((h) => String(h).trim()) && (
              <thead>
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i} scope="col">
                      <InlineText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {(block.rows || []).map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>
                      <InlineText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'tip':
    case 'warning':
      return (
        <aside className="blog-callout" data-tone={block.type}>
          <span className="blog-callout-icon" aria-hidden="true">
            {block.type === 'tip' ? '💡' : '⚠️'}
          </span>
          <p>
            <span className="sr-only">{block.type === 'tip' ? 'Tip: ' : 'Warning: '}</span>
            <InlineText text={block.text} />
          </p>
        </aside>
      )
    case 'image':
      return <BlogImage block={block} />
    case 'services': {
      // "Site pages": cards linking to the site's own pages, each with why it fits
      const items = (block.items || []).filter((item) => safeHref(item.slug)?.startsWith('/'))
      if (!items.length) return null
      return (
        <div className="blog-site-pages">
          {items.map((item, i) => (
            <Link key={i} href={safeHref(item.slug)} className="blog-site-page-card">
              <span className="blog-site-page-name">
                {item.name} <ArrowRight className="size-4" aria-hidden="true" />
              </span>
              {item.reason && <span className="blog-site-page-reason">{item.reason}</span>}
            </Link>
          ))}
        </div>
      )
    }
    case 'cta': {
      const href = safeHref(block.buttonLink)
      return (
        <aside className="blog-cta">
          <p className="blog-cta-text">
            <InlineText text={block.text} />
          </p>
          {href && block.buttonText && (
            <Button {...(href.startsWith('/') ? { to: href } : { href })} variant="olive" className="blog-cta-button">
              {block.buttonText}
            </Button>
          )}
        </aside>
      )
    }
    default:
      return null
  }
}

/** splitAt + between: something shown between two blocks (LLM Structure's FAQs, before its last section). */
export function BlogBlocks({ blocks = [], splitAt = -1, between = null }) {
  const ids = headingIds(blocks)
  const hidden = hiddenBlocks(blocks)
  const shown = blocks.map((block, i) => (hidden.has(i) ? null : <Block key={i} block={block} id={ids[i]} />))
  if (splitAt < 0) return <div className="blog-content">{shown}</div>
  return (
    <>
      <div className="blog-content">{shown.slice(0, splitAt)}</div>
      {between}
      <div className="blog-content">{shown.slice(splitAt)}</div>
    </>
  )
}
