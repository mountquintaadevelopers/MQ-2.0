'use server'

import { revalidatePath } from 'next/cache'
import { createSupabaseServer, getSessionProfile, isBlogWriterRole } from './supabaseServer.js'
import { isTemplate, templateStart } from './blogTemplates.js'
import { BLOCK_TYPES, cleanSyndication, countWords, publishBlockedMessage, publishProblems, readMinutes, slugProblem } from './blogSeo.js'

/**
 * The blog editor's server actions (views/DashboardBlogs.jsx, views/BlogEditor.jsx). They run as the signed-in
 * person, so the database's rules apply too (only SEO writers may write). Every save is checked here again:
 *  • the address (slug): format, addresses the site keeps, and "already used by another post" (with a free
 *    suggestion: -2, -3…); a live post's address never changes;
 *  • "someone else saved since you opened it": the save only goes through if the post's updated_at is
 *    still the one the editor loaded (else { error: 'conflict' });
 *  • publishing needs the essentials (title, address, excerpt, category, cover alt text).
 * Text is cleaned (known block types only, length limits, links only "/…" or "https://…").
 * Publishing, updating, unpublishing, deleting (to the Recycle bin) and restoring refresh the cached /blog pages at once.
 *
 *   savePost(id, post, { mode, expectedUpdatedAt, publishAt })
 *     mode: 'draft' (autosave / Save draft) · 'publish' · 'schedule' · 'update' (a live post) · 'unpublish'
 *     → { ok: true, post } | { ok: false, error, message?, suggestion? }
 */

async function writerClient() {
  const { profile } = await getSessionProfile()
  if (!isBlogWriterRole(profile?.role)) return null
  return createSupabaseServer()
}

const randomSuffix = () => Math.random().toString(36).slice(2, 8)

/* ── Cleaning what the editor sends ── */

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '')
const safeUrl = (v) => {
  const s = str(v, 1000).trim()
  return /^\/(?!\/)[^\s]*$/.test(s) || /^https:\/\/[^\s]+$/i.test(s) ? s : ''
}

/** A block as it's saved: its own fields, plus the template's hint for the editor (if it has one). */
function cleanBlock(b) {
  if (!b || !BLOCK_TYPES.includes(b.type)) return null
  const hint = str(b.hint, 400)
  return { ...cleanFields(b), ...(hint && { hint }) }
}

function cleanFields(b) {
  switch (b.type) {
    case 'list':
      return { type: 'list', items: (Array.isArray(b.items) ? b.items : []).slice(0, 100).map((i) => str(i, 2000)), ordered: !!b.ordered }
    case 'table': {
      const headers = (Array.isArray(b.headers) ? b.headers : []).slice(0, 12).map((h) => str(h, 300))
      const rows = (Array.isArray(b.rows) ? b.rows : []).slice(0, 100).map((r) => (Array.isArray(r) ? r : []).slice(0, 12).map((c) => str(c, 1000)))
      return { type: 'table', headers, rows }
    }
    case 'image':
      return { type: 'image', src: safeUrl(b.src), alt: str(b.alt, 300), caption: str(b.caption, 500), credit: str(b.credit, 200) }
    case 'services':
      return {
        type: 'services',
        items: (Array.isArray(b.items) ? b.items : []).slice(0, 12).map((i) => ({
          slug: safeUrl(i?.slug).startsWith('/') ? safeUrl(i.slug) : '',
          name: str(i?.name, 120),
          reason: str(i?.reason, 300),
        })),
      }
    case 'cta':
      return { type: 'cta', text: str(b.text, 1000), buttonText: str(b.buttonText, 60), buttonLink: safeUrl(b.buttonLink) }
    default:
      return { type: b.type, text: str(b.text, 10000) }
  }
}

