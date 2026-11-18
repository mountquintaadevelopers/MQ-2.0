import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Reveal } from '../../ui/Reveal.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { reviews } from '../../../data/config.js'

const STEP_MS = 3000

/**
 * Reviews — "What visitors tell us".
 *  Exactly three whole cards in view (two on tablets, one on phones). Every 3 seconds the row
 *  slides on by one card, looping endlessly (the cards are rendered twice; at the end of the first
 *  set it snaps back invisibly to the start). ← → arrows step by hand; hovering pauses the timer,
 *  which only runs while the section is on screen. Desktop: the middle card is the spotlight —
 *  raised, graphite, ivory text — the others recede a little.
 *  Cards: just the words and the person — photo (`photo`, or their initial), name and a one-line bio
 *  (`bio`, falling back to `context`). Placeholder reviews (`sample: true`) get one small note under
 *  the heading, not on the cards.
 * Content: `reviews` in data/config.js — `sample: true` cards are tagged; hidden when empty.
 */
export function Reviews() {
  const items = reviews.items
  const n = items.length
  const [i, setI] = useState(0) // index of the first card in view (0 … n)
  const [animate, setAnimate] = useState(true)
  const [held, setHeld] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [motion, setMotion] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    setMotion(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // every 5 s: next card (only on screen, not while hovered)
  useEffect(() => {
    if (!onScreen || held || !n) return
    const t = setTimeout(() => step(1), STEP_MS)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n ? i % n : 0, onScreen, held, n]) // keyed to the card position, so the invisible loop snap does not restart it

  // re-enable the slide after an invisible snap
  useEffect(() => {
    if (animate) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)))
    return () => cancelAnimationFrame(id)
  }, [animate])

  if (!n) return null
  const anySample = items.some((x) => x.sample)

  function step(d) {
    if (!motion) {
      // no sliding (reduced motion): just step through the cards
      setI((v) => (v + d + n) % n)
      return
    }
    if (d < 0 && i === 0) {
      // jump (without sliding) to the identical position in the second set, then slide back one
      setAnimate(false)
      setI(n)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimate(true)
          setI(n - 1)
        })
      )
      return
    }
    setI((v) => v + d)
  }
  // reached the second set: snap back to the same cards in the first set, unseen
  const onSlid = () => {
    if (i >= n) {
      setAnimate(false)
      setI(i - n)
    }
  }

  return (
    <section ref={ref} aria-labelledby="reviews-title" className="rw-section section-pad relative isolate overflow-hidden bg-sand">
      <span
        className="rw-glow pointer-events-none absolute top-1/3 left-1/2 -z-10 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full"
        aria-hidden="true"
      />
      <div className="container-luxe">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <DuoTitle id="reviews-title" title={reviews.main} />
            {anySample && (
              <p className="mt-4 text-[0.62rem] font-semibold tracking-[0.16em] text-gold-dark uppercase">{reviews.sampleNote}</p>
            )}
          </div>
          <Reveal delay={120} className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous reviews"
              className="grid size-12 place-items-center rounded-full border border-forest/20 text-forest transition-colors hover:bg-forest hover:text-sand"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next reviews"
              className="grid size-12 place-items-center rounded-full border border-forest/20 text-forest transition-colors hover:bg-forest hover:text-sand"
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </Reveal>
        </div>

        <div
          className="rw-row mt-12 lg:mt-14"
          data-rv="up"
          aria-roledescription="carousel"
          aria-label="Visitor reviews"
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <ul
            className="rw-track flex"
            data-animate={(animate && motion) || undefined}
            style={{ '--i': i }}
            onTransitionEnd={(e) => e.target === e.currentTarget && onSlid()}
          >
            {[0, 1].map((copy) =>
              items.map((r, k) => (
                <li
                  key={`${copy}-${k}`}
                  aria-hidden={copy === 1 || undefined}
                  className="rw-slot shrink-0"
                  data-center={copy * n + k === i + 1 || undefined}
                >
                  <ReviewCard r={r} />
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** One review: the words, then the person — photo (or their initial), name and a one-line bio. */
function ReviewCard({ r }) {
  const bio = r.bio || r.context
  return (
    <article className="rw-card relative flex h-full flex-col overflow-hidden rounded-[1.4rem] p-6 sm:p-7">
      <p className="rw-q relative flex-1 font-[family-name:var(--font-sub)] text-[1.05rem] leading-relaxed">{r.quote}</p>
      <div className="rw-foot relative mt-6 flex items-center gap-3 border-t pt-4">
        {r.photo ? (
          <img
            src={r.photo}
            alt=""
            width="80"
            height="80"
            loading="lazy"
            decoding="async"
            className="size-11 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="rw-av grid size-11 shrink-0 place-items-center rounded-full font-display text-lg" aria-hidden="true">
            {r.name.replace(/^Visitor from /, '').charAt(0)}
          </span>
        )}
        <span className="min-w-0">
          <span className="rw-n block text-sm font-semibold">{r.name}</span>
          {bio && <span className="rw-c block text-xs">{bio}</span>}
        </span>
      </div>
    </article>
  )
}
