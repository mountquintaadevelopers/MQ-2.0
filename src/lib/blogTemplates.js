/**
 * The blog's templates: what "New post" offers, and what the editor opens with. A post keeps the template it
 * was started with (blog_posts.template, supabase/migrations/011_blog_template.sql); posts from before that
 * are 'standard'. Importing a finished post in a template's format: lib/blogHtmlTemplate.js.
 *
 * Fixed headings are real text. Everything the writer fills in starts empty, with a `hint` - the grey text in
 * the empty box. Hints are only ever shown in the editor; what's left empty isn't shown on the website.
 */
export const BLOG_TEMPLATES = [
  { value: 'standard', label: 'Standard', description: 'A blank post – add the blocks you need.' },
  {
    value: 'query-fan-out',
    label: 'Query Fan Out',
    description: 'One topic split into five questions people search for, then one combined answer.',
  },
  {
    value: 'llm-structure',
    label: 'LLM Structure',
    description: 'Quick answer, comparison table, mistakes and steps – easy for AI assistants to quote.',
  },
]

export const isTemplate = (value) => BLOG_TEMPLATES.some((t) => t.value === value)
export const templateLabel = (value) => BLOG_TEMPLATES.find((t) => t.value === value)?.label || 'Standard'

const intro = (hint) => ({ type: 'intro', text: '', hint })
const h2 = (text, hint) => ({ type: 'h2', text, ...(hint && { hint }) })
const p = (hint) => ({ type: 'paragraph', text: '', hint })
const list = (hint, ordered = false) => ({ type: 'list', items: [''], ordered, hint })

const MORE_GUIDES = 'More guides on our [blog](/blog).'
const moreGuides = () => ({ type: 'paragraph', text: MORE_GUIDES })
const TAKEAWAYS = 'Takeaway 1\nTakeaway 2\nTakeaway 3'

const STARTS = {
  'query-fan-out': () => [
    intro('Direct answer in 1–2 sentences. If you are searching for [main keyword – add one link], this guide takes one specific angle: your point of view in one sentence. Below we answer five questions.'),
    h2('Key takeaways'),
    list(TAKEAWAYS),
    h2('', 'Question 1 – what it is or means: What is …?'),
    p('Direct answer first. Then supporting details, an example and a secondary keyword, with a link to a page on the site.'),
    h2('', 'Question 2 – cost or price: How much does … cost?'),
    p('Direct answer first. Then ranges and factors (add a short list or table if it helps).'),
    h2('', 'Question 3 – requirements or process: What do I need for …?'),
    p('Direct answer first.'),
    list('Item 1\nItem 2\nItem 3'),
    h2('', 'Question 4 – options or comparison: Which option is best for …?'),
    p('Direct answer first. Then the comparison, with a link to a related page.'),
    h2('', 'Question 5 – trust: How do I choose a trustworthy …?'),
    p('Direct answer first. Then: Read our … (link to a related blog).'),
    h2('The bottom line'),
    p('Sum up the five answers, give one clear recommendation and a call to action. End with the keyword and a question for the reader.'),
    moreGuides(),
  ],
  'llm-structure': () => [
    intro('Direct answer in one sentence. This guide is for [reader type] looking for [main keyword – add one link], and it takes one angle: your point of view in one sentence.'),
    { type: 'answer', text: '', hint: 'A 40–60 word summary that makes sense on its own.' },
    h2('Key takeaways'),
    list(TAKEAWAYS),
    h2('What should you look at first?'),
    p('Direct answer: the 3–4 factors that matter for this decision.'),
    h2('How do the options compare?'),
    p('Direct answer in one sentence.'),
    {
      type: 'table',
      headers: ['Option', '', '', ''],
      rows: [1, 2, 3].map(() => ['', '', '', '']),
      hint: 'One option per row; the factors you compare go across the top.',
    },
    p('A secondary keyword, with a link to a related page.'),
    h2('Which option suits which person?'),
    p('Direct answer. If you need [situation 1], choose … If you need [situation 2], choose …'),
    h2('What mistakes should you avoid?'),
    p('Direct answer in one sentence.'),
    list('Mistake 1 - one-line fix\nMistake 2 - one-line fix\nMistake 3 - one-line fix'),
    h2('How can you check you are choosing a trustworthy provider?'),
    p('Direct answer. Then a checklist, process or proof we actually publish. Related reading: … (link to a related blog).'),
    h2('What are the steps to get started?'),
    list('Step 1\nStep 2\nStep 3\nCall to action step', true),
    h2('The bottom line'),
    p('Recap in 2 sentences and one clear recommendation. End with the keyword and a question for the reader.'),
    moreGuides(),
  ],
}

/** What a new post of this template starts with: { content, faqs }, or null for a blank one (standard). */
export function templateStart(template) {
  if (!STARTS[template]) return null
  return { content: STARTS[template](), faqs: [1, 2, 3].map(() => ({ question: '', answer: '' })) }
}

/* ── What the website leaves out ── */

const blank = (v) => !String(v ?? '').trim()

/** A block with nothing in it for a reader. */
export function isEmptyBlock(b) {
  if (!b) return true
  if (b.type === 'list') return (b.items || []).every(blank)
  if (b.type === 'table') return (b.rows || []).flat().every(blank) && (!!b.hint || (b.headers || []).every(blank))
  if (b.type === 'image') return blank(b.src)
  if (b.type === 'services') return (b.items || []).every((i) => blank(i?.slug))
  if (b.type === 'cta') return blank(b.text) && blank(b.buttonText)
  return blank(b.text)
}

/**
 * Indexes of the blocks not shown: empty ones, and a heading whose template section was never written
 * (only when that section still has an unfilled hint, so a heading in any other post is never hidden).
 */
export function unwrittenBlocks(blocks = []) {
  const out = new Set()
  blocks.forEach((block, i) => {
    if (isEmptyBlock(block)) out.add(i)
    else if (block.type === 'h2') {
      const next = blocks.findIndex((b, n) => n > i && b?.type === 'h2')
      const section = blocks.slice(i + 1, next === -1 ? undefined : next)
      if (section.some((b) => b?.hint && isEmptyBlock(b)) && section.every((b) => isEmptyBlock(b) || b.text === MORE_GUIDES)) out.add(i)
    }
  })
  return out
}

/** LLM Structure shows its FAQs before the closing section: that heading's index, or -1 (FAQs go last). */
export function faqsBefore(post) {
  if (post?.template !== 'llm-structure') return -1
  return (post.content || []).findLastIndex((b) => b?.type === 'h2' && /bottom line|conclusion|final (word|thought)|verdict/i.test(b.text || ''))
}
