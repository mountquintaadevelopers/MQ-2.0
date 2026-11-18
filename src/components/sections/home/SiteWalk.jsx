import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '../../ui/Button.jsx'
import { SplitWords } from '../../ui/Motion.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { Label } from './Label.jsx'
import { useLeadModal } from '../../../context/LeadModalContext.jsx'
import { masterPlan, plotPath, plots, siteWalk } from '../../../data/config.js'
import { PlanClouds, PlanLife } from '../../plots/PlanLife.jsx'

const M_PER_PX = 0.69 // plan scale, calibrated from the printed plot areas (same as the plot pages)
const ZOOM = 1.9
const [VX, , VW, VH] = masterPlan.viewBox.split(' ').map(Number)

/** Centre point of each plot outline, for "plots near this stop". */
const centres = plots.map((p) => {
  const pts = p.shape.points.split(' ').map((xy) => xy.split(',').map(Number))
  return { plot: p, x: pts.reduce((t, [x]) => t + x, 0) / pts.length, y: pts.reduce((t, [, y]) => t + y, 0) / pts.length }
})

const pad = (n) => String(n).padStart(2, '0')

/**
 * WALK THE ESTATE — the stops of a site visit on the REAL Phase 1 master plan. Pick a stop from the
 * row of tabs (or step with the arrows): the plan glides to its lettered marker and the text beside it
 * says what is there, how far it is from the gate (measured on the plan) and the closest plots.
 * Animated: a gold trail draws from the last stop to the new one with a walker travelling it while
 * the plan pans; the closest plots outline themselves; water, road lights and cloud shadows move.
 */
