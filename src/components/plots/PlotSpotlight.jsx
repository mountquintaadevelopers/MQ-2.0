import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Crown, Maximize2, Minimize2, Mountain } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { StatusPill } from './PlotDetail.jsx'
import { CENTRES, VIEW } from './PlotPageGeo.jsx'
import { PlanClouds } from './PlanLife.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { masterPlan, plotCategories, plots, pricing } from '../../data/config.js'
import { formatINR, formatSqft } from '../../lib/format.js'
import { scrollToY } from '../../lib/smoothScroll.js'
import { CountUp } from '../ui/CountUp.jsx'

export { CountUp }

const rise = (ms) => ({ style: { animationDelay: `${ms}ms` } })
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * Plot page hero (/view-plots/plot-N) — an Apple-style, scroll-driven scene on the HD master plan.
 *  Desktop (motion allowed): the section is tall and the scene stays pinned while you scroll —
 *   1. "The estate": the whole plan, "Plot N" large and centred over it;
 *   2. "Plot N": the camera dives onto the plot in step with the scroll, its outline draws itself;
 *   3. "Details": the size and the Reserve / price buttons settle in on the left.
 *      A rail on the right shows which step you are on.
 *  Phones / reduced motion: no pinning — the camera glides in on its own, the details follow below.
 * The other plots carry small number pins (labels only — the page stays on this plot). The <h1> is static (LCP).
 * Then a sticky section bar (PlotSubNav) with scroll-spy and a compact Reserve pill.
 */
export function PlotSpotlight({ plot }) {
  const { openLead } = useLeadModal()
  const [step, setStep] = useState(0) // 0 estate · 1 plot · 2 details (driven by the scene)
  const sold = plot.status === 'sold'
  const premium = plotCategories.premium.plots.includes(plot.id)
  const mountain = plotCategories.mountain.plots.includes(plot.id)
  const tagline = [formatSqft(plot.size), premium && 'Premium', mountain && 'Mountain view', ...(plot.features || [])]
    .filter(Boolean)
    .slice(0, 3)
    .join(' · ')

  const steps = ['The estate', `Plot ${plot.id}`, 'Details']

  return (
    <>
      <section id="overview" aria-labelledby="plot-title" className="ph relative isolate bg-forest-deep text-sand" data-step={step}>
        <div className="ph-sticky">
          <PlanStage plot={plot} onStep={setStep} />

          {/* 1 · the estate: title centred over the whole plan */}
          <div className="ph-intro">
            <span className="ph-intro-dim pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
            <div className="ph-intro-main">
              <div className="flex flex-wrap items-center gap-2 md:justify-center">
                <span className="animate-pop-in" {...rise(60)}>
                  <StatusPill status={plot.status} className="bg-sand" />
                </span>
                {premium && (
                  <span
                    className="inline-flex animate-pop-in items-center gap-1.5 rounded-full bg-[#c9a227] px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-charcoal"
                    {...rise(160)}
                  >
                    <Crown className="size-3.5" aria-hidden="true" /> Premium
                  </span>
                )}
                {mountain && (
                  <span
                    className="inline-flex animate-pop-in items-center gap-1.5 rounded-full bg-[#3d6a90] px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-white"
                    {...rise(260)}
                  >
                    <Mountain className="size-3.5" aria-hidden="true" /> Mountain view
                  </span>
                )}
              </div>
              {/* Not animated on load: the H1 is the page's LCP element. */}
              <h1 id="plot-title" className="ph-title mt-3 leading-[0.85] font-light tracking-[-0.035em] [font-size-adjust:none]">
                Plot {plot.id}
              </h1>
              <p className="mt-5 text-base text-sand/80 sm:text-lg">{tagline}</p>
            </div>
            <p className="ph-cue" aria-hidden="true">
              <span>Scroll to explore</span>
              <span className="ph-cue-line" />
            </p>
          </div>

          {/* 3 · details */}
          <div className="ph-content container-luxe relative z-10">
            <div className="ph-panel">
              <p
                className="ph-panel-title hidden font-display text-[4.25rem] leading-[0.85] font-light tracking-[-0.03em] md:block"
                aria-hidden="true"
              >
                Plot {plot.id}
              </p>
              {/* only the essentials: size, then the two actions */}
              <dl key={step === 2 ? 'in' : 'out'} className="mt-5 flex items-end gap-7">
                {[
                  ['sq ft', plot.size, 0],
                  ['acres', plot.size / 43560, 2],
                ].map(([label, value, dec], i) => (
                  <div key={label} className="flex items-baseline gap-2">
                    <dd className="display text-[1.85rem] leading-none text-sand">
                      <CountUp value={value} decimals={dec} delay={120 + i * 90} />
                    </dd>
                    <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-gold-light">{label}</dt>
                  </div>
                ))}
              </dl>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button variant={sold ? 'outlineLight' : 'light'} disabled={sold} onClick={() => openLead('plot', { plot })}>
                  {sold ? 'This plot is sold' : `Reserve Plot ${plot.id}`}
                </Button>
                <Button variant="outlineLight" className="text-[0.7rem] tracking-[0.16em] uppercase" onClick={() => openLead('priceSheet')}>
                  Price details
                </Button>
              </div>
              {!sold && <p className="mt-3.5 text-[0.8rem] text-sand/60">Reserve with {formatINR(pricing.reservation.advance)}</p>}
            </div>
          </div>

          {/* step rail (desktop scene) — click to jump to a step */}
          <ol className="ph-rail" aria-label="Scene steps">
            {steps.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  aria-current={step === i ? 'step' : undefined}
                  onClick={() => {
                    const sec = document.getElementById('overview')
                    const top = sec.getBoundingClientRect().top + window.scrollY
                    const run = sec.offsetHeight - window.innerHeight
                    scrollToY(top + run * [0, 0.42, 0.8][i])
                  }}
                  className="ph-rail-btn"
                >
                  <span className="ph-rail-dot" aria-hidden="true" />
                  <span className="ph-rail-label">{s}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <PlotSubNav plot={plot} />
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
    const wide = W >= 768
    const Z0 = Math.min((H * 0.9) / RATIO, W * 0.9)
    const Z1 = Math.min(wide ? W * 1.15 : W * 2.6, 1750)
    const Z = Z0 * Math.pow(Z1 / Z0, t) // zoom feels even when interpolated in log space
    const ax = W * (0.5 + ((wide ? 0.68 : 0.5) - 0.5) * t)
    const ay = H * (0.5 + ((wide ? 0.5 : 0.48) - 0.5) * t)
    const px = 0.5 + (fx - 0.5) * t
    const py = 0.5 + (fy - 0.5) * t
    return { s: Z / BASE, tx: ax - px * Z, ty: ay - py * Z * RATIO, unit: Z1 / vw }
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

    const measure = () => {
      const r = el.getBoundingClientRect()
      dims = { W: r.width, H: r.height }
      setSize(dims)
    }
    const frame = () => {
      raf = 0
      if (!mq.matches || !dims) return
      const r = section.getBoundingClientRect()
      const run = Math.max(1, section.offsetHeight - window.innerHeight)
      const p = clamp01(-r.top / run)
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
  const u = cam?.unit || 3 // screen px per plan unit when zoomed — pins are sized for that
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
          className="ph-toggle glass-dark absolute top-[5.5rem] right-4 z-20 flex items-center gap-2 rounded-full border border-sand/20 px-4 py-2.5 text-[0.68rem] font-semibold tracking-[0.14em] text-sand uppercase transition-colors hover:bg-sand hover:text-forest sm:right-6 md:top-28"
        >
          {mode === 'zoom' ? <Maximize2 className="size-3.5" aria-hidden="true" /> : <Minimize2 className="size-3.5" aria-hidden="true" />}
          {mode === 'zoom' ? 'See the whole estate' : `Back to Plot ${plot.id}`}
        </button>
      )}
    </div>
  )
}

