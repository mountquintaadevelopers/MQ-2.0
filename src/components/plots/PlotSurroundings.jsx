import { useEffect, useRef, useState } from 'react'
import { Footprints, GraduationCap, MapPin, Mountain, Route, ShoppingBasket, Stethoscope, UtensilsCrossed } from 'lucide-react'
import { Reveal } from '../ui/Reveal.jsx'
import { CountUp } from '../ui/CountUp.jsx'
import { Button } from '../ui/Button.jsx'
import { ScrollLine, SplitWords } from '../ui/Motion.jsx'
import { Amenities } from '../sections/home/Amenities.jsx'
import { CENTRES, fmtM, metres, pointOf, walkMin } from './PlotPageGeo.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { estateAmenities, masterPlan, nearby, pricing, site } from '../../data/config.js'

const GROUP_ICONS = {
  shopping: ShoppingBasket,
  hospitals: Stethoscope,
  schools: GraduationCap,
  dining: UtensilsCrossed,
  weekend: Mountain,
  travel: Route,
}

/** Section heading: micro-label with a growing tick, a word-by-word rising <h2>, optional intro. */
function Heading({ id, eyebrow, title, intro, light = false, className = '' }) {
  return (
    <div className={className}>
      <SplitWords
        id={id}
        text={title}
        className={`mt-4 text-[2.4rem] leading-[1.05] sm:text-5xl lg:text-[3.4rem] ${light ? 'text-sand' : 'text-forest'}`}
      />
      {intro && (
        <Reveal delay={150}>
          <p className={`mt-4 max-w-md leading-relaxed ${light ? 'text-sand/75' : 'text-stone'}`}>{intro}</p>
        </Reveal>
      )}
    </div>
  )
}

/**
 * Everything below the plot hero, each section an anchor for the sticky bar:
 *  #around    — distance bars to every lettered point on the plan
 *  #amenities — the shared stacking amenity cards, each with the walk from this plot
 *  #nearby    — category menu + a radar of every place by distance from the plot, with the list beside it
 *  #reserve   — the 6-stage payment schedule as a timeline that fills while you scroll
 *  then a "see it in person" band.
 */
