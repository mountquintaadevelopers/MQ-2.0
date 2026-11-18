import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '../../ui/Reveal.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { Icon } from '../../ui/icons.jsx'
import { amenities } from '../../../data/config.js'

const CYCLE_MS = 5000
const pad = (n) => String(n).padStart(2, '0')

/**
 * Home — amenities, editorial and calm.
 *  Left: the title, a short intro and a compact two-column numbered index of the twelve amenities. The active row darkens, its number turns gold and a gold line fills under it.
 *  Right: one framed render of the active amenity — it cross-fades with a
 *  slow zoom — and a single glass caption (icon, title, description, n / 12).
 *  Hover / focus / tap a row to show it; otherwise it moves on by itself while on screen
 *  (never with reduced motion).
 */
export function AmenitiesBento() {
  const items = amenities.items
  const [on, setOn] = useState(0)
  const [held, setHeld] = useState(false)
  const [live, setLive] = useState(false)
  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const item = items[on]

  useEffect(() => {
    const el = sectionRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const auto = live && !held

  const pick = (i, fromTap) => {
    setHeld(true)
    setOn(i)
    const f = frameRef.current
    if (fromTap && f && f.getBoundingClientRect().bottom < 120) f.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <section ref={sectionRef} aria-labelledby="amp-title" className="amp section-pad bg-sand">
      <div className="container-luxe grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-16 lg:gap-y-8">
        {/* title + intro */}
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <DuoTitle id="amp-title" title="What’s on the estate" />
          <Reveal delay={120}>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-stone">{amenities.intro}</p>
          </Reveal>
        </div>

        {/* the frame — right on desktop (spans both rows); between the intro and the list on phones */}
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <Reveal delay={150}>
            <figure ref={frameRef} className="amp-frame relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-sand-dark">
              {items.map((it, i) => (
                <img
                  key={it.title}
                  src={it.image}
                  srcSet={it.srcSet}
                  sizes="(min-width: 1024px) 640px, 100vw"
                  alt={i === on ? it.alt : ''}
                  aria-hidden={i !== on || undefined}
                  width="800"
                  height="476"
                  loading="lazy"
                  decoding="async"
                  className="amp-img absolute inset-0 h-full w-full object-cover"
                  data-on={i === on || undefined}
                />
              ))}
              <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" aria-hidden="true" />
              <span className="absolute top-4 right-4 rounded-full bg-black/30 px-3 py-1 text-[0.56rem] tracking-[0.16em] text-sand/85 uppercase backdrop-blur-sm">
                {amenities.imageLabel}
              </span>
              <figcaption
                key={on}
                className="amp-cap absolute inset-x-3 bottom-3 rounded-2xl px-4 py-3 text-sand sm:inset-x-4 sm:bottom-4"
                aria-live="polite"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/30 text-gold-light">
                    <Icon name={item.icon} className="size-4" />
                  </span>
                  <p className="min-w-0 flex-1 truncate font-display text-[1.2rem] leading-tight sm:text-[1.3rem]">{item.title}</p>
                  <span className="shrink-0 font-display text-xs text-sand/70 tabular-nums">
                    {pad(on + 1)} <span className="text-sand/40">/ {items.length}</span>
                  </span>
                </div>
                <p className="mt-2 line-clamp-1 text-[0.78rem] leading-relaxed text-sand/80 sm:line-clamp-2">{item.description}</p>
              </figcaption>
            </figure>
          </Reveal>
        </div>

        {/* the index */}
        <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
          <ol
            className="grid border-t border-forest/12 sm:grid-cols-2 sm:gap-x-8"
            aria-label="Amenities"
            onPointerLeave={() => setHeld(false)}
          >
            {items.map((it, i) => {
              const active = i === on
              return (
                <li key={it.title} className="border-b border-forest/12">
                  <button
                    type="button"
                    className="amp-row group relative flex w-full items-baseline gap-3 py-2.5 text-left"
                    data-on={active || undefined}
                    aria-pressed={active}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i, false)}
                    onFocus={() => pick(i, false)}
                    onClick={() => pick(i, true)}
                  >
                    <span className="amp-num w-6 shrink-0 font-display text-[0.68rem] tabular-nums">{pad(i + 1)}</span>
                    <span className="amp-name truncate text-[0.92rem] leading-snug">{it.title}</span>
                    <span className="amp-line absolute right-0 -bottom-px left-0 h-px" aria-hidden="true">
                      <span
                        key={`${on}-${auto}`}
                        className={`block h-full bg-gold-dark ${active ? (auto ? 'amp-fill' : 'w-full') : 'w-0'}`}
                        style={{ '--dur': `${CYCLE_MS}ms` }}
                        onAnimationEnd={active && auto ? () => setOn((n) => (n + 1) % items.length) : undefined}
                      />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          <Reveal delay={150} className="mt-6">
            <Link to="/amenities" className="group inline-flex items-center gap-2 text-sm font-semibold text-forest">
              <span className="underline decoration-gold underline-offset-4">See all amenities</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