const SECTIONS = [
  ['overview', 'Overview'],
  ['around', 'Around the plot'],
  ['amenities', 'Amenities'],
  ['nearby', 'Nearby'],
  ['reserve', 'How to reserve'],
]

/** Sticky section bar under the header — a pill slides to the section in view; Reserve pill on the right. */
function PlotSubNav({ plot }) {
  const { openLead } = useLeadModal()
  const [active, setActive] = useState('overview')
  const [pill, setPill] = useState(null)
  const listRef = useRef(null)
  const sold = plot.status === 'sold'

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    SECTIONS.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const measure = () => {
      const el = listRef.current?.querySelector(`[data-sec="${active}"]`)
      if (!el) return
      setPill({ left: el.offsetLeft, width: el.offsetWidth })
      // keep the active item visible when the bar scrolls sideways (phones)
      const bar = listRef.current.parentElement
      if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: el.offsetLeft - 16, behavior: 'smooth' })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [active])

  const go = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    scrollToY(el.getBoundingClientRect().top + window.scrollY - 128)
  }

  return (
    <nav aria-label="Plot sections" className="sticky top-[4.5rem] z-30 border-b border-forest/10 bg-sand/85 backdrop-blur-xl">
      <div className="container-luxe flex items-center gap-4">
        <div className="no-scrollbar min-w-0 flex-1 overflow-x-auto">
          <ul ref={listRef} className="relative flex w-max gap-1 py-2.5">
            {pill && (
              <span
                className="absolute top-2.5 bottom-2.5 rounded-full bg-forest-deep transition-[left,width] duration-500 ease-[var(--ease-luxe)]"
                style={{ left: pill.left, width: pill.width }}
                aria-hidden="true"
              />
            )}
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <button
                  type="button"
                  data-sec={id}
                  onClick={() => go(id)}
                  aria-current={active === id ? 'true' : undefined}
                  className={`relative z-10 h-9 rounded-full px-4 text-[0.7rem] font-semibold tracking-[0.14em] whitespace-nowrap uppercase transition-colors duration-300 ${
                    active === id ? (pill ? 'text-ivory' : 'bg-forest-deep text-ivory') : 'text-forest hover:text-gold-dark'
                  }`}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <span className="text-xs text-stone">
            Plot {plot.id} · {plot.size.toLocaleString('en-IN')} sq ft
          </span>
          <Button size="sm" disabled={sold} onClick={() => openLead('plot', { plot })}>
            {sold ? 'Sold' : 'Reserve'}
          </Button>
        </div>
      </div>
    </nav>
  )
}
