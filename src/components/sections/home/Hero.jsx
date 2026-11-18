import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Building2, Car, Hospital, Map as MapIcon, MapPin, Plane, Route, School, Waves } from 'lucide-react'
import { Button } from '../../ui/Button.jsx'
import { useLeadModal } from '../../../context/LeadModalContext.jsx'
import { hero, location, nearby } from '../../../data/config.js'

const CYCLE_MS = 3600
const ICONS = { car: Car, building: Building2, plane: Plane, mapPin: MapPin, route: Route, hospital: Hospital, school: School }

/**
 * HERO — light "card row" layout.
 *  • Soft halftone-dot patches drift behind.
 *  • The page's only <h1> (centred, one natural line — the LCP element, never hidden), the
 *    subtext and two compact actions.
 *  • A row of tall cards (catalogue renders = artist's impressions): black-and-white, with the
 *    spotlit card in colour, lifted and glowing. The spotlight starts in the middle, follows hover /
 *    focus / tap, and otherwise steps along on its own (paused off-screen, on hover, reduced motion).
 *  • A drifting strip of real places with their road distance from the estate.
 */
export function Hero() {
  const { openLead } = useLeadModal()
  const cards = hero.cards
  const mid = Math.floor(cards.length / 2)
  const [active, setActive] = useState(mid)
  const [held, setHeld] = useState(false)
  const [auto, setAuto] = useState(false)
  const rowRef = useRef(null)
  const sectionRef = useRef(null)

  // auto-advance (motion allowed, hero on screen, not hovered)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => setAuto(e.isIntersecting), { threshold: 0.25 })
    if (sectionRef.current) io.observe(sectionRef.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!auto || held) return
    // wander out from the middle and back: mid, mid+1, mid-1, mid+2, mid-2 …
    const order = [mid, mid + 1, mid - 1, mid + 2, mid - 2, mid + 1, mid - 1]
    const t = setInterval(() => {
      setActive((a) => {
        const i = order.indexOf(a)
        return order[(i + 1) % order.length]
      })
    }, CYCLE_MS)
    return () => clearInterval(t)
  }, [auto, held, mid])

  // phones: start the scrolling row on the middle card
  useEffect(() => {
    const row = rowRef.current
    if (!row || row.scrollWidth <= row.clientWidth) return
    const c = row.children[mid]
    row.scrollLeft = c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2
  }, [mid])

  const near = [
    ...location.driveTimes.map((d) => ({ place: d.place, dist: d.time, Icon: ICONS[d.icon] || MapPin })),
    ...(nearby.groups.find((g) => g.id === 'weekend')?.items || [])
      .filter((it) => /Dam|Reservoir/.test(it.name))
      .map((it) => ({ place: it.name.replace(/ \/ Dam$/, ''), dist: it.distance, Icon: Waves })),
  ]

  return (
    <section
      ref={sectionRef}
      className="hq relative isolate overflow-hidden bg-sand pt-28 pb-12 sm:pt-32 lg:pt-32 lg:pb-12"
      aria-labelledby="hero-title"
    >
      {/* halftone patches */}
      <span className="hq-dots hq-dots-l" aria-hidden="true" />
      <span className="hq-dots hq-dots-r" aria-hidden="true" />

      <div className="container-luxe relative text-center">
        {/* Never hidden or moved: the H1 is the LCP element. */}
        <h1 id="hero-title" className="duo hq-title mx-auto max-w-4xl">
          <span className="duo-main block text-forest">{hero.h1}</span>
        </h1>
        <p className="hq-sub mx-auto mt-5 max-w-xl leading-relaxed text-stone">{hero.subtext}</p>

        <div className="hq-ctas mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/view-plots"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-forest/15 bg-ivory px-5 text-sm font-semibold text-forest shadow-[0_6px_18px_-10px_rgba(29,30,28,0.35)] transition-colors hover:border-forest/40"
          >
            <span className="grid size-6 place-items-center rounded-full bg-forest text-sand">
              <MapIcon className="size-3" aria-hidden="true" />
            </span>
            Explore plots
          </Link>
          <Button variant="gold" size="sm" onClick={() => openLead('visit')} className="hq-cta-main">
            Book a site visit
          </Button>
        </div>
      </div>

      {/* card row */}
      <div className="relative mt-8 lg:mt-10" onPointerLeave={() => setHeld(false)}>
        <ul ref={rowRef} className="hq-row" aria-label="Amenities planned for Phase 1">
          {cards.map((c, i) => {
            const on = i === active
            return (
              <li
                key={c.title}
                className="hq-card-wrap"
                style={{ '--d': Math.abs(i - mid), '--i': i }}
                data-on={on || undefined}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return
                  setHeld(true)
                  setActive(i)
                }}
              >
                <button
                  type="button"
                  className="hq-card"
                  aria-pressed={on}
                  aria-label={`${c.title} — ${c.sub}`}
                  onFocus={() => {
                    setHeld(true)
                    setActive(i)
                  }}
                  onBlur={() => setHeld(false)}
                  onClick={() => setActive(i)}
                >
                  <img
                    src={c.image}
                    alt={c.alt}
                    width="800"
                    height="476"
                    decoding="async"
                    fetchPriority={i === mid ? 'high' : 'low'}
                    loading={Math.abs(i - mid) > 2 ? 'lazy' : 'eager'}
                    className="hq-img"
                  />
                  <span className="hq-label">
                    <span className="block font-semibold text-sand">{c.title}</span>
                    <span className="block text-sand/70">{c.sub}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-5 text-center text-[0.62rem] tracking-[0.18em] text-stone/80 uppercase">{hero.cardsNote}</p>
      </div>

      {/* places strip */}
      <div className="mt-6 lg:mt-8">
        <p className="text-center text-sm text-stone">{hero.nearTitle}</p>
        <div className="hq-near mt-5" aria-label="Road distances from the estate">
          {[0, 1].map((copy) => (
            <ul key={copy} className="hq-near-row" aria-hidden={copy === 1 || undefined}>
              {near.map(({ place, dist, Icon }) => (
                <li key={place} className="hq-near-item">
                  <Icon className="size-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  <span className="font-semibold">{place}</span>
                  {dist && <span className="text-stone/80">{dist}</span>}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
