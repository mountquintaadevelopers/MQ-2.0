import { createClient } from '@supabase/supabase-js'

/**
 * Reading the blog for the public pages (app/(site)/blog/…), on the server, as a signed-out visitor:
 * the database only returns posts that are published AND whose publish time has come - drafts and
 * scheduled posts never leave the database. No cookies are read, so the pages stay cached (refreshed
 * every few minutes, and at once when a post is published or changed - blog Step 2).
 * Without Supabase keys, or before the blog table exists, everything is simply empty.
 *
 *   const posts = await getPublishedPosts()        // newest first, list fields only
 *   const post = await getPublishedPost('my-slug')  // every field, or null
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

const LIST_FIELDS =
  'id, slug, title, excerpt, category, tags, featured, author_name, cover_image_url, cover_image_alt, published_at, updated_at, read_minutes'

const client = () =>
  SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } }) : null

export async function getPublishedPosts() {
  const supabase = client()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('blog_posts')
    .select(LIST_FIELDS)
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
  if (error) {
    console.warn('[blog] could not read posts:', error.message)
    return []
  }
  return data
}

export async function getPublishedPost(slug) {
  const supabase = client()
  if (!supabase || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || '')) return null
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .maybeSingle()
  if (error) console.warn('[blog] could not read post:', error.message)
  return data || null
}

/** "Updated" is shown only when the post was changed a day or more after it went live. */
export const wasUpdatedLater = (post) =>
  !!post.updated_at && !!post.published_at && new Date(post.updated_at) - new Date(post.published_at) > 24 * 60 * 60 * 1000
