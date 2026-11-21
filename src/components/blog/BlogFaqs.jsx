'use client'

import { Accordion } from '../ui/Accordion.jsx'
import { InlineText } from './BlogBlocks.jsx'

/**
 * The post's FAQs at the end of the article, in the site's FAQ accordion (every answer stays in the
 * HTML for search engines). faqs = [{ question, answer }].
 */
export function BlogFaqs({ faqs }) {
  const items = faqs
    .filter((f) => f?.question?.trim() && f?.answer?.trim())
    .map((f) => ({ q: f.question.trim(), a: <InlineText text={f.answer} /> }))
  if (!items.length) return null
  return (
    <section className="blog-faqs" aria-labelledby="blog-faqs-title">
      <h2 id="blog-faqs-title" className="blog-h2">
        Frequently asked questions
      </h2>
      <Accordion items={items} defaultOpen={-1} />
    </section>
  )
}
