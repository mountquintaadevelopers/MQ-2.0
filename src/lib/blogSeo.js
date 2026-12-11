import { blog, pages } from '../data/config.js'

/**
 * The blog editor's rules, shared by the editor (browser) and the save actions (server, lib/blogActions.js):
 * block types, word count and read time, the address (slug) rules, the SEO checklist (it only warns) and
 * the few essentials that block publishing. No React here.
 */

export const BLOCK_TYPES = ['intro', 'h2', 'h3', 'paragraph', 'answer', 'list', 'table', 'tip', 'warning', 'image', 'quote', 'services', 'cta']

/** A fresh block of a type, as the "+ ADD" toolbar creates it. */
export function newBlock(type) {
  switch (type) {
    case 'list':
      return { type, items: [''], ordered: false }
    case 'table':
      return { type, headers: ['', ''], rows: [['', '']] }
    case 'image':
      return { type, src: '', alt: '', caption: '', credit: '' }
    case 'services':
      return { type, items: [{ slug: '', name: '', reason: '' }] }
    case 'cta':
      return { type, text: '', buttonText: 'Book a site visit', buttonLink: '/contact' }
    default:
      return { type, text: '' }
  }
}

/** The site's own pages, for the Link dialog's quick picks and the "Site pages" block. */
export const SITE_PAGES = Object.entries(pages)
  .filter(([path]) => !['/privacy-policy', '/terms'].includes(path))
  .map(([path, page]) => ({ path, label: page.crumb || 'Home' }))

/* ── Words and read time ── */

const stripMarks = (text) =>
  String(text || '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')

/** Every word a reader sees in the article (blocks only - not the FAQs). */
export function blockText(blocks = []) {
  return blocks
    .flatMap((b) => {
      if (!b) return []
      if (b.type === 'list') return b.items || []
      if (b.type === 'table') return [...(b.headers || []), ...(b.rows || []).flat()]
      if (b.type === 'image') return [b.caption]
      if (b.type === 'services') return (b.items || []).flatMap((i) => [i.name, i.reason])
      if (b.type === 'cta') return [b.text, b.buttonText]
      return [b.text]
    })
    .map(stripMarks)
    .join(' ')
}