export function SiteWalk({ duo } = {}) {
  const { openLead } = useLeadModal()
  const [{ i, from }, setWalk] = useState({ i: 0, from: null })

  const stops = useMemo(
    () =>
      siteWalk.stops
        .map((s) => ({ ...s, m: masterPlan.markers.find((m) => m.id === s.marker) }))
        .filter((s) => s.m)
        .map((s, _, all) => {
          const gate = all[0].m
          const near = centres
            .map((c) => ({ ...c, d: Math.hypot(c.x - s.m.x, c.y - s.m.y) }))
            .sort((a, b) => a.d - b.d)
            .slice(0, 3)
            .map((c) => c.plot)
          return { ...s, fromGate: Math.round((Math.hypot(s.m.x - gate.x, s.m.y - gate.y) * M_PER_PX) / 10) * 10, near }
        }),
    []
  )
  const stop = stops[i]
  const go = (n) => {
    const next = (n + stops.length) % stops.length
    if (next !== i) setWalk({ i: next, from: i })
  }

  // where the marker sits on the plan (0–1), drives the CSS zoom/pan
  const fx = (stop.m.x - VX) / VW
  const fy = stop.m.y / VH

  return (
    <section aria-labelledby="walk-title" className="section-pad bg-forest-deep text-sand">
      <div className="container-luxe">
        {/* heading */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          {duo ? (
            <DuoTitle id="walk-title" title={duo.title ?? duo.main} light />
          ) : (
            <div>
              <Label index={5} tone="light">
                {siteWalk.eyebrow}
              </Label>
              <SplitWords as="h2" id="walk-title" text={siteWalk.title} className="mt-5 text-[2.35rem] leading-[1.08] sm:text-5xl" />
            </div>
          )}
          <p className="max-w-sm text-sm leading-relaxed text-sand/65" data-rv="up" style={{ '--rv-i': 1 }}>
            {siteWalk.intro}
          </p>
        </div>

        {/* stop tabs */}
        <div className="sw-tabs mt-10 lg:mt-12" role="tablist" aria-label="Stops on the walk" data-rv="up" style={{ '--rv-i': 2 }}>
          {stops.map((s, n) => (
            <button key={s.marker} type="button" role="tab" aria-selected={n === i} onClick={() => go(n)} className="sw-tab">
              <span className="sw-tab-letter">{s.marker}</span>
              {s.title}
            </button>
          ))}
        </div>

        {/* plan + stop */}
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
          <figure className="walk-view sw-view relative overflow-hidden rounded-2xl bg-white" data-rv="up" style={{ '--rv-i': 3 }}>
            <div className="walk-plan" style={{ '--k': ZOOM, '--fx': fx, '--fy': fy }}>
              {/* HD plan (catalogue export): the view zooms 1.9×, so it's drawn ~1,300px wide on desktop */}
              <picture>
                <source
                  srcSet={masterPlan.imageHdSrcSet || masterPlan.image}
                  sizes={`(min-width: 1024px) 1310px, ${Math.round(ZOOM * 100)}vw`}
                  type="image/webp"
                />
                <img
                  src={masterPlan.imageFallback}
                  alt="Phase 1 master plan of Mount Quintaa"
                  width={masterPlan.width}
                  height={masterPlan.height}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                />
              </picture>
              <svg viewBox={masterPlan.viewBox} className="absolute inset-0 h-full w-full" aria-hidden="true">
                <PlanLife />
                {stop.near.map((p, n) => (
                  <polygon key={`${i}-${p.id}`} points={p.shape.points} pathLength="1" className="walk-near" style={{ '--n': n }} />
                ))}
                {from !== null && <WalkTrail key={`${from}-${i}`} a={stops[from].m} b={stop.m} />}
                {stops.map((s, n) => (
                  <g key={s.marker} className="walk-marker" data-active={n === i || undefined} data-visited={n < i || undefined}>
                    {n === i && <circle cx={s.m.x} cy={s.m.y} r="6" className="plan-marker-ring" />}
                    <circle cx={s.m.x} cy={s.m.y} r={n === i ? 7 : 5.5} />
                    <text x={s.m.x} y={s.m.y + 2.2} textAnchor="middle">
                      {s.marker}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <PlanClouds />
          </figure>

          <div data-rv="up" style={{ '--rv-i': 4 }}>
            <div key={stop.marker} className="sw-stop" aria-live="polite">
              <p className="text-xs font-semibold tracking-[0.2em] text-gold-light uppercase tabular-nums">
                Stop {pad(i + 1)} <span className="text-sand/40">/ {pad(stops.length)}</span>
              </p>
              <h3 className="mt-3 text-3xl text-sand">{stop.title}</h3>
              <p className="mt-4 max-w-md leading-relaxed text-sand/75">{stop.text}</p>
              <dl className="mt-6 grid max-w-md grid-cols-2 gap-4 border-t border-sand/12 pt-5 text-sm">
                <div>
                  <dt className="text-[0.66rem] tracking-[0.16em] text-sand/45 uppercase">From the gate</dt>
                  <dd className="mt-1 text-sand">{i === 0 ? 'Start here' : `≈ ${stop.fromGate} m`}</dd>
                </div>
                <div>
                  <dt className="text-[0.66rem] tracking-[0.16em] text-sand/45 uppercase">Closest plots</dt>
                  <dd className="mt-1">
                    {stop.near.map((p, n) => (
                      <span key={p.id}>
                        {n > 0 && <span className="text-sand/35"> · </span>}
                        <Link to={plotPath(p)} className="text-sand underline decoration-gold/50 underline-offset-4 hover:decoration-gold">
                          {p.id}
                        </Link>
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => go(i - 1)} aria-label="Previous stop" className="sw-btn">
                <ArrowLeft className="size-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(i + 1)} aria-label="Next stop" className="sw-btn">
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <Button variant="light" className="ml-auto sm:ml-4" onClick={() => openLead('visit')}>
                {siteWalk.ctaLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** The leg just walked: a gold trail (gently curved) draws from stop a to stop b while a walker
 *  dot travels it, timed with the plan's 1.1s pan. */
function WalkTrail({ a, b }) {
  const motion = useRef(null)
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const bend = Math.min(len * 0.22, 36)
  const cx = (a.x + b.x) / 2 - (dy / len) * bend
  const cy = (a.y + b.y) / 2 + (dx / len) * bend
  const d = `M${a.x} ${a.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    motion.current?.beginElement?.()
  }, [])
  return (
    <g className="sw-trail">
      <path d={d} pathLength="1" className="sw-trail-glow" />
      <path d={d} pathLength="1" className="sw-trail-line" />
      <circle r="3.4" className="sw-walker">
        <animateMotion
          ref={motion}
          begin="indefinite"
          dur="1.1s"
          fill="freeze"
          path={d}
          calcMode="spline"
          keyPoints="0;1"
          keyTimes="0;1"
          keySplines="0.4 0 0.2 1"
        />
      </circle>
    </g>
  )
}
