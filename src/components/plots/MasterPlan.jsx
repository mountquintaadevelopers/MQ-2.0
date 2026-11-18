import { useEffect, useRef, useState } from 'react'
import { Maximize2, Minus, MousePointerClick, Plus } from 'lucide-react'
import { masterPlan, plotStatuses } from '../../data/config.js'
import { formatSqft } from '../../lib/format.js'
import { PlanClouds, PlanLife } from './PlanLife.jsx'

const ZOOMS = [1, 1.5, 2, 2.75]

/**
 * Interactive master plan — the cleaned Phase 1 plan shown as drawn (its own lawns, plot numbers and
 * sizes), with a traced, clickable outline per plot.
 *  • Available plots stay natural; reserved / sold get a light gold / grey wash; filtered-out plots fade.
 *  • Animated: the plan settles into focus and outlines draw in plot-by-plot when it scrolls into
 *    view; then it stays alive (water down the nala, lights on the roads, drifting cloud shadows,
 *    available plots twinkling); hover glow, and a pulsing wash + ripple on the selected plot.
 *  • Hover (mouse) / focus (keyboard) shows a price tooltip; click / tap / Enter selects.
 *  • Lettered amenity markers (A–J) are hoverable and labelled — the plan's own legend is removed.
 *  • Zoom (+ / − / fit) inside a scrollable frame so small plots stay tappable on phones.
 */
