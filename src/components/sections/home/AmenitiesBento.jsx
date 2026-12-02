import { useEffect, useRef, useState } from 'react'
import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { Footprints } from 'lucide-react'
import { Icon } from '../../ui/icons.jsx'
import { Reveal } from '../../ui/Reveal.jsx'
import { GlowRing } from '../../ui/GlowRing.jsx'
import { PhoneText } from '../../ui/PhoneText.jsx'
import { useInView } from '../../../hooks/useInView.js'
import { CENTRES, metres, pointOf, walkMin } from '../../plots/PlotPageGeo.jsx'
import { amenities, estateAmenities, masterPlan, plots } from '../../../data/config.js'

const CYCLE_MS = 4000 // how long each amenity stays in the phone

/** App-icon colours per amenity icon key: [light, dark] for a top-to-bottom gradient. */
const TILE = {
  clubhouse: ['#5f8416', '#355001'], // the logo's green
  waves: ['#62c8e8', '#1d84bf'],
  flower: ['#f4a8be', '#d2557e'],
  droplets: ['#52c6b5', '#16897b'],
  gazebo: ['#d2a273', '#8a5a33'],
  roundabout: ['#f7c460', '#de8d1d'],
  turf: ['#89d76f', '#2e9a43'],
  kids: ['#ffa06a', '#ec5b33'],
  cart: ['#b797f3', '#744ecf'],
  tank: ['#74acff', '#2b66d6'],
  route: ['#80837e', '#30322f'],
  landmark: ['#d9c49a', '#9c8457'],
}
const tileStyle = (icon) => {
  const [c1, c2] = TILE[icon] || TILE.clubhouse
  return { '--c1': c1, '--c2': c2 }
}
/** Wrap v into [-n/2, n/2). */
const wrap = (v, n) => ((((v + n / 2) % n) + n) % n) - n / 2

/**
 * A stat ("12", "3 min") whose number counts up from 0 every time it scrolls into view
 * and resets when it leaves. Server HTML and reduced-motion visitors get the final value; screen
 * readers always read the final value.
 */
