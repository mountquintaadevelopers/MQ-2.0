import { Fragment, useId, useState } from 'react'
import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { Plus } from 'lucide-react'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { faqs } from '../../../data/config.js'

/**
 * FAQ - "Questions people usually ask".
 *  • One large rounded panel (white fading to a soft grey): the centred heading and
 *    a line, then the questions in a single centred column.
 *  • Each question a soft rounded row - a small number chip, the question, a round logo-green + button.
 *    The open one turns white with a pastel iridescent edge (starting in the logo's light green); its
 *    button becomes a white × with the same ring, and the answer opens in line with the question.
 *    All closed at first; one open at a time. Answers stay in the HTML (closed ones are `inert`), so search engines read
 *    them all; the FAQPage schema is built from the same data. Rows rise in as the list comes into view.
 *  • Defaults to the site FAQ; a page can pass its own `items`, `title`, `sub` and a section `className`
 *    (each plot's page shows six questions about reserving).
 *  • An item can carry `links` ([{ label, href }], and an optional `linksLabel`): the pages it mentions, as a small
 *    line under the answer ("Nearby pages: Bellandur, RMZ Ecospace…") - the farmland pages' "What's near" questions.
 */
export function Faq({
  items = faqs.items,
  title = faqs.title,
  sub = 'Straight answers on the plots, the price, documents and visiting.',
  className = '',
}) {
  const [open, setOpen] = useState(-1) // all closed until a visitor opens one
  const base = useId()

  return (
    <section aria-labelledby="faq-title" className={`fq-section section-pad bg-white ${className}`}>
      <div className="container-luxe">
        <div className="fq-panel">
          <div className="text-center">
            <DuoTitle id="faq-title" title={title} align="center" />
            <p className="sec-sub mx-auto mt-2 max-w-md text-[0.95rem] leading-7 text-stone">{sub}</p>
          </div>

          <ol className="fq-list rv-faq" data-rv="up">
            {items.map((item, i) => {
              const isOpen = open === i
              const btn = `${base}-q${i}`
              const panel = `${base}-a${i}`
              return (
                <li key={item.q} className="fq-item" data-open={isOpen || undefined}>
                  <h3>
                    <button
                      id={btn}
                      type="button"
                      className="fq-q"
                      aria-expanded={isOpen}
                      aria-controls={panel}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                    >
                      <span className="fq-num" aria-hidden="true">
                        {i + 1}
                      </span>
                      <span className="fq-q-text">{item.q}</span>
                      <span className="fq-icon" aria-hidden="true">
                        <Plus className="size-4" strokeWidth={2.25} />
                      </span>
                    </button>
                  </h3>
                  <div id={panel} role="region" aria-labelledby={btn} className="fq-a">
                    <div inert={!isOpen}>
                      <p>
                        {item.a}
                        {item.links?.length > 0 && (
                          <span className="fq-links">
                            {item.linksLabel || 'Nearby pages'}:{' '}
                            {item.links.map((l, k) => (
                              <Fragment key={l.href}>
                                {k > 0 && ', '}
                                <Link href={l.href}>{l.label}</Link>
                              </Fragment>
                            ))}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
