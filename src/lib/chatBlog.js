/**
 * Answers from the blog (posts come from /api/chat-blog - published ones only). Used by lib/chatBrain.js
 * when its own topics have no answer - or only a weak one and a blog FAQ fits the question clearly
 * (2+ of its words). A strong built-in answer (price, plots, location…) always wins.
 *
 *   1. a post's FAQ that asks the same thing  → that FAQ's answer
 *   2. otherwise a post whose title / tags / main keyword fit the question → that post's summary (excerpt)
 *   3. otherwise null - the bot says it isn't sure, as before
 *
 * No links to the article (on purpose). Keyword overlap only - it never writes a new answer.
 */

// words that carry no meaning for matching
const STOP = new Set(
  `a an the is are was were be been am i me my we our you your it its this that these those of in on at to for from by with
  about as and or but if so do does did can could will would should shall may might must have has had what which who whom
  whose when where why how there here any some all much many more most very just also than then too please tell know want
  need get give us them they he she his her ok okay hi hello pls plz mount quintaa mq`.split(/\s+/),
)

const words = (s = '') =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9₹ ]+/g, ' ')
    .split(' ')
    .filter((w) => w.length > 1 && !STOP.has(w))
    // plots → plot, investments → investment, taxed → tax
    .map((w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w.length > 4 && w.endsWith('ed') ? w.slice(0, -2) : w))

/** How much of the question `q` is covered by `target` (0-1), and how many words they share. */
function overlap(q, target) {
  if (!q.length) return { share: 0, hits: 0 }
  const t = new Set(target)
  const hits = q.filter((w) => t.has(w)).length
  return { share: hits / q.length, hits }
}

/** At most ~2 short paragraphs, cut at a sentence end. */
const trim = (s, max = 600) => {
  if (s.length <= max) return s
  const cut = s.slice(0, max)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '))
  return end > 200 ? cut.slice(0, end + 1) : `${cut.trimEnd()}…`
}

/** Best blog answer for a question, or null. `posts`: [{ title, excerpt, keywords: [], faqs: [{ q, a }] }]
 *  → { text, hits, share, faq: true when it's a FAQ answer (not a post summary) } */
export function findInBlog(question, posts = []) {
  const q = words(question)
  if (q.length < 1 || !posts?.length) return null

  // 1. a FAQ asking the same thing: most of the question's words, and at least 2 of them (1 for a one-word question)
  let best = null
  for (const post of posts)
    for (const faq of post.faqs || []) {
      const { share, hits } = overlap(q, words(faq.q))
      const enough = hits >= Math.min(2, q.length) && share >= 0.6
      if (enough && (!best || share > best.share || (share === best.share && hits > best.hits))) best = { share, hits, text: faq.a }
    }
  if (best) return { text: trim(best.text), hits: best.hits, share: best.share, faq: true }

  // 2. a post about it: its title, tags or main keyword cover most of the question
  let bestPost = null
  for (const post of posts) {
    if (!post.excerpt) continue
    const about = words([post.title, ...(post.keywords || [])].join(' '))
    const { share, hits } = overlap(q, about)
    const enough = hits >= Math.min(2, q.length) && share >= 0.6
    if (enough && (!bestPost || share > bestPost.share)) bestPost = { share, hits, text: post.excerpt }
  }
  return bestPost ? { text: trim(bestPost.text), hits: bestPost.hits, share: bestPost.share, faq: false } : null
}
