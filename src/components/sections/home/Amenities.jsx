import { useEffect, useRef, useState } from 'react'
import { Reveal } from '../../ui/Reveal.jsx'
import { Icon } from '../../ui/icons.jsx'
import { SplitWords } from '../../ui/Motion.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { Label } from './Label.jsx'
import { amenities } from '../../../data/config.js'

const CYCLE_MS = 4200

/**
 * Amenities - dark "tile picker".
 *  Left: the heading and intro, then a large photo card for the chosen amenity (its render cross-
 *  fades in; icon badge, title, description and an optional extra line on top).
 *  Right: a grid of tiles, one per amenity (icon + name). Hover / focus / tap a tile to show it in
 *  the card; the chosen tile glows gold. Until someone interacts, the choice steps along on its own
 *  (only while the section is on screen; never with reduced motion).
 * Used on the home page, the /amenities page and every plot page:
 *  id / headingId      - section anchor + heading id (the plot page uses id="amenities")
 *  index               - the numbered section label; null hides the number
 *  eyebrow/title/intro - heading text  ·  duo - two-line title instead ({ main, sub })
 *  detail(item, i)     - optional extra line in the card (the plot page shows the walk from the plot)
 */
export function Amenities({
  id,
  headingId = 'amenities-title',
  index = 2,
  eyebrow = amenities.eyebrow,
  title = amenities.title,
  intro = amenities.intro,
  detail,
  duo,
}) {
  const items = amenities.items
  const [active, setActive] = useState(0)
  const [touched, setTouched] = useState(false)
  const [inView, setInView] = useState(false)
  const sectionRef = useRef(null)
  const cardRef = useRef(null)
  const item = items[active]
  const extra = detail?.(item, active)

  useEffect(() => {
    const el = sectionRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!inView || touched) return
    const t = setInterval(() => setActive((a) => (a + 1) % items.length), CYCLE_MS)
    return () => clearInterval(t)
  }, [inView, touched, items.length])

  const choose = (i, scroll) => {
    setTouched(true)
    setActive(i)
    // phones: the card sits above the tiles - bring it into view when a tile is tapped
    const card = cardRef.current
    if (scroll && card && card.getBoundingClientRect().top < 64) card.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-labelledby={headingId}
      className="am2 section-pad relative isolate overflow-hidden bg-forest-deep text-sand"
      data-auto={(inView && !touched) || undefined}
    >
      <span className="am2-glow" aria-hidden="true" />
      <div className="container-luxe grid gap-10 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:items-start lg:gap-14">
        {/* left: heading + the chosen amenity */}
        <div className="lg:sticky lg:top-28">
          {duo ? (
            <DuoTitle id={headingId} title={duo.title ?? duo.main} light />
          ) : (
            <>
              {eyebrow && (
                <Label index={index} tone="light">
                  {eyebrow}
                </Label>
              )}
              <SplitWords
                as="h2"
                id={headingId}
                text={title}
                className="mt-5 text-[2.4rem] leading-[1.06] text-sand sm:text-5xl lg:text-[3.3rem]"
              />
            </>
          )}
          {intro && (
            <Reveal delay={140}>
              <p className="mt-5 max-w-md leading-relaxed text-sand/70">{intro}</p>
            </Reveal>
          )}

          <Reveal delay={200} className="mt-8">
            <figure
              ref={cardRef}
              className="am2-card relative aspect-[4/5] scroll-mt-24 overflow-hidden rounded-[1.5rem] sm:aspect-[16/11]"
            >
              {items.map((it, i) => (
                <img
                  key={it.title}
                  src={it.image || amenities.featureImage}
                  srcSet={it.image ? it.srcSet : amenities.featureSrcSet}
                  sizes="(min-width: 1024px) 560px, 100vw"
                  alt={i === active ? it.alt || it.title : ''}
                  aria-hidden={i !== active || undefined}
                  width="800"
                  height="476"
                  loading="lazy"
                  decoding="async"
                  className="am2-img absolute inset-0 h-full w-full object-cover"
                  data-on={i === active || undefined}
                />
              ))}
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" aria-hidden="true" />
              <span className="absolute top-3 right-3 rounded-full bg-black/40 px-2.5 py-1 text-[0.56rem] tracking-[0.14em] text-sand/80 uppercase backdrop-blur-sm">
                {item.image ? amenities.imageLabel || 'Representative photo' : 'Representative photo'}
              </span>
              <figcaption key={active} className="am2-cap absolute inset-x-0 bottom-0 p-5 sm:p-6" aria-live="polite">
                <span className="grid size-11 place-items-center rounded-full bg-gold text-forest-deep shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)]">
                  <Icon name={item.icon} className="size-5" />
                </span>
                <p className="mt-3 font-display text-[1.7rem] leading-tight font-light sm:text-[2rem]">{item.title}</p>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-sand/80">{item.description}</p>
                {extra && (
                  <p className="mt-3 inline-flex items-baseline gap-2 border-t border-sand/20 pt-2.5 text-sm text-sand/80">{extra}</p>
                )}
              </figcaption>
            </figure>
          </Reveal>
        </div>

        {/* right: the tiles */}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="All amenities">
          {items.map((it, i) => {
            const on = i === active
            return (
              <Reveal as="li" key={it.title} delay={(i % 3) * 70 + Math.floor(i / 3) * 40}>
                <h3 className="h-full">
                  <button
                    type="button"
                    className="am2-tile group flex h-full min-h-[7.5rem] w-full flex-col justify-between gap-5 rounded-2xl p-4 text-left sm:min-h-[8.5rem] sm:p-5"
                    data-on={on || undefined}
                    aria-pressed={on}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && choose(i, false)}
                    onFocus={() => choose(i, false)}
                    onClick={() => choose(i, true)}
                  >
                    <span className="am2-tile-icon grid size-9 place-items-center rounded-full" aria-hidden="true">
                      <Icon name={it.icon} className="size-4" />
                    </span>
                    <span className="text-[0.98rem] leading-snug font-semibold sm:text-base">{it.title}</span>
                  </button>
                </h3>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