function cleanPost(post) {
  const content = (Array.isArray(post.content) ? post.content : []).slice(0, 400).map(cleanBlock).filter(Boolean)
  const faqs = (Array.isArray(post.faqs) ? post.faqs : [])
    .slice(0, 30)
    .map((f) => ({ question: str(f?.question, 300), answer: str(f?.answer, 3000) }))
  const tags = [...new Set((Array.isArray(post.tags) ? post.tags : []).map((t) => str(t, 40).trim()).filter(Boolean))].slice(0, 20)
  const cover = safeUrl(post.cover_image_url)
  return {
    slug: str(post.slug, 120).trim(),
    title: str(post.title, 200),
    excerpt: str(post.excerpt, 400),
    category: str(post.category, 60) || null,
    tags,
    featured: !!post.featured,
    author_name: str(post.author_name, 80).trim() || 'Mount Quintaa Team',
    cover_image_url: cover || null,
    cover_image_alt: cover ? str(post.cover_image_alt, 300) : null,
    meta_title: str(post.meta_title, 200) || null,
    meta_description: str(post.meta_description, 400) || null,
    main_keyword: str(post.main_keyword, 100) || null,
    content,
    faqs,
    read_minutes: readMinutes(countWords(content)),
    // "Also published on": https links only, known platforms (lib/blogSeo.js)
    syndication: cleanSyndication(post.syndication),
  }
}

/* ── The address ── */

