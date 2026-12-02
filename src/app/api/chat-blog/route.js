import { createClient } from '@supabase/supabase-js'

/**
 * /api/chat-blog - what the chat assistant may answer from the blog: every PUBLISHED post's title, summary,
 * keywords and FAQs (no full articles). The chat loads it once when it opens (context/ChatContext.jsx) and
 * lib/chatBlog.js matches questions against it - only when the bot's own topics have no answer.
 *
 * Read as a signed-out visitor with the publishable key, so the database's own rule applies: only posts that
 * are published and whose publish time has come ("Anyone reads live posts", supabase/migrations/005_blog.sql).
 * Refreshed every 5 minutes, like the blog itself. Without Supabase keys it is simply empty.
 */
export const revalidate = 3600 // an hour; saving a post in the dashboard refreshes it at once (blogActions.js revalidatePath)

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export async function GET() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return Response.json({ posts: [] })
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await supabase
    .from('blog_posts')
    .select('title, excerpt, tags, main_keyword, faqs')
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .limit(200)
  if (error) {
    console.warn('[chat-blog] could not read posts:', error.message)
    return Response.json({ posts: [] })
  }
  const posts = data.map((p) => ({
    title: text(p.title, 200),
    excerpt: text(p.excerpt, 400),
    keywords: [...(Array.isArray(p.tags) ? p.tags : []), p.main_keyword].filter((k) => typeof k === 'string' && k.trim()),
    faqs: (Array.isArray(p.faqs) ? p.faqs : [])
      .map((f) => ({ q: text(f?.question ?? f?.q, 300), a: text(f?.answer ?? f?.a, 1200) }))
      .filter((f) => f.q && f.a),
  }))
  return Response.json({ posts })
}