export function PlotSurroundings({ plot }) {
  const here = CENTRES[plot.id]
  const onPlan = masterPlan.markers.map((m) => ({ ...m, m: metres(here, m) })).sort((a, b) => a.m - b.m)
  const far = Math.max(...onPlan.map((x) => x.m))

  return (
    <>
      {/* ── Around the plot ── */}
      <section id="around" aria-labelledby="around-title" className="section-pad bg-sand">
        <div className="container-luxe grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <Heading
            id="around-title"
            eyebrow="Inside the estate"
            title={`Around Plot ${plot.id}`}
            intro="Walking distances to every lettered point on the master plan, measured in a straight line on the plan — indicative only."
            className="lg:sticky lg:top-40 lg:self-start"
          />
          <ol className="divide-y divide-forest/10 border-y border-forest/10">
            {onPlan.map((a, i) => (
              <Reveal
                as="li"
                key={a.id}
                delay={i * 50}
                className="pp-row group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 py-4"
              >
                <span className="grid size-10 place-items-center rounded-full border border-forest/15 text-sm font-semibold text-forest transition-colors duration-500 group-hover:border-forest-deep group-hover:bg-forest-deep group-hover:text-ivory">
                  {a.id}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-semibold text-charcoal">
                    {a.label}
                    {i < 3 && (
                      <span className="rounded-full bg-forest-deep px-2 py-0.5 text-[0.58rem] font-bold tracking-[0.14em] text-ivory uppercase">
                        Closest
                      </span>
                    )}
                  </span>
                  <span className="mt-2 block h-px bg-forest/10">
                    <span
                      className="pp-bar block h-px bg-gold-dark"
                      style={{ width: `${Math.max(6, (a.m / far) * 100)}%`, '--d': `${200 + i * 50}ms` }}
                    />
                  </span>
                </span>
                <span className="text-right">
                  <span className="block font-display text-2xl leading-none font-light text-charcoal">{fmtM(a.m)}</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs text-stone">
                    <Footprints className="pp-walk size-3.5" aria-hidden="true" /> {walkMin(a.m)} min walk
                  </span>
                </span>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Amenities: interactive showcase ── */}
      <Amenities
        id="amenities"
        headingId="plot-amenities-title"
        index={null}
        eyebrow="Twelve amenities"
        title={`Minutes from Plot ${plot.id}`}
        intro="Walking distances are from this plot to each amenity marked on the plan; the rest sit within the estate."
        detail={(_, i) => {
          const at = estateAmenities[i]?.at
          if (!at) return 'Within the estate'
          const m = metres(here, pointOf(at))
          return (
            <>
              <span className="font-display text-2xl leading-none font-light">{fmtM(m)}</span>
              <span>
                · about {walkMin(m)} min on foot from Plot {plot.id}
              </span>
            </>
          )
        }}
      />

      {/* ── Nearby ── */}
      <NearbyTabs plot={plot} />

      <ReserveTimeline plot={plot} />
      <VisitBand plot={plot} />
    </>
  )
}

/* distance strings from the catalogue → km ('On site' = 0; '750 m' = 0.75; '22.7 km' = 22.7) */
const toKm = (s) => {
  if (!s) return null
  if (/on site/i.test(s)) return 0
  const n = parseFloat(String(s).replace(/,/g, ''))
  if (Number.isNaN(n)) return null
  return /km/i.test(s) ? n : /\bm\b/i.test(s) ? n / 1000 : n
}

/* radar geometry (SVG units, 400 × 400, centre 200,200): rings are log-spaced so "on site" and
   137 km both fit; every place sits on the circle of its distance. */
const RINGS = [1, 5, 20, 50, 150] // km
const R0 = 26 // radius of "on site"
const R1 = 178 // radius of the outer ring
const rOf = (km) => R0 + (R1 - R0) * (Math.log10(1 + km) / Math.log10(1 + RINGS[RINGS.length - 1]))
const GOLDEN = 137.508 // degrees — spreads dots evenly round the circle

/**
 * #nearby — "the radar": category menu on the left (a dark highlight slides to the active one;
 * a pill row on phones). On the right a dark card: quick stats, then a radar with the plot at its
 * centre, distance rings (1 · 5 · 20 · 50 · 150 km) and every place as a dot on the ring of its
 * distance, with a slow light sweep — and beside it the list of places. Hover / focus a row or a dot
 * to pair them (the dot grows and shows its name). Places without a distance are listed only.
 */
function NearbyTabs({ plot }) {
  const [active, setActive] = useState(nearby.groups[0].id)
  const [hot, setHot] = useState(null)
  const menuRef = useRef(null)
  const [bar, setBar] = useState(null)
  const group = nearby.groups.find((g) => g.id === active)
  const items = group.items.map((it, i) => ({ ...it, n: i, km: toKm(it.distance) }))
  const placed = items.filter((it) => it.km != null).sort((a, b) => a.km - b.km)
  const closest = placed[0]
  const within20 = placed.filter((it) => it.km <= 20).length
  const GroupIcon = GROUP_ICONS[group.id] || MapPin
  const dots = placed.map((it, k) => {
    const a = ((-90 + k * GOLDEN) * Math.PI) / 180
    const r = rOf(it.km)
    return { ...it, x: 200 + r * Math.cos(a), y: 200 + r * Math.sin(a), k }
  })

  // sliding highlight behind the active category (desktop menu / phone pills alike)
  useEffect(() => {
    const measure = () => {
      const el = menuRef.current?.querySelector(`[data-tab="${active}"]`)
      if (el) setBar({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [active])

  return (
    <section id="nearby" aria-labelledby="nearby-title" className="section-pad overflow-hidden bg-sand">
      <div className="container-luxe grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,2fr)] lg:gap-12">
        {/* left: heading + categories */}
        <div>
          <Heading
            id="nearby-title"
            eyebrow="Nearby"
            title={`Everyday life around Plot ${plot.id}`}
            intro="Distances and drive times are from the estate, by road."
          />
          <Reveal delay={120} className="no-scrollbar -mx-4 mt-8 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
            <ul ref={menuRef} className="relative flex w-max gap-2 lg:w-auto lg:flex-col lg:gap-1" aria-label="Choose a category">
              {bar && <span className="nx-bar pointer-events-none absolute rounded-2xl bg-forest-deep" style={bar} aria-hidden="true" />}
              {nearby.groups.map((g) => {
                const Ico = GROUP_ICONS[g.id] || MapPin
                const on = g.id === active
                return (
                  <li key={g.id}>
                    <button
                      type="button"
                      data-tab={g.id}
                      aria-pressed={on}
                      onClick={() => {
                        setActive(g.id)
                        setHot(null)
                      }}
                      className={`relative z-10 flex w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm whitespace-nowrap transition-colors duration-300 lg:border-transparent lg:py-3 ${
                        on
                          ? `text-ivory ${bar ? 'border-transparent' : 'bg-forest-deep'}`
                          : 'border-forest/12 bg-ivory/60 text-forest hover:bg-ivory lg:bg-transparent'
                      }`}
                    >
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-full ${on ? 'bg-sand/10 text-gold-light' : 'bg-forest/5 text-gold-dark'}`}
                      >
                        <Ico className="size-4" aria-hidden="true" />
                      </span>
                      <span className="flex-1 font-semibold">{g.title}</span>
                      <span className={`text-xs tabular-nums ${on ? 'text-ivory/60' : 'text-stone'}`}>{g.items.length}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </Reveal>
        </div>

        {/* right: the radar card */}
        <Reveal delay={150} className="nx-card relative overflow-hidden rounded-[2rem] bg-forest-deep text-sand">
          <span className="nx-glow pointer-events-none absolute" aria-hidden="true" />
          <div key={active} className="relative p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="nx-in flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.2em] text-gold-light uppercase">
                <GroupIcon className="size-3.5" aria-hidden="true" /> {group.title}
              </p>
              <dl className="nx-in flex gap-2" style={{ '--k': 1 }}>
                {[
                  ['Places', items.length],
                  ['Within 20 km', within20],
                  ['Closest', closest ? closest.distance : '—'],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-full border border-sand/12 bg-sand/5 px-3 py-1.5 text-xs">
                    <dt className="sr-only">{k}</dt>
                    <dd className="whitespace-nowrap">
                      <span className="text-sand/55">{k} · </span>
                      <span className="font-semibold">
                        {typeof v === 'number' ? <CountUp key={`${active}-${k}`} value={v} duration={800} /> : v}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-center md:gap-8">
              {/* radar */}
              <div className="nx-radar relative mx-auto aspect-square w-full max-w-[26rem]" onPointerLeave={() => setHot(null)}>
                <span className="nx-sweep absolute inset-[5.5%] rounded-full" aria-hidden="true" />
                <svg
                  viewBox="0 0 400 400"
                  className="relative block size-full"
                  role="img"
                  aria-label={`${group.title}: ${placed.length} places by distance from Plot ${plot.id}`}
                >
                  {RINGS.map((km, i) => (
                    <g key={km} className="nx-ring" style={{ '--i': i }}>
                      <circle cx="200" cy="200" r={rOf(km)} pathLength="1" />
                      <text x="200" y={200 - rOf(km) - 5} textAnchor="middle">
                        {km} km
                      </text>
                    </g>
                  ))}
                  <line x1="200" y1="14" x2="200" y2="386" className="nx-axis" />
                  <line x1="14" y1="200" x2="386" y2="200" className="nx-axis" />
                  {dots.map((d) => {
                    const on = hot === d.n
                    const right = d.x < 200
                    return (
                      <g
                        key={d.name}
                        className="nx-dot"
                        data-on={on || undefined}
                        style={{ '--k': d.k }}
                        tabIndex={0}
                        role="button"
                        aria-label={`${d.name}, ${d.distance}`}
                        onPointerEnter={() => setHot(d.n)}
                        onFocus={() => setHot(d.n)}
                        onBlur={() => setHot(null)}
                      >
                        <circle cx={d.x} cy={d.y} r="14" fill="transparent" />
                        <circle cx={d.x} cy={d.y} r="9" className="nx-dot-halo" />
                        <circle cx={d.x} cy={d.y} r="4.5" className="nx-dot-core" />
                        {on && (
                          <g className="nx-dot-tip">
                            <text x={d.x + (right ? 14 : -14)} y={d.y - 8} textAnchor={right ? 'start' : 'end'} className="nx-tip-name">
                              {d.name.length > 30 ? `${d.name.slice(0, 29)}…` : d.name}
                            </text>
                            <text x={d.x + (right ? 14 : -14)} y={d.y + 8} textAnchor={right ? 'start' : 'end'} className="nx-tip-dist">
                              {d.distance}
                              {d.time ? ` · ${d.time}` : ''}
                            </text>
                          </g>
                        )}
                      </g>
                    )
                  })}
                  {/* the plot */}
                  <g className="nx-home">
                    <circle cx="200" cy="200" r="18" className="nx-home-ring" />
                    <circle cx="200" cy="200" r="18" className="nx-home-ring nx-home-ring-2" />
                    <circle cx="200" cy="200" r="16" className="nx-home-dot" />
                    <text x="200" y="200" dy="0.36em" textAnchor="middle" className="nx-home-num">
                      {plot.id}
                    </text>
                  </g>
                </svg>
              </div>

              {/* list */}
              <ol
                className="nx-list no-scrollbar max-h-[26rem] space-y-1 overflow-y-auto pr-1"
                aria-live="polite"
                onPointerLeave={() => setHot(null)}
              >
                {[...placed, ...items.filter((it) => it.km == null)].map((it, i) => (
                  <li
                    key={it.name}
                    className="nx-row flex items-center gap-3 rounded-xl px-3 py-2.5"
                    data-on={hot === it.n || undefined}
                    style={{ '--k': i }}
                    onPointerEnter={() => it.km != null && setHot(it.n)}
                  >
                    <span
                      className={`size-2 shrink-0 rounded-full ${it.km != null ? 'bg-gold-light' : 'border border-sand/40'}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 text-sm leading-snug text-sand/85">
                      {it.name}
                      {it.tag && (
                        <span className="ml-2 rounded-full border border-gold-light/30 px-1.5 py-0.5 text-[0.58rem] font-semibold text-gold-light">
                          {it.tag}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-display text-lg leading-none font-light whitespace-nowrap">{it.distance || '—'}</span>
                      <span className="mt-1 block text-[0.62rem] text-sand/45">{it.time || (it.distance ? 'by road' : 'on request')}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            {placed.length < items.length && (
              <p className="mt-4 text-[0.68rem] text-sand/45">
                Places with a hollow marker are listed in the catalogue without a distance — ask us on your visit.
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/** #reserve — the payment schedule as a vertical timeline whose line fills while you scroll. */
function ReserveTimeline({ plot }) {
  const { openLead } = useLeadModal()
  const { steps, flexible, corpus, totalDays } = pricing.reservation
  const sold = plot.status === 'sold'
  return (
    <section id="reserve" aria-labelledby="reserve-title" className="section-pad bg-sand-mid">
      <div className="container-luxe grid gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div className="lg:sticky lg:top-40 lg:self-start">
          <Heading
            id="reserve-title"
            eyebrow="How to reserve"
            title={`Make Plot ${plot.id} yours`}
            intro={`Price on request. Every plot follows the same schedule — booking to registration in ${totalDays} days.`}
          />
          <Reveal delay={200} className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" variant={sold ? 'outlineDark' : 'gold'} disabled={sold} onClick={() => openLead('plot', { plot })}>
              {sold ? 'This plot is sold' : `Reserve Plot ${plot.id}`}
            </Button>
            <Button size="lg" variant="outlineDark" onClick={() => openLead('priceSheet')}>
              Request price details
            </Button>
          </Reveal>
          <Reveal delay={260} className="mt-8 space-y-2 border-t border-forest/10 pt-6 text-sm leading-relaxed text-stone">
            <p>{flexible}</p>
            <p>{corpus}</p>
          </Reveal>
        </div>

        <ol className="relative pl-10 text-charcoal sm:pl-14">
          <ScrollLine orientation="y" className="left-[15px] text-forest sm:left-[19px]" />
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={80} className="pp-step relative pb-12 last:pb-0">
              <span className="absolute top-1 -left-10 grid size-8 place-items-center rounded-full bg-forest-deep text-xs font-semibold text-ivory ring-[6px] ring-sand-mid sm:-left-14 sm:size-10">
                {i + 1}
              </span>
              <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-gold-dark uppercase">{s.when}</p>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="font-display text-2xl font-light sm:text-3xl">{s.title}</h3>
                <p className="font-display text-xl font-light text-forest">{s.pay}</p>
              </div>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-stone">
                {i === 0 ? `The booking amount blocks Plot ${plot.id} in your name.` : s.text}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Dark band: see the plot in person (slow concentric rings breathe behind the text). */
function VisitBand({ plot }) {
  const { openLead } = useLeadModal()
  return (
    <section aria-labelledby="visit-title" className="relative isolate overflow-hidden bg-forest-deep py-20 text-sand md:py-24">
      <span
        className="pp-ring pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[30rem] rounded-full border border-gold-light/20"
        aria-hidden="true"
      />
      <span
        className="pp-ring pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[30rem] rounded-full border border-gold-light/20 [animation-delay:2.4s]"
        aria-hidden="true"
      />
      <div className="container-luxe text-center">
        <SplitWords
          id="visit-title"
          text={`See Plot ${plot.id} in person`}
          className="mx-auto mt-4 max-w-3xl text-[2.6rem] leading-[1.05] sm:text-6xl"
        />
        <Reveal delay={200}>
          <p className="mx-auto mt-4 max-w-md text-sand/75">Walk the boundary, see the views and meet the team. Free pickup on request.</p>
          <div className="mt-9 flex justify-center">
            <Button size="lg" variant="light" onClick={() => openLead('visit')}>
              Book a site visit
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
