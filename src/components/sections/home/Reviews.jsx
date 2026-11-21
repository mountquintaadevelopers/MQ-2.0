import { useEffect, useRef, useState } from 'react'
import { PenLine } from 'lucide-react'
import { Stars } from '../../ui/Stars.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { Button } from '../../ui/Button.jsx'
import { Modal } from '../../ui/Modal.jsx'
import { ReviewForm } from '../../forms/ReviewForm.jsx'
import { reviews } from '../../../data/config.js'

const STEP_MS = 4500 // autoplay: one card on, this often

/**
 * Reviews - "What visitors tell us".
 *  • A row of review cards that runs off the right edge of the screen (three whole cards and the next
 *    one peeking on desktop, two on tablets, one and a peek on phones) - so it's obvious there's more.
 *    Each card: the rating (icon stars, halves allowed, and the number), the review's headline
 *    (`title`, one line), the words - three lines, ending "…" when longer (the full text stays in the
 *    HTML) - then the person (photo, name, the visit - `context`). A faint quote mark in the corner.
 *  • Native scroll-snap: swipe / trackpad. Autoplay moves one card every STEP_MS (back to the start
 *    at the end) - only on screen, paused on hover, focus and touch, never for reduced-motion visitors.
 *  • Under the row, centred: "Write a review".
 *  • "Write a review" opens a form (components/forms/ReviewForm.jsx): it validates and thanks the
 *    visitor - nothing is sent or stored.
 * Content: `reviews` in data/config.js; the row is hidden when there are none (the invitation stays).
 */
export function Reviews() {
  const items = reviews.items
  const [writing, setWriting] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [held, setHeld] = useState(false)
  const [auto, setAuto] = useState(false)
  const sectionRef = useRef(null)
  const rowRef = useRef(null)

  useEffect(() => {
    setAuto(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const el = sectionRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // autoplay: one card along; past the last card, back to the first
  const next = () => {
    const row = rowRef.current
    if (!row) return
    const card = row.querySelector('li')
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0
    const w = card ? card.getBoundingClientRect().width + gap : row.clientWidth
    if (row.scrollLeft > row.scrollWidth - row.clientWidth - 8) row.scrollTo({ left: 0, behavior: 'smooth' })
    else row.scrollBy({ left: w, behavior: 'smooth' })
  }

  useEffect(() => {
    if (!auto || !onScreen || held || writing || !items.length) return
    const t = setInterval(next, STEP_MS)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- next only reads the row ref
  }, [auto, onScreen, held, writing, items.length])

  return (
    <section ref={sectionRef} aria-labelledby="reviews-title" className="rc-section section-pad bg-white">
      <div className="container-luxe">
        <div className="mx-auto max-w-2xl text-center">
          <DuoTitle id="reviews-title" title={reviews.main} align="center" />
          {reviews.intro && <p className="sec-sub mx-auto mt-2 max-w-lg text-[0.95rem] leading-7 text-stone">{reviews.intro}</p>}
        </div>

        {items.length > 0 && (
          <div
            className="rc-carousel mt-6 lg:mt-8"
            data-rv="up"
            role="region"
            aria-roledescription="carousel"
            aria-label="Visitor reviews"
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onTouchStart={() => setHeld(true)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            <ul ref={rowRef} className="rc-row no-scrollbar">
              {items.map((r, k) => (
                <li key={k} className="rc-slot" aria-roledescription="slide" aria-label={`${k + 1} of ${items.length}`}>
                  <ReviewCard r={r} />
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rc-bar">
          <Button variant="olive" size="sm" arrow={false} iconLeft={PenLine} onClick={() => setWriting(true)}>
            Write a review
          </Button>
        </div>
      </div>

      <Modal open={writing} onClose={() => setWriting(false)} title="Write a review" description="Tell us how your visit to Mount Quintaa went." size="md">
        <ReviewForm key={writing ? 'open' : 'closed'} onDone={() => setWriting(false)} />
      </Modal>
    </section>
  )
}

/** One review card: rating, headline, the words (three lines), then the person. */
function ReviewCard({ r }) {
  const who = r.bio || r.context
  return (
    <figure className="rc-card">
      <span className="rc-mark" aria-hidden="true">
        “
      </span>
      {r.rating ? (
        <p className="rc-rating">
          <Stars value={r.rating} />
          <span className="rc-score" aria-hidden="true">
            {Number(r.rating).toFixed(1)}
          </span>
        </p>
      ) : null}
      {r.title && <h3 className="rc-title">{r.title}</h3>}
      <blockquote className="rc-quote">
        <p>{r.quote}</p>
      </blockquote>
      <figcaption className="rc-foot">
        {r.photo ? (
          <img src={r.photo} alt="" width="80" height="80" loading="lazy" decoding="async" className="rc-av" />
        ) : (
          <span className="rc-av rc-av-letter" aria-hidden="true">
            {r.name.replace(/^Visitor from /, '').charAt(0)}
          </span>
        )}
        <span className="min-w-0">
          <span className="rc-name">{r.name}</span>
          {who && <span className="rc-ctx">{who}</span>}
        </span>
      </figcaption>
    </figure>
  )
}