function StatValue({ value, run }) {
  const parts = value.match(/^(\D*)(\d+)(.*)$/) // prefix · number · suffix
  const [shown, setShown] = useState(null) // null = show the final value
  useEffect(() => {
    if (!parts || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!run) {
      setShown(0)
      return
    }
    const target = Number(parts[2])
    let raf
    let t0
    const tick = (t) => {
      t0 ??= t
      const p = Math.min(1, (t - t0) / 1300)
      setShown(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, value]) // eslint-disable-line react-hooks/exhaustive-deps -- parts derives from value
  return (
    <>
      <span aria-hidden="true">{parts && shown != null ? `${parts[1]}${shown}${parts[3]}` : value}</span>
      <span className="sr-only">{value}</span>
    </>
  )
}

/** One amenity on the phone's screen: its icon flies in and draws itself, then name, why and walk. */
function AmenityCard({ a, state, dir }) {
  return (
    <div className={`ae-card ${state}`} style={{ '--dir': dir, '--chars': a.title.length, ...tileStyle(a.icon) }}>
      <span className="ae-card-glow" />
      <span className="ae-card-icon">
        <GlowRing />
        <Icon name={a.icon} className="size-[50%]" strokeWidth={1.6} />
      </span>
      <p className="ae-card-name">{a.title}</p>
      <p className="ae-card-why">{a.why}</p>
      <span className="ae-walk-label">
        <Footprints className="size-[1.1em]" /> {a.walkLabel}
      </span>
    </div>
  )
}

/**
 * Home - "What's on the estate": a phone with a conveyor of amenity tiles running behind it.
 *  • Centred eyebrow + heading, a phone in the middle (cropped at the bottom). All twelve amenity
 *    tiles sit in a row that steps right → left: the tile beside the phone slides in behind it and,
 *    at the same moment, its big icon flies onto the screen and draws itself, a light running round
 *    its edge - so the movement "into" the phone is visible. The one it replaces slides out to the
 *    left and its tile re-appears on that side.
 *  • On the screen: one amenity at a time - icon, name, why it matters (amenities.items[].why) and
 *    the average walk to it from a Phase 1 plot (straight line on the master plan, all 33 plots).
 *    An amenity without a point on the plan shows "Up to N min", N being the longest walk anywhere in
 *    the estate (it is inside the estate, so never more).
 *  • Moves on every CYCLE_MS; paused on hover and off-screen; swipe the phone or tap a side tile to
 *    move; never automatic for reduced-motion visitors.
 *  • Below: the numbers that matter, the intro and "Explore plots". The full list (with walks) is in
 *    the HTML for screen readers and search engines; the moving parts are decorative.
 */
export function AmenitiesBento() {
  const items = amenities.items
  const n = items.length
  // walks from every Phase 1 plot, measured on the master plan
  const centres = plots.map((p) => CENTRES[p.id])
  const avgFromPlots = (pt) => centres.reduce((sum, c) => sum + metres(c, pt), 0) / centres.length
  const everywhere = [...centres, ...masterPlan.markers]
  const longest = Math.max(...centres.flatMap((c) => everywhere.map((q) => metres(c, q)))) // the longest walk in the estate
  const apps = items.map((it, i) => {
    const at = estateAmenities[i]?.at
    const pt = at ? pointOf(at) : null
    const m = pt ? avgFromPlots(pt) : null
    const mins = walkMin(m ?? longest)
    return { ...it, pt, m, mins, walkLabel: m == null ? `Up to ${mins} min walk` : `${mins} min walk` }
  })

  // the summary under the phone - derived from the same plan distances, never typed in
  const mapped = apps.filter((a) => a.m != null)
  const nearest = mapped.length ? mapped.reduce((a, b) => (b.m < a.m ? b : a)) : null
  // the longest walk from any plot to any amenity on the plan - so every amenity is within it
  const worst = mapped.length ? Math.max(...centres.flatMap((c) => mapped.map((a) => metres(c, a.pt)))) : null
  const stats = [
    { value: String(n), label: 'amenities' },
    nearest && { value: `${walkMin(nearest.m)} min`, label: `walk to the ${(nearest.short || nearest.title).toLowerCase()}` },
    worst != null && { value: `${walkMin(worst)} min`, label: 'to every amenity' },
  ].filter(Boolean)

  // which amenity is in the phone; `prev` lingers for its exit animation
  const [view, setView] = useState({ active: 0, prev: null, dir: 1 })
  const [hover, setHover] = useState(false)
  const [offscreen, setOffscreen] = useState(true)
  const [said, setSaid] = useState('') // screen-reader announcement - only after a visitor's own move
  const announce = useRef(false)
  const reduce = useRef(false)
  const step = (d) => setView((v) => ({ active: (v.active + d + n) % n, prev: v.active, dir: d }))
  const goTo = (i, d) => setView((v) => (v.active === i ? v : { active: i, prev: v.active, dir: d }))
  const userMove = (fn) => {
    announce.current = true
    fn()
  }
  useEffect(() => {
    if (announce.current) {
      announce.current = false
      setSaid(`${apps[view.active].title}: ${apps[view.active].walkLabel}`)
    }
    if (view.prev == null) return
    const t = setTimeout(() => setView((v) => ({ ...v, prev: null })), 650)
    return () => clearTimeout(t)
  }, [view.active]) // eslint-disable-line react-hooks/exhaustive-deps -- apps derive from static config

  const ref = useRef(null)
  const stageRef = useRef(null)
  const [statsRef, statsIn] = useInView({ once: false, threshold: 0.5, rootMargin: '0px' }) // counts again on every visit
  const [inView, setInView] = useState(false)
  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold: 0.25 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  // move on by itself while on screen (restarts the count after every change, so a visitor's own
  // move always gets a full turn)
  useEffect(() => {
    if (!inView || hover || offscreen || reduce.current) return
    const t = setTimeout(() => step(1), CYCLE_MS)
    return () => clearTimeout(t)
  }, [view.active, inView, hover, offscreen]) // eslint-disable-line react-hooks/exhaustive-deps

  // swipe the phone
  const swipe = useRef(null)
  const onDown = (e) => (swipe.current = { x: e.clientX })
  const onUp = (e) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 30) userMove(() => step(dx < 0 ? 1 : -1))
  }

  return (
    <section ref={ref} aria-labelledby="ae-title" className="ae section-pad overflow-hidden bg-white" data-in={inView || undefined}>
      <div className="container-luxe text-center">
        <p className="ae-eyebrow font-hero text-[clamp(0.85rem,1vw,0.95rem)] font-normal tracking-[0.01em] text-stone/70">{n} amenities</p>
        <h2 id="ae-title" className="ae-title mt-1 font-hero text-forest">
          {amenities.title}
        </h2>
      </div>

      {/* for screen readers and search engines: every amenity, why it matters and the walk */}
      <ul className="sr-only">
        {apps.map((a) => (
          <li key={a.title}>
            {a.title}: {a.why} Average walk from a plot: {a.walkLabel}.
          </li>
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>

      {/* the stage: conveyor of tiles + the phone, cropped at the bottom */}
      <div
        ref={stageRef}
        className="ae-stage relative mx-auto mt-6 max-w-[88rem] overflow-clip lg:mt-8"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
        onPointerLeave={() => setHover(false)}
      >
        <span className="ae-floor" aria-hidden="true" />

        {items.map((it, i) => {
          const s = wrap(i - view.active, n) // 0 = in the phone, + to the right, − to the left
          return (
            <span
              key={it.title}
              className="ae-tile"
              data-x={Math.abs(s)}
              style={{ '--dir': Math.sign(s), '--x': Math.abs(s) }}
              aria-hidden="true"
              onClick={() => s !== 0 && userMove(() => goTo(i, s > 0 ? 1 : -1))}
            >
              <span className="ae-tile-face" style={tileStyle(it.icon)}>
                <Icon name={it.icon} className="ae-tile-glyph" strokeWidth={1.6} />
              </span>
            </span>
          )
        })}

        <div className="ae-phone">
          <div className="ae-screen" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (swipe.current = null)}>
            <span className="ae-island" aria-hidden="true" />
            <div className="ae-status" aria-hidden="true">
              <span>Phase 1</span>
              <span className="ae-battery" />
            </div>
            <p className="ae-from" aria-hidden="true">
              <Footprints className="size-[1em]" /> Average walk from a plot
            </p>

            <div className="ae-stagecard" aria-hidden="true">
              {view.prev != null && <AmenityCard key={`out-${view.prev}`} a={apps[view.prev]} state="is-out" dir={view.dir} />}
              <AmenityCard key={`in-${view.active}`} a={apps[view.active]} state="is-in" dir={view.dir} />
            </div>
          </div>
        </div>
      </div>

      <div className="container-luxe">
        {/* the numbers that matter, then the story, then one clear next step */}
        <dl ref={statsRef} className="ae-stats mx-auto mt-6 grid max-w-3xl lg:mt-8" style={{ '--cols': stats.length }}>
          {stats.map((s, k) => (
            <Reveal key={s.label} delay={k * 110} className="ae-stat">
              <dt>{s.label}</dt>
              <dd>
                <StatValue value={s.value} run={statsIn} />
              </dd>
            </Reveal>
          ))}
        </dl>

        <Reveal delay={200}>
          <p className="sec-sub mx-auto mt-5 max-w-xl text-center text-[0.95rem] leading-7 text-stone lg:mt-6">
            <PhoneText short={amenities.introShort}>{amenities.intro}</PhoneText>
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/view-plots"
              className="btn glass-btn glass-olive inline-flex h-11 items-center rounded-full border border-transparent px-7 text-sm font-semibold active:scale-[0.98]"
            >
              Explore plots
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