// `highlight` (Set of plot ids, optional): those plots get a pulsing gold outline (map views).
// `categories` (optional): { premium: Set, mountain: Set } → plots coloured gold / slate blue
// (View Plots page). Sold / reserved always show grey.
// `landscape`: on tablet/desktop the plan is turned a quarter-turn anticlockwise (entrance on the
// left) to fill a wide screen; phones keep the portrait plan. Zoom is off in landscape.
export function MasterPlan({
  plots,
  selectedId,
  onSelect,
  matches,
  highlight,
  categories,
  landscape = false,
  compareIds = [],
  focusMarker,
  onMarker,
}) {
  const frameRef = useRef(null)
  const wrapRef = useRef(null)
  const [zoom, setZoom] = useState(0)
  const [tip, setTip] = useState(null) // { plot | marker, x, y, below }
  // When the filters change, the plots that now match flash briefly.
  const [flash, setFlash] = useState(false)
  const firstMatches = useRef(true)
  useEffect(() => {
    if (firstMatches.current) {
      firstMatches.current = false
      return
    }
    if (!matches) return
    setFlash(true)
    const t = setTimeout(() => setFlash(false), 950)
    return () => clearTimeout(t)
  }, [matches])

  // Entrance animation: 'static' (SSR / no JS / reduced motion) → 'pending' → 'run' (in view) → 'done'
  const [anim, setAnim] = useState('static')

  useEffect(() => {
    const el = frameRef.current
    if (!el || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setAnim('pending')
    let t
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        setAnim('run')
        t = setTimeout(() => setAnim('done'), plots.length * 35 + 1100)
      },
      { threshold: 0.25 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [plots.length])

  const scale = ZOOMS[zoom]

  // Keep the selected plot in view when zoomed in (or when a plot is picked from the list).
  useEffect(() => {
    const frame = frameRef.current
    if (!frame || scale === 1) return
    const el = selectedId && frame.querySelector(`[data-plot="${selectedId}"]`)
    if (!el) return
    const id = requestAnimationFrame(() => {
      const f = frame.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      frame.scrollTo({
        left: frame.scrollLeft + r.left - f.left - (f.width - r.width) / 2,
        top: frame.scrollTop + r.top - f.top - (f.height - r.height) / 2,
        behavior: 'smooth',
      })
    })
    return () => cancelAnimationFrame(id)
  }, [scale, selectedId])

  const changeZoom = (next) => {
    const frame = frameRef.current
    const clamped = Math.max(0, Math.min(ZOOMS.length - 1, next))
    if (frame && !selectedId) {
      // zoom around the visible centre
      const k = ZOOMS[clamped] / scale
      const cx = frame.scrollLeft + frame.clientWidth / 2
      const cy = frame.scrollTop + frame.clientHeight / 2
      requestAnimationFrame(() => {
        frame.scrollLeft = cx * k - frame.clientWidth / 2
        frame.scrollTop = cy * k - frame.clientHeight / 2
      })
    }
    setTip(null)
    setZoom(clamped)
  }

  const place = (target) => {
    const wrap = wrapRef.current.getBoundingClientRect()
    const r = target.getBoundingClientRect()
    const x = Math.min(Math.max(r.left + r.width / 2 - wrap.left, 110), wrap.width - 110)
    const below = r.top - wrap.top < 130
    return { x, y: below ? r.bottom - wrap.top + 8 : r.top - wrap.top - 8, below }
  }

  const showTip = (e, plot, force) => {
    if (!force && !window.matchMedia('(hover: hover)').matches) return
    setTip({ plot, ...place(e.currentTarget) })
  }

  const onKey = (e, fn) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fn()
    }
  }

  const focused = focusMarker && masterPlan.markers.find((m) => m.id === focusMarker)

  return (
    <figure
      ref={wrapRef}
      className={`relative ${landscape ? 'plan-land' : ''}`}
      data-zoomed={zoom > 0 || undefined}
      data-anim={anim}
      style={{ '--pw': masterPlan.width, '--ph': masterPlan.height }}
    >
      <div
        ref={frameRef}
        className="plan-frame relative overflow-auto overscroll-contain rounded-xl border border-forest/15 bg-white shadow-[0_30px_60px_-40px_rgba(29,30,28,0.45)]"
        style={{ aspectRatio: `${masterPlan.width} / ${masterPlan.height}` }}
        onScroll={() => tip && setTip(null)}
        onPointerMove={(e) => {
          const fig = wrapRef.current
          if (!fig || e.pointerType !== 'mouse') return
          const r = fig.getBoundingClientRect()
          fig.style.setProperty('--mx', `${e.clientX - r.left}px`)
          fig.style.setProperty('--my', `${e.clientY - r.top}px`)
        }}
      >
        <div style={{ width: `${scale * 100}%` }} className="plan-rot relative">
          {/* Plan image as a real <img> so it lazy-loads (an SVG <image> would load with the page). */}
          <picture>
            <source srcSet={masterPlan.imageHdSrcSet || masterPlan.image} sizes="(min-width: 48rem) 1000px, 100vw" type="image/webp" />
            <img
              src={masterPlan.imageFallback}
              width={masterPlan.width}
              height={masterPlan.height}
              loading="lazy"
              decoding="async"
              alt=""
              draggable="false"
              className="block h-auto w-full select-none"
            />
          </picture>
          <svg
            viewBox={masterPlan.viewBox}
            className="plan-svg absolute inset-0 block h-full w-full select-none"
            data-anim={anim}
            role="group"
            aria-label={`Phase 1 master plan with ${plots.length} plots. Use Tab to move between plots and Enter to see price details.`}
          >
            {/* living plan: water down the nala, lights on the roads (once the plan has come into view) */}
            {(anim === 'run' || anim === 'done') && <PlanLife />}
            <g onPointerLeave={() => setTip(null)}>
              {plots.map((plot, i) => {
                const status = plotStatuses[plot.status]
                const selected = plot.id === selectedId
                const dim = matches && !matches.has(plot.id)
                const comparing = compareIds.includes(plot.id)
                const center = centroid(plot.shape.points)
                const label = `Plot ${plot.id}, ${formatSqft(plot.size)}, ${status.label}${plot.features?.length ? `, ${plot.features.join(', ')}` : ''}${dim ? ', outside current filters' : ''}`
                return (
                  <g
                    key={plot.id}
                    data-plot={plot.id}
                    role="button"
                    tabIndex={0}
                    aria-label={label}
                    aria-pressed={selected}
                    onClick={() => onSelect(plot)}
                    onKeyDown={(e) => onKey(e, () => onSelect(plot))}
                    onPointerEnter={(e) => showTip(e, plot)}
                    onFocus={(e) => showTip(e, plot, true)}
                    onBlur={() => setTip(null)}
                    className="plot-hotspot cursor-pointer outline-none"
                    data-status={plot.status}
                    data-dim={dim || undefined}
                    data-highlight={highlight?.has(plot.id) || undefined}
                    data-cat={catOf(categories, plot.id)}
                    data-flash={(flash && matches?.has(plot.id)) || undefined}
                    data-selected={selected || undefined}
                  >
                    <polygon
                      points={plot.shape.points}
                      pathLength="1"
                      style={{ '--plot-fill': status.color, '--i': i }}
                      className="plot-shape"
                      strokeLinejoin="round"
                    />
                    {selected && <circle cx={center.x} cy={center.y} r="6" className="plot-ripple" aria-hidden="true" />}
                    {comparing && <CompareBadge center={center} />}
                  </g>
                )
              })}
            </g>

            {/* Amenity markers (A–J) — replace the plan's removed legend */}
            <g>
              {masterPlan.markers.map((m, mi) => (
                <g
                  key={m.id}
                  className="plan-marker cursor-pointer outline-none"
                  data-active={focusMarker === m.id || undefined}
                  role="button"
                  tabIndex={0}
                  aria-label={`${m.id}: ${m.label}`}
                  onPointerEnter={(e) => window.matchMedia('(hover: hover)').matches && setTip({ marker: m, ...place(e.currentTarget) })}
                  onPointerLeave={() => setTip(null)}
                  onFocus={(e) => setTip({ marker: m, ...place(e.currentTarget) })}
                  onBlur={() => setTip(null)}
                  onClick={(e) => {
                    setTip({ marker: m, ...place(e.currentTarget) })
                    onMarker?.(m.id)
                  }}
                  onKeyDown={(e) => onKey(e, () => onMarker?.(m.id))}
                >
                  <circle cx={m.x} cy={m.y} r="12" fill="transparent" />
                  <circle cx={m.x} cy={m.y} r="6.5" className="plan-marker-ring" style={{ animationDelay: `${mi * 0.45}s` }} />
                  <circle cx={m.x} cy={m.y} r="6.5" className="plan-marker-dot" />
                  <text x={m.x} y={m.y} dy="0.35em" textAnchor="middle" className="plan-marker-letter">
                    {m.id}
                  </text>
                </g>
              ))}
            </g>

            {focused && (
              <g aria-hidden="true" className="pointer-events-none">
                <circle cx={focused.x} cy={focused.y} r="9" className="marker-pulse" />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Light sweep (once, as the plan draws in) + cursor spotlight */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl" aria-hidden="true">
        {(anim === 'run' || anim === 'done') && <PlanClouds />}
        {anim === 'run' && <span className="plan-sweep absolute inset-y-0 -left-1/3 w-1/3" />}
        <span className="plan-spotlight absolute inset-0" />
      </div>

      {/* First-use hint */}
      {!selectedId && (
        <p className="pointer-events-none absolute top-3 left-3 inline-flex max-w-[60%] animate-fade-in items-center gap-2 rounded-full bg-forest/90 py-1.5 pr-3.5 pl-2.5 text-xs font-semibold text-sand shadow-lg backdrop-blur">
          <MousePointerClick className="size-4 shrink-0 text-gold" aria-hidden="true" />
          Tap any plot for details &amp; how to reserve
        </p>
      )}

      {/* Zoom controls */}
      <div className="plan-zoom absolute top-3 right-3 flex flex-col overflow-hidden rounded-xl border border-forest/15 bg-[#faf8f4]/95 shadow-sm backdrop-blur">
        {[
          ['Zoom in', Plus, () => changeZoom(zoom + 1), zoom === ZOOMS.length - 1],
          ['Zoom out', Minus, () => changeZoom(zoom - 1), zoom === 0],
          ['Fit plan to frame', Maximize2, () => changeZoom(0), zoom === 0],
        ].map(([label, Ico, fn, disabled]) => (
          <button
            key={label}
            type="button"
            onClick={fn}
            disabled={disabled}
            aria-label={label}
            title={label}
            className="grid size-10 place-items-center border-b border-forest/10 text-forest transition-colors last:border-0 hover:bg-forest/5 disabled:opacity-35"
          >
            <Ico className="size-4" aria-hidden="true" />
          </button>
        ))}
      </div>

      {tip?.plot && <PlotTooltip {...tip} cat={catOf(categories, tip.plot.id)} />}
      {tip?.marker && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 animate-fade-in rounded-full bg-charcoal/95 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-sand shadow-lg"
          style={{ left: tip.x, top: tip.y, transform: `translate(-50%, ${tip.below ? '0' : '-100%'})` }}
        >
          <span className="text-gold">{tip.marker.id}</span> · {tip.marker.label}
        </div>
      )}

      <figcaption className="sr-only">Phase 1 master plan</figcaption>
    </figure>
  )
}

/** 'premium' | 'mountain' | 'both' | undefined */
function catOf(categories, id) {
  if (!categories) return undefined
  const p = categories.premium?.has(id)
  const m = categories.mountain?.has(id)
  return p && m ? 'both' : p ? 'premium' : m ? 'mountain' : undefined
}

const CAT_LABEL = { premium: 'Premium', mountain: 'Mountain view', both: 'Premium · Mountain view' }

function PlotTooltip({ plot, x, y, below, cat }) {
  const status = plotStatuses[plot.status]
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-10 w-[210px] animate-fade-in rounded-xl bg-charcoal/95 px-3.5 py-3 text-sand shadow-xl"
      style={{ left: x, top: y, transform: `translate(-50%, ${below ? '0' : '-100%'})` }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="display text-xl leading-none">Plot {plot.id}</span>
        <span className="inline-flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-sand/80">
          <span className="size-2 rounded-full" style={{ background: status.color }} aria-hidden="true" />
          {status.label}
        </span>
      </div>
      <p className="mt-2 text-base font-semibold text-gold">{formatSqft(plot.size)}</p>
      {cat && <p className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-gold-light">{CAT_LABEL[cat]}</p>}
      {plot.features?.length > 0 && <p className="mt-1 text-[0.7rem] text-sand/70">{plot.features.join(' · ')}</p>}
      <p className="mt-1.5 text-[0.65rem] uppercase tracking-[0.14em] text-sand/55">Click for details</p>
    </div>
  )
}

/** Area centroid of a polygon "x,y x,y …" string — where the plot number sits. */
function centroid(points) {
  const pts = points
    .trim()
    .split(/\s+/)
    .map((p) => p.split(',').map(Number))
  let a = 0
  let cx = 0
  let cy = 0
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[(i + 1) % pts.length]
    const f = x0 * y1 - x1 * y0
    a += f
    cx += (x0 + x1) * f
    cy += (y0 + y1) * f
  }
  if (!a) return { x: pts[0][0], y: pts[0][1] }
  return { x: cx / (3 * a), y: cy / (3 * a) }
}

/** Small gold "compare" tick, above-right of the plot number. */
function CompareBadge({ center }) {
  const x = center.x + 13
  const y = center.y - 13
  return (
    <g className="pointer-events-none" aria-hidden="true">
      <circle cx={x} cy={y} r="7" fill="#b5a285" stroke="#fff" strokeWidth="1.5" />
      <path
        d={`M${x - 3} ${y} l2 2.2 l4 -4.4`}
        fill="none"
        stroke="#151514"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}
