import { useEffect, useRef, useState } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { CENTRES, VIEW } from './PlotPageGeo.jsx'
import { PlanClouds } from './PlanLife.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { masterPlan, plotCategories, plotStatuses, plots, pricing } from '../../data/config.js'
import { formatINR, formatSqft } from '../../lib/format.js'
import { CountUp } from '../ui/CountUp.jsx'

export { CountUp }

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * Plot page hero (/view-plots/plot-N) - an Apple-style, scroll-driven scene on the HD master plan.
 *  Desktop: the words on the left, the plan on the right. With motion allowed the section is tall
 *  and the scene stays pinned while you scroll -
 *   1. "The estate": the plot's part of the plan on the right; on the left, a small caps line
 *      (status - category), "Plot N" and one sentence - the landing page's type (Jakarta / Poppins);
 *   2. "Plot N": the camera dives onto the plot (still on the right) in step with the scroll, its
 *      outline draws itself;
 *   3. "Details": a fact row (size, area, booking amount) and the Reserve button show up under the words.
 *  Phones / reduced motion: no pinning - the camera glides in on its own, the words and details follow below.
 * The other plots carry small number pins (labels only - the page stays on this plot). The <h1> is static (LCP).
 */
export function PlotSpotlight({ plot }) {
  const { openLead } = useLeadModal()
  const [step, setStep] = useState(0) // 0 estate · 1 plot · 2 details (driven by the scene)
  const sold = plot.status === 'sold'
  const premium = plotCategories.premium.plots.includes(plot.id)
  const mountain = plotCategories.mountain.plots.includes(plot.id)
  // one quiet caps line instead of badges: the status (green while open), then its category
  const kinds = [premium && 'Premium', mountain && 'Mountain view'].filter(Boolean)
  // one plain sentence: size, phase, and up to two things about where it sits
  const traits = (plot.features || []).slice(0, 2).map((f) => f.charAt(0).toLowerCase() + f.slice(1))
  const line = `${formatSqft(plot.size)} in Phase 1${traits.length ? ` - ${traits.join(', ')}` : ''}.`
  // the facts that show up with the actions
  const facts = [
    ['Plot size', <CountUp key="s" value={plot.size} delay={120} />, 'sq ft'],
    ['Area', <CountUp key="a" value={plot.size / 43560} decimals={2} delay={210} />, 'acres'],
    sold ? ['Status', plotStatuses.sold.label] : ['Book with', formatINR(pricing.reservation.advance), null, true],
  ]

  return (
    <>
      <section id="overview" aria-labelledby="plot-title" className="ph relative isolate bg-forest-deep text-forest" data-step={step}>
        <div className="ph-sticky">
          <PlanStage plot={plot} onStep={setStep} />

          {/* the words on the left (the plan is on the right): the plot's name and line from the start,
              its facts and the two actions showing up as you scroll */}
          <div className="ph-copy container-luxe">
            <div className="ph-intro-main">
              <p className="ph-eyebrow">
                <span className={plot.status === 'available' ? 'ph-open' : undefined}>{plotStatuses[plot.status].label}</span>
                {kinds.map((k) => (
                  <span key={k}> - {k}</span>
                ))}
              </p>
              {/* Not animated on load: the H1 is the page's LCP element. */}
              <h1 id="plot-title" className="ph-title">
                Plot {plot.id}
              </h1>
              <p className="ph-line">{line}</p>
            </div>

            {/* only the essentials: the facts, then the two actions */}
            <div className="ph-details">
              <dl key={step === 2 ? 'in' : 'out'} className="ph-facts">
                {facts.map(([label, value, unit, accent]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd className={accent ? 'is-accent' : undefined}>
                      {value}
                      {unit && <span className="ph-unit">{unit}</span>}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="ph-actions">
                <Button variant={sold ? 'outlineDark' : 'olive'} size="md" arrow={false} disabled={sold} onClick={() => openLead('plot', { plot })} className="ph-btn">
                  {sold ? 'This plot is sold' : `Reserve Plot ${plot.id}`}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

const BASE = 1000 // the plan layer's layout width (px); zoom is a transform on top of it
const RATIO = masterPlan.height / masterPlan.width

/**
 * The HD plan as the hero's backdrop: a translate + scale "camera" between the whole estate and
 * this plot. Desktop scene: driven by scroll progress (also published as --p on the section for
 * the CSS layers). Otherwise: glides in on its own; a toggle switches whole ⇄ plot.
 */
function PlanStage({ plot, onStep }) {
  const stageRef = useRef(null)
  const planRef = useRef(null)
  const [size, setSize] = useState(null) // { W, H }
  const [mode, setMode] = useState('whole') // time-based mode: 'whole' | 'zoom'
  const [scrub, setScrub] = useState(false)
  const [ready, setReady] = useState(false)
  const [vx, , vw, vh] = VIEW
  const c = CENTRES[plot.id]
  const fx = (c.x - vx) / vw
  const fy = c.y / vh

  // camera for a blend t ∈ [0,1] between the whole estate (0) and this plot (1)
  const camAt = (t, W, H) => {
    if (W < 768) {
      // phones: from the whole estate down onto the plot
      const Z0 = Math.min((H * 0.9) / RATIO, W * 0.9)
      const Z1 = Math.min(W * 2.6, 1750)
      const Z = Z0 * Math.pow(Z1 / Z0, t) // zoom feels even when interpolated in log space
      const px = 0.5 + (fx - 0.5) * t
      const py = 0.5 + (fy - 0.5) * t
      return { s: Z / BASE, tx: W * 0.5 - px * Z, ty: H * (0.5 - 0.02 * t) - py * Z * RATIO, unit: Z1 / vw }
    }
    // wide screens: the words are on the left; the plan fills the right part of the card - from
    // half-way across to the right edge, top to bottom - at every moment, its own faded edges kept off
    // the card, so there is never an empty strip. It starts already close (the plot's part of the
    // estate) and dives onto the plot as you scroll.
    const FX = 0.12 // the plan's faded edges (.ph-plan mask): 12% each side,
    const FY = 0.08 // 8% top and bottom
    const left = W * 0.5
    const Zs = Math.max((W - left) / (1 - 2 * FX), H / ((1 - 2 * FY) * RATIO)) * 1.02
    const Ze = Math.min(Math.max(W * 1.15, Zs * 1.5), 2400)
    const Z = Zs * Math.pow(Ze / Zs, t)
    const h = Z * RATIO
    // aim the plot at the middle of the right part, then slide just enough to keep the plan covering it
    const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(hi, lo))
    const tx = clamp(W * 0.68 - fx * Z, W - (1 - FX) * Z, left - FX * Z)
    const ty = clamp(H * 0.5 - fy * h, H - (1 - FY) * h, -FY * h)
    return { s: Z / BASE, tx, ty, unit: Ze / vw }
  }

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const section = el.closest('section')
    const mq = window.matchMedia('(min-width: 48rem) and (prefers-reduced-motion: no-preference)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let dims = null
    let raf = 0
    let last = -1

    // the scene pins just under the navbar (its sticky `top`) and stays pinned for the section's
    // height minus its own - measured once (and on resize), never read per frame
    const sticky = el.closest('.ph-sticky')
    const measure = () => {
      const r = el.getBoundingClientRect()
      dims = {
        W: r.width,
        H: r.height,
        pin: sticky ? parseFloat(getComputedStyle(sticky).top) || 0 : 0,
        run: Math.max(1, section.offsetHeight - (sticky?.offsetHeight || window.innerHeight)),
      }
      setSize(dims)
    }
    const frame = () => {
      raf = 0
      if (!mq.matches || !dims) return
      const r = section.getBoundingClientRect()
      const p = clamp01((dims.pin - r.top) / dims.run)
      section.style.setProperty('--p', p.toFixed(4))
      const cam = camAt(easeInOut(clamp01(p / 0.5)), dims.W, dims.H)
      if (planRef.current) planRef.current.style.transform = `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`
      const s = p < 0.22 ? 0 : p < 0.55 ? 1 : 2
      if (s !== last) {
        last = s
        onStep(s)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const setup = () => {
      measure()
      const on = mq.matches
      setScrub(on)
      section.toggleAttribute('data-scrub', on)
      if (on) {
        setReady(true)
        frame()
      } else {
        section.style.setProperty('--p', '1')
        onStep(2)
      }
    }

    setup()
    const ro = new ResizeObserver(() => {
      measure()
      onScroll()
    })
    ro.observe(el)
    window.addEventListener('scroll', onScroll, { passive: true })
    mq.addEventListener?.('change', setup)

    // phones / reduced motion: time-based glide
    let t1
    let t2
    if (!mq.matches) {
      if (reduced) {
        setMode('zoom')
        setReady(true)
      } else {
        t1 = setTimeout(() => setReady(true), 60)
        t2 = setTimeout(() => setMode('zoom'), 420)
      }
    }
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      mq.removeEventListener?.('change', setup)
      cancelAnimationFrame(raf)
      clearTimeout(t1)
      clearTimeout(t2)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plot.id])

  const cam = size ? camAt(mode === 'zoom' ? 1 : 0, size.W, size.H) : null
  const u = cam?.unit || 3 // screen px per plan unit when zoomed - pins are sized for that
  const pinR = 13 / u

  return (
    <div
      ref={stageRef}
      className="ph-stage"
      data-ready={ready || undefined}
      data-mode={scrub ? undefined : mode}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = stageRef.current.getBoundingClientRect()
        stageRef.current.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
        stageRef.current.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
      }}
    >
      <div className="ph-par">
        <div
          ref={planRef}
          className="ph-plan"
          style={{
            width: BASE,
            aspectRatio: `${masterPlan.width} / ${masterPlan.height}`,
            ...(!scrub && cam && { transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})` }),
          }}
        >
          {/* requested only once the page is up, so it never competes with the fonts and the <h1>;
              phones get the lighter 900px plan */}
          {size && (
            <picture>
              <source srcSet={masterPlan.imageHdSrcSet || masterPlan.image} sizes="(min-width: 48rem) 1600px, 500px" type="image/webp" />
              <img
                src={masterPlan.imageFallback}
                alt={`Phase 1 master plan with Plot ${plot.id} highlighted`}
                width={masterPlan.width}
                height={masterPlan.height}
                decoding="async"
                className="ph-img block h-auto w-full select-none"
                draggable="false"
              />
            </picture>
          )}
          <svg
            viewBox={masterPlan.viewBox}
            className="absolute inset-0 size-full"
            role="group"
            aria-label={`Phase 1 master plan, Plot ${plot.id} highlighted`}
          >
            <g className="ph-life" aria-hidden="true">
              {masterPlan.stream && <path d={masterPlan.stream} pathLength="1" className="ph-flow" />}
              {(masterPlan.roads || []).map((d, i) => (
                <path key={d} d={d} pathLength="1" className="ph-car" style={{ '--r': i }} />
              ))}
            </g>
            {/* this plot (keyed so its animations replay when you jump to another plot) */}
            <g key={plot.id} aria-hidden="true">
              <polygon points={plot.shape.points} className="ph-fill" />
              <polygon points={plot.shape.points} pathLength="1" className="ph-outline" />
            </g>
            {plots
              .filter((p) => p.id !== plot.id)
              .map((p, i) => {
                const pc = CENTRES[p.id]
                return (
                  <g key={p.id} className="ph-pin" data-status={p.status} style={{ '--i': i % 12 }} aria-hidden="true">
                    <circle cx={pc.x} cy={pc.y} r={pinR * 1.6} fill="transparent" />
                    <circle cx={pc.x} cy={pc.y} r={pinR} className="ph-pin-dot" />
                    <text x={pc.x} y={pc.y} dy="0.36em" textAnchor="middle" className="ph-pin-num" style={{ fontSize: pinR * 0.95 }}>
                      {p.id}
                    </text>
                  </g>
                )
              })}
            <g key={`me-${plot.id}`} className="ph-me" aria-hidden="true">
              <circle cx={c.x} cy={c.y} r={pinR * 1.7} className="ph-me-ring" />
              <circle cx={c.x} cy={c.y} r={pinR * 1.7} className="ph-me-ring ph-me-ring-2" />
              <circle cx={c.x} cy={c.y} r={pinR * 1.45} className="ph-me-dot" />
              <text x={c.x} y={c.y} dy="0.36em" textAnchor="middle" className="ph-me-num" style={{ fontSize: pinR * 1.35 }}>
                {plot.id}
              </text>
            </g>
          </svg>
        </div>
      </div>

      <PlanClouds className="pl-clouds-dark" />
      <span className="ph-shade pointer-events-none absolute inset-0" aria-hidden="true" />
      <span className="ph-sweep pointer-events-none absolute inset-y-0 -left-1/2 w-1/2" aria-hidden="true" />

      {!scrub && (
        <button
          type="button"
          onClick={() => setMode((m) => (m === 'zoom' ? 'whole' : 'zoom'))}
          aria-pressed={mode === 'whole'}
          className="ph-toggle absolute top-4 right-4 z-20 hidden items-center md:flex gap-2 rounded-full border border-forest/10 bg-white/90 px-4 py-2.5 text-[0.68rem] font-semibold tracking-[0.14em] text-forest uppercase shadow-[0_8px_20px_-10px_rgba(29,30,28,0.35)] transition-colors hover:bg-forest hover:text-white sm:right-6 md:top-6"
        >
          {mode === 'zoom' ? <Maximize2 className="size-3.5" aria-hidden="true" /> : <Minimize2 className="size-3.5" aria-hidden="true" />}
          {mode === 'zoom' ? 'See the whole estate' : `Back to Plot ${plot.id}`}
        </button>
      )}
    </div>
  )
}