/** A free address based on `base`: base, base-2, base-3… */
async function freeSlug(supabase, base, ownId) {
  const { data } = await supabase.from('blog_posts').select('id, slug').like('slug', `${base}%`)
  const taken = new Set((data || []).filter((p) => p.id !== ownId).map((p) => p.slug))
  if (!taken.has(base)) return base
  for (let n = 2; n < 500; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`
  return `${base}-${randomSuffix()}`
}

async function slugTaken(supabase, slug, ownId) {
  const { data } = await supabase.from('blog_posts').select('id').eq('slug', slug).neq('id', ownId).limit(1)
  return !!data?.length
}

function refreshPages(...slugs) {
  revalidatePath('/blog')
  revalidatePath('/blog/rss.xml')
  revalidatePath('/sitemap.xml')
  for (const slug of new Set(slugs.filter(Boolean))) {
    revalidatePath(`/blog/${slug}`)
    revalidatePath(`/blog/${slug}/share-image`)
  }
}

const RETURN_FIELDS = '*'

/* ── Actions ── */

/** "New post": a draft named draft-<random> with the template's sections in it, returned so the editor can open it. */
export async function createDraft(template = 'standard') {
  const supabase = await writerClient()
  if (!supabase) return { ok: false, error: 'forbidden', message: 'Only SEO writers can write posts.' }
  if (!isTemplate(template)) return { ok: false, error: 'template', message: 'Choose a template.' }
  const start = templateStart(template) // null = a blank (standard) post
  const { data, error } = await supabase
    .from('blog_posts')
    .insert({ slug: `draft-${randomSuffix()}`, ...(start && { template, ...start }) })
    .select('id')
    .single()
  if (error?.code === 'PGRST204' && /template/.test(error.message || '')) {
    return { ok: false, error: 'failed', message: 'This template needs supabase/migrations/011_blog_template.sql to be run in Supabase first.' }
  }
  if (error) return { ok: false, error: 'failed', message: error.message }
  return { ok: true, id: data.id }
}

export async function savePost(id, input, { mode = 'draft', expectedUpdatedAt, publishAt } = {}) {
  const supabase = await writerClient()
  if (!supabase) return { ok: false, error: 'forbidden', message: 'Only SEO writers can edit posts.' }

  const { data: current } = await supabase.from('blog_posts').select('id, slug, status, published_at, updated_at, deleted_at').eq('id', id).maybeSingle()
  if (!current) return { ok: false, error: 'missing', message: 'This post no longer exists.' }
  if (current.deleted_at) return { ok: false, error: 'in-bin', message: 'This post is in the Recycle bin – restore it first.' }
  if (expectedUpdatedAt && current.updated_at !== expectedUpdatedAt) {
    return { ok: false, error: 'conflict', message: 'Someone else updated this post. Reload to see their changes.' }
  }

  const post = cleanPost(input)
  const live = current.status === 'published'
  let slugMessage = null
  let suggestion = null

  // The address: locked once live; otherwise checked (a draft still saves, keeping its old address)
  if (live) post.slug = current.slug
  else {
    const problem = slugProblem(post.slug)
    if (problem) slugMessage = problem
    else if (await slugTaken(supabase, post.slug, id)) {
      slugMessage = 'Another post already uses this address – change the slug.'
      suggestion = await freeSlug(supabase, post.slug, id)
    }
    if (slugMessage) {
      if (mode !== 'draft') return { ok: false, error: 'slug', message: slugMessage, suggestion }
      post.slug = current.slug
    }
  }

  // Status and publish time for each action
  if (mode === 'publish' || mode === 'schedule') {
    const missing = publishProblems(post)
    if (missing.length) return { ok: false, error: 'incomplete', message: publishBlockedMessage(missing) }
    post.status = 'published'
    if (mode === 'publish') post.published_at = new Date().toISOString()
    else {
      const at = new Date(publishAt)
      if (Number.isNaN(at.getTime()) || at.getTime() <= Date.now()) {
        return { ok: false, error: 'schedule', message: 'Choose a date and time in the future.' }
      }
      post.published_at = at.toISOString()
    }
  } else if (mode === 'update') {
    if (!live) return { ok: false, error: 'not-live', message: 'This post isn’t live – use Publish.' }
    const missing = publishProblems(post)
    if (missing.length) return { ok: false, error: 'incomplete', message: publishBlockedMessage(missing) }
    const at = publishAt ? new Date(publishAt) : null
    if (at && !Number.isNaN(at.getTime())) post.published_at = at.toISOString()
  } else if (mode === 'unpublish') {
    post.status = 'draft'
    post.published_at = null
  } else if (live) {
    // a live post changes on the site only through "Update"
    return { ok: false, error: 'live', message: 'This post is live – click Update to change it on the website.' }
  }

  // Save only if nobody saved in between (the same updated_at as when the editor loaded it)
  const write = (fields) =>
    supabase.from('blog_posts').update(fields).eq('id', id).eq('updated_at', current.updated_at).select(RETURN_FIELDS).maybeSingle()
  let { data: saved, error } = await write(post)
  // before supabase/migrations/010 has run there is no syndication column: save everything else
  if (error?.code === 'PGRST204' && /syndication/.test(error.message || '')) {
    const { syndication: _notYet, ...rest } = post
    ;({ data: saved, error } = await write(rest))
  }
  if (error) {
    if (error.code === '23505') {
      return { ok: false, error: 'slug', message: 'Another post already uses this address – change the slug.', suggestion: await freeSlug(supabase, post.slug, id) }
    }
    return { ok: false, error: 'failed', message: error.message }
  }
  if (!saved) return { ok: false, error: 'conflict', message: 'Someone else updated this post. Reload to see their changes.' }

  if (mode !== 'draft') refreshPages(saved.slug, current.slug)
  return { ok: true, post: saved, slugMessage, suggestion }
}

/* ── The Recycle bin (supabase/migrations/009_blog_recycle_bin.sql) ──
   "Delete" moves a post to the bin: off the website at once, restorable, and deleted for good by the database
   15 days later (BIN_DAYS in lib/blogSeo.js). A post keeps its address (slug) while it's in the bin. */

/** "Delete": move the post to the Recycle bin. */
export async function deletePost(id) {
  const { profile } = await getSessionProfile()
  const supabase = await writerClient()
  if (!supabase) return { ok: false, error: 'forbidden' }
  const { data, error } = await supabase
    .from('blog_posts')
    .update({ deleted_at: new Date().toISOString(), deleted_by: profile.id })
    .eq('id', id)
    .is('deleted_at', null)
    .select('slug, status')
    .maybeSingle()
  if (error) return { ok: false, error: 'failed', message: error.message }
  if (data?.status === 'published') refreshPages(data.slug)
  return { ok: true }
}

/** Take a post out of the Recycle bin - exactly as it was (a live post is back on the website). */
export async function restorePost(id) {
  const supabase = await writerClient()
  if (!supabase) return { ok: false, error: 'forbidden' }
  const { data, error } = await supabase
    .from('blog_posts')
    .update({ deleted_at: null, deleted_by: null })
    .eq('id', id)
    .not('deleted_at', 'is', null)
    .select('slug, status, published_at')
    .maybeSingle()
  if (error) return { ok: false, error: 'failed', message: error.message }
  if (!data) return { ok: false, error: 'missing', message: 'This post is no longer in the Recycle bin.' }
  const live = data.status === 'published' && new Date(data.published_at).getTime() <= Date.now()
  if (data.status === 'published') refreshPages(data.slug)
  return { ok: true, live, slug: data.slug }
}

/** "Delete for good" - only for a post that's already in the Recycle bin. Can't be undone. */
export async function deletePostForever(id) {
  const supabase = await writerClient()
  if (!supabase) return { ok: false, error: 'forbidden' }
  const { error } = await supabase.from('blog_posts').delete().eq('id', id).not('deleted_at', 'is', null)
  if (error) return { ok: false, error: 'failed', message: error.message }
  return { ok: true }
}
