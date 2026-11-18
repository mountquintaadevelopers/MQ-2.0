import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { amenities, pricing } from '../../../data/config.js'

const R = pricing.reservation
const STEP_MS = 1500 // each stage stays open 1.5 s, then the next opens (hover pauses)
// a photo per stage (representative), taken from the amenity photos
const PHOTOS = [11, 10, 0, 3, 1, 4].map((n) => amenities.items[n]?.image).filter(Boolean)
// a photo fades in once it has decoded (never pops); covers images that finished before hydration
const markLoaded = (el) => el && el.complete && el.naturalWidth && el.classList.add('is-loaded')
const onImgLoad = (e) => e.currentTarget.classList.add('is-loaded')

/**
 * "From booking to registration — all in 75 days": the real six-stage payment schedule.
 *  Desktop: a row of panels; the active one widens on a long, soft ease while the others fold to
 *  slim strips (number + vertical title). Every panel always holds both its folded and its open
 *  content — the open content has a fixed width, so nothing reflows while a panel grows; the strip
 *  fades out, then the details glide in and the photo opens like a curtain with a slow push-in.
 *  A thin gold line fills along the bottom of the open panel and moves on to the next stage when
 *  full (only while the section is on screen); hovering pauses it where it is.
 *  Phones: the stages stack as simple cards.
 */
export function Journey() {
  const [active, setActive] = useState(0)
  const [held, setHeld] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [motion, setMotion] = useState(false)
  const [near, setNear] = useState(false) // section is close: fetch every stage photo up front
  const ref = useRef(null)
  const n = R.steps.length
  const go = (d) => setActive((a) => (a + d + n) % n)

  useEffect(() => {
    setMotion(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    const pre = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setNear(true)
        PHOTOS.forEach((src) => (new Image().src = src))
        pre.disconnect()
      },
      { rootMargin: '900px 0px' }
    )
    pre.observe(el)
    return () => {
      io.disconnect()
      pre.disconnect()
    }
  }, [])
  const playing = motion && onScreen

  return (
    <section ref={ref} aria-labelledby="journey-title" className="section-pad bg-sand-mid">
      <div className="container-luxe">
        <DuoTitle id="journey-title" title={`From booking to registration in ${R.totalDays} days`} />

        {/* desktop: folding panels */}
        <div
          className="jr-row mt-12 hidden h-[27rem] gap-3 lg:flex"
          data-held={held || undefined}
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          {R.steps.map((s, k) => {
            const on = k === active
            return (
              <button
                key={s.title}
                type="button"
                aria-expanded={on}
                aria-label={`${String(k + 1).padStart(2, '0')} · ${s.title} · ${s.when} · ${s.pay}`}
                onClick={() => setActive(k)}
                data-rv="up"
                style={{ '--rv-i': k }}
                className={`jr-panel relative overflow-hidden rounded-[1.25rem] text-left ${on ? 'jr-on' : ''}`}
              >
                {/* folded: number + vertical title */}
                <span className="jr-strip absolute inset-0 flex flex-col justify-between p-5" aria-hidden="true">
                  <span className="font-display text-[2.2rem] leading-none font-light text-gold-dark/80">
                    {String(k + 1).padStart(2, '0')}
                  </span>
                  <span className="jr-vert text-sm font-semibold tracking-[0.06em] text-forest/80">{s.title}</span>
                </span>

                {/* open: fixed-width content, so the text never reflows while the panel grows */}
                <span className="jr-open absolute inset-y-0 left-0 grid grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]" aria-hidden="true">
                  <span className="flex flex-col justify-between p-8">
                    <span>
                      <span className="jr-o1 block font-display text-[4.5rem] leading-none font-light text-gold-dark">
                        {String(k + 1).padStart(2, '0')}
                      </span>
                      <span className="jr-o2 mt-4 block text-[0.66rem] font-semibold tracking-[0.2em] text-stone uppercase">{s.when}</span>
                      <span className="jr-o2 mt-2 block font-display text-[2rem] leading-tight font-light text-forest">{s.title}</span>
                      <span className="jr-o3 mt-3 block max-w-xs leading-relaxed text-stone">{s.text}</span>
                    </span>
                    <span className="jr-o3 self-start rounded-md border border-forest/15 px-3 py-1.5 text-xs font-semibold tracking-[0.12em] text-forest uppercase">
                      {s.pay}
                    </span>
                  </span>
                  <span className="jr-photo relative block overflow-hidden">
                    <img
                      src={PHOTOS[k % PHOTOS.length]}
                      alt=""
                      loading={near ? 'eager' : 'lazy'}
                      decoding="async"
                      ref={markLoaded}
                      onLoad={onImgLoad}
                      className="jr-img fade-img absolute inset-0 size-full object-cover"
                    />
                  </span>
                </span>

                {/* progress: fills, then moves on to the next stage */}
                {on && (
                  <span className="jr-track absolute inset-x-8 bottom-0 h-0.5 overflow-hidden rounded-full bg-forest/10" aria-hidden="true">
                    <span
                      key={`${active}-${playing}`}
                      className="jr-fill block h-full bg-gold-dark"
                      data-play={playing || undefined}
                      style={{ '--dur': `${STEP_MS}ms` }}
                      onAnimationEnd={() => playing && go(1)}
                    />
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <div className="mt-5 hidden justify-end gap-2 lg:flex">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous stage"
            className="grid size-11 place-items-center rounded-full border border-forest/20 text-forest transition-colors hover:bg-forest hover:text-sand"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next stage"
            className="grid size-11 place-items-center rounded-full border border-forest/20 text-forest transition-colors hover:bg-forest hover:text-sand"
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* phones / tablets: stacked cards */}
        <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:hidden">
          {R.steps.map((s, k) => (
            <li key={s.title} className="rounded-[1.25rem] bg-ivory p-6" data-rv="up" style={{ '--rv-i': k % 2 }}>
              <span className="font-display text-[2.6rem] leading-none font-light text-gold-dark">{String(k + 1).padStart(2, '0')}</span>
              <p className="mt-3 text-[0.66rem] font-semibold tracking-[0.2em] text-stone uppercase">{s.when}</p>
              <h3 className="mt-1 font-display text-2xl font-light text-forest">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">{s.text}</p>
              <p className="mt-4 inline-block rounded-md border border-forest/15 px-3 py-1 text-xs font-semibold tracking-[0.12em] text-forest uppercase">
                {s.pay}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