export const countWords = (blocks) => (blockText(blocks).match(/[\p{L}\p{N}’'-]+/gu) || []).length

/** About 200 words a minute, at least 1. */
export const readMinutes = (words) => Math.max(1, Math.round(words / 200))

/* ── The address (slug) ── */

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
/** Addresses the site keeps for itself under /blog/ (feeds, future listing pages…). */
export const RESERVED_SLUGS = ['rss', 'feed', 'sitemap', 'page', 'category', 'tag', 'tags', 'search', 'author', 'preview', 'new', 'archive', 'drafts']

/** "How to Buy Farmland – 2026!" → "how-to-buy-farmland-2026". */
export const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '')

/** What's wrong with an address, or null when it's fine. */
export function slugProblem(slug) {
  if (!slug) return 'Add an address (slug).'
  if (!SLUG_PATTERN.test(slug)) return 'Use lower-case letters, numbers and single hyphens only (e.g. buying-farmland-near-hosur).'
  if (slug.length > 120) return 'Keep the address under 120 characters.'
  if (RESERVED_SLUGS.includes(slug)) return 'This address is kept for the website itself – choose another.'
  return null
}

/* ── What the post shows to Google ── */

export const effectiveMetaTitle = (post) => (post.meta_title || '').trim() || (post.title || '').trim()
export const effectiveMetaDescription = (post) => (post.meta_description || '').trim() || (post.excerpt || '').trim()

/* ── Publishing essentials (the only things that block "Publish") ── */

export function publishProblems(post) {
  const missing = []
  if (!post.title?.trim()) missing.push('a title')
  if (slugProblem(post.slug)) missing.push('an address (slug)')
  if (!post.excerpt?.trim()) missing.push('an excerpt')
  if (!blog.categories.some((c) => c.value === post.category)) missing.push('a category')
  if (post.cover_image_url && !post.cover_image_alt?.trim()) missing.push('alt text on the cover image')
  return missing
}

export const publishBlockedMessage = (missing) => `Before publishing, add ${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`

/* ── The SEO checklist (warnings only) ── */

const has = (haystack, needle) => !!needle && String(haystack || '').toLowerCase().includes(needle.toLowerCase())

export function seoChecks(post) {
  const keyword = (post.main_keyword || '').trim()
  const blocks = post.content || []
  const firstText = blocks.find((b) => b?.type === 'intro' || b?.type === 'paragraph')?.text || ''
  const metaTitle = effectiveMetaTitle(post)
  const metaDescription = effectiveMetaDescription(post)
  const images = blocks.filter((b) => b?.type === 'image' && b.src)
  const internalLink =
    blocks.some((b) => /\]\(\/(?!\/)/.test(JSON.stringify(b))) || blocks.some((b) => b?.type === 'services' && b.items?.some((i) => i.slug))
  const faqs = (post.faqs || []).filter((f) => f.question?.trim() && f.answer?.trim())

  return [
    { key: 'keyword', label: 'Main keyword set', done: !!keyword },
    { key: 'keyword-title', label: 'Keyword in the title', done: has(post.title, keyword) },
    { key: 'keyword-meta', label: 'Keyword in the meta description', done: has(metaDescription, keyword) },
    { key: 'keyword-first', label: 'Keyword in the first paragraph', done: has(stripMarks(firstText), keyword) },
    { key: 'keyword-slug', label: 'Keyword in the address', done: !!keyword && (post.slug || '').includes(slugify(keyword)) },
    { key: 'meta-title', label: `Meta title 30–60 characters (now ${metaTitle.length})`, done: metaTitle.length >= 30 && metaTitle.length <= 60 },
    {
      key: 'meta-description',
      label: `Meta description 120–160 characters (now ${metaDescription.length})`,
      done: metaDescription.length >= 120 && metaDescription.length <= 160,
    },
    { key: 'h2', label: 'At least one H2 heading', done: blocks.some((b) => b?.type === 'h2' && b.text?.trim()) },
    { key: 'words', label: 'At least 600 words', done: countWords(blocks) >= 600 },
    { key: 'alt', label: 'Every image has alt text', done: images.every((b) => b.alt?.trim()) && (!post.cover_image_url || !!post.cover_image_alt?.trim()) },
    { key: 'internal-link', label: 'A link to another page on the site', done: internalLink },
    { key: 'faqs', label: 'At least 3 FAQs', done: faqs.length >= 3 },
    { key: 'cta', label: 'A CTA block', done: blocks.some((b) => b?.type === 'cta') },
    { key: 'cover', label: 'A cover image', done: !!post.cover_image_url },
  ]
}

/** 'green' (80%+), 'amber' (50%+) or 'red'. */
export const scoreTone = (done, total) => (done / total >= 0.8 ? 'green' : done / total >= 0.5 ? 'amber' : 'red')

/* ── Status for lists and pills ── */

/** 'draft' | 'scheduled' | 'published' (a published post whose time hasn't come yet is "scheduled"). */
export const displayStatus = (post, now = Date.now()) =>
  post.status !== 'published' ? 'draft' : new Date(post.published_at).getTime() > now ? 'scheduled' : 'published'

export const STATUS_LABELS = { draft: 'Draft', scheduled: 'Scheduled', published: 'Published' }

/* ── "Also published on" (010_blog_syndication.sql): copies of the post on other platforms ── */

/** The platforms, and the web addresses that identify each (a pasted link picks its platform by itself). */
export const SYNDICATION_PLATFORMS = [
  { value: 'quora', label: 'Quora', hosts: ['quora.com'] },
  { value: 'medium', label: 'Medium', hosts: ['medium.com'] },
  { value: 'substack', label: 'Substack', hosts: ['substack.com'] },
  { value: 'blogger', label: 'Blogger', hosts: ['blogger.com', 'blogspot.com'] },
  { value: 'linkedin', label: 'LinkedIn', hosts: ['linkedin.com', 'lnkd.in'] },
  { value: 'wordpress', label: 'WordPress', hosts: ['wordpress.com'] },
  { value: 'other', label: 'Other', hosts: [] },
]
export const MAX_SYNDICATION_LINKS = 12

export const syndicationLabel = (platform) => SYNDICATION_PLATFORMS.find((p) => p.value === platform)?.label || 'Other'

/** A secure web address (https://…, with a real host), or null. */
export function syndicationUrl(value) {
  try {
    const url = new URL(String(value || '').trim())
    return url.protocol === 'https:' && url.hostname.includes('.') ? url.href : null
  } catch {
    return null
  }
}

/** The platform a link belongs to, from its address ("https://xyz.medium.com/…" → 'medium'); 'other' if unknown. */
export function detectPlatform(value) {
  const href = syndicationUrl(value)
  if (!href) return null
  const host = new URL(href).hostname.replace(/^www\./, '')
  return SYNDICATION_PLATFORMS.find((p) => p.hosts.some((h) => host === h || host.endsWith(`.${h}`)))?.value || 'other'
}

/** Cleaned list: valid https links only, known platforms, no duplicates, at most MAX_SYNDICATION_LINKS. */
export function cleanSyndication(list) {
  const seen = new Set()
  return (Array.isArray(list) ? list : [])
    .map((item) => {
      const url = syndicationUrl(item?.url)
      if (!url || seen.has(url)) return null
      seen.add(url)
      const platform = SYNDICATION_PLATFORMS.some((p) => p.value === item?.platform) ? item.platform : detectPlatform(url)
      return { platform, url }
    })
    .filter(Boolean)
    .slice(0, MAX_SYNDICATION_LINKS)
}

/* ── The Recycle bin ── */

/** Days a deleted post stays in the Recycle bin before the database removes it (009_blog_recycle_bin.sql). */
export const BIN_DAYS = 15

/** When a post in the bin will be deleted for good. */
export const purgeDate = (deletedAt) => new Date(new Date(deletedAt).getTime() + BIN_DAYS * 24 * 60 * 60 * 1000)
