import { useEffect, useMemo, useRef, useState } from 'react'
import { masterPlan, plotStatuses } from '../../data/config.js'
import { formatSqft } from '../../lib/format.js'

/**
 * "Genplan" master plan for the View Plots page - the plan as a dark, full-bleed screen with a
 * white numbered pin on every plot and pill labels for the amenities.
 *  • Hover (mouse) / focus (keyboard) a plot → its outline draws itself (no pop-up card).
 *    Click / tap / Enter opens the plot's page straight away.
 *  • Reveal (`play`): the plan settles, the pins and amenity pills fade in together and a gold light
 *    sweeps across - all on the GPU, so nothing is redrawn per frame while the page scrolls. A warm
 *    "torch" follows the cursor. Without `play` the reveal runs when the plan scrolls into view.
 *  • Tablet/desktop: the plan is turned a quarter-turn (entrance on the left) to fill the screen;
 *    pins and labels are turned back so they stay upright. Phones keep the portrait plan.
 */
export function GenPlan({ plots, matches, categories, selectedId, onSelect, play }) {
  const figRef = useRef(null)
  const [hover, setHover] = useState(null) // id of the plot under the pointer / keyboard focus
  const [anim, setAnim] = useState('static')
  const controlled = play !== undefined

  // pins land in order of distance from the entrance - a wave across the estate
  const waves = useMemo(() => {
    const gate = masterPlan.markers.find((m) => m.id === 'A') || { x: 0, y: 0 }
    const d = plots.map((p) => {
      const c = centroid(p.shape.points)
      return Math.hypot(c.x - gate.x, c.y - gate.y)
    })
    const max = Math.max(...d)
    return Object.fromEntries(plots.map((p, i) => [p.id, (d[i] / max).toFixed(3)]))
  }, [plots])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (controlled) {
      setAnim((a) => (play || a === 'run' ? 'run' : 'pending'))
      return
    }
    const el = figRef.current
    if (!el || !('IntersectionObserver' in window)) return
    setAnim('pending')
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        setAnim('run')
      },
      { threshold: 0.2 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [controlled, play])

  // the warm light under the cursor: moved with transform only (no restyling of the plan), at most
  // once a frame; the pointer's screen position is mapped back onto the (possibly scaled) plan
  const torch = useRef({ el: null, x: 0, y: 0, raf: 0 })
  useEffect(() => () => cancelAnimationFrame(torch.current.raf), [])
  const moveTorch = (e) => {
    const t = torch.current
    const fig = figRef.current
    if (e.pointerType !== 'mouse' || !fig) return
    const r = fig.getBoundingClientRect()
    t.x = ((e.clientX - r.left) * fig.offsetWidth) / r.width
    t.y = ((e.clientY - r.top) * fig.offsetHeight) / r.height
    if (!t.raf)
      t.raf = requestAnimationFrame(() => {
        t.raf = 0
        if (t.el) t.el.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`
      })
  }

  const open = (plot) => {
    setHover(null)
    onSelect(plot)
  }

  return (
    <figure
      ref={figRef}
      className="gp-fig relative"
      style={{ '--pw': masterPlan.width, '--ph': masterPlan.height }}
      onPointerMove={moveTorch}
    >
      <div
        className="gp-frame relative overflow-hidden"
        style={{ aspectRatio: `${masterPlan.width} / ${masterPlan.height}` }}
        data-anim={anim}
      >
        <div className="gp-rot">
          <picture>
            {/* HD plan: on wide screens the (turned) image is about as wide as the screen is tall */}
            <source srcSet={masterPlan.imageHdSrcSet || masterPlan.image} sizes="(min-width: 48rem) 100vh, 100vw" type="image/webp" />
            <img
              src={masterPlan.imageFallback}
              width={masterPlan.width}
              height={masterPlan.height}
              loading="lazy"
              decoding="async"
              alt=""
              draggable="false"
              className="gp-img block h-auto w-full select-none"
            />
          </picture>
          <svg
            viewBox={masterPlan.viewBox}
            className="gp-svg absolute inset-0 block size-full select-none"
            role="group"
            aria-label={`Phase 1 master plan with ${plots.length} plots. Tab between plots; Enter opens a plot.`}
          >
            {/* living plan: light flowing down the nala, lights travelling the roads (once revealed) */}
            {anim === 'run' && (
              <g className="gp-life pointer-events-none" aria-hidden="true">
                {masterPlan.stream && (
                  <>
                    <path d={masterPlan.stream} pathLength="1" className="gp-flow" />
                    <path d={masterPlan.stream} pathLength="1" className="gp-flow gp-flow-2" />
                  </>
                )}
                {(masterPlan.roads || []).map((d, i) => (
                  <g key={d}>
                    <path d={d} pathLength="1" className="gp-car" style={{ '--r': i }} />
                    <path d={d} pathLength="1" className="gp-car gp-car-2" style={{ '--r': i }} />
                  </g>
                ))}
              </g>
            )}
            <g onPointerLeave={() => setHover(null)}>
              {plots.map((plot) => {
                const c = centroid(plot.shape.points)
                const cat = catOf(categories, plot.id)
                const dim = matches && !matches.has(plot.id)
                const status = plotStatuses[plot.status]
                const label = `Plot ${plot.id}, ${formatSqft(plot.size)}, ${status.label}${cat ? `, ${CAT_LABEL[cat]}` : ''}${dim ? ', outside current filters' : ''}`
                return (
                  <g
                    key={plot.id}
                    role="link"
                    tabIndex={0}
                    aria-label={label}
                    className="gp-plot cursor-pointer outline-none"
                    data-status={plot.status}
                    data-cat={cat}
                    data-dim={dim || undefined}
                    data-match={(matches && !dim) || undefined}
                    data-on={hover === plot.id || plot.id === selectedId || undefined}
                    style={{ '--d': waves[plot.id] }}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(plot.id)}
                    onFocus={() => setHover(plot.id)}
                    onBlur={() => setHover(null)}
                    onClick={() => open(plot)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        open(plot)
                      }
                    }}
                  >
                    <polygon points={plot.shape.points} pathLength="1" className="gp-shape" strokeLinejoin="round" />
                    <g className="gp-pin">
                      <circle cx={c.x} cy={c.y} r="12.5" className="gp-pin-halo" />
                      <circle cx={c.x} cy={c.y} r="9" className="gp-pin-ring" />
                      <circle cx={c.x} cy={c.y} r="7.6" className="gp-pin-dot" />
                      <text x={c.x} y={c.y} dy="0.36em" textAnchor="middle" className="gp-pin-num">
                        {plot.id}
                      </text>
                    </g>
                    {/* the ring that pulses now and then on plots still open */}
                    <circle cx={c.x} cy={c.y} r="9" className="gp-land" aria-hidden="true" />
                    {plot.id === selectedId && <circle cx={c.x} cy={c.y} r="8" className="gp-ripple" aria-hidden="true" />}
                  </g>
                )
              })}
            </g>

            {/* amenities as pill labels (dots on phones) */}
            <g aria-hidden="true">
              {masterPlan.markers.map((m, i) => {
                const w = m.label.length * 3.7 + 12
                const [nx, ny] = PILL_NUDGE[m.id] || [0, 0]
                const px = m.x + nx
                const py = m.y + ny
                return (
                  <g key={m.id} className="gp-pill" style={{ '--i': i }}>
                    <g className="gp-pill-in">
                      <rect x={px - w / 2} y={py - 5.5} width={w} height="11" rx="5.5" className="gp-pill-bg" />
                      <text x={px} y={py} dy="0.35em" textAnchor="middle" className="gp-pill-text">
                        {m.label.toUpperCase()}
                      </text>
                    </g>
                    <circle cx={m.x} cy={m.y} r="3" className="gp-pill-dot" />
                  </g>
                )
              })}
            </g>
          </svg>
        </div>
        <span className="gp-clouds pointer-events-none absolute inset-0" aria-hidden="true" />
        <span className="gp-vignette pointer-events-none absolute inset-0" aria-hidden="true" />
        <span
          ref={(el) => {
            torch.current.el = el
          }}
          className="gp-torch"
          aria-hidden="true"
        />
        <span className="gp-sweep pointer-events-none absolute inset-y-0 -left-1/2 w-1/2" aria-hidden="true" />
        <span className="gp-dusk pointer-events-none absolute inset-0" aria-hidden="true" />
      </div>

      <figcaption className="sr-only">Phase 1 master plan</figcaption>
    </figure>
  )
}

// amenity labels that sit on top of each other on the plan, nudged apart (plan units)
const PILL_NUDGE = { E: [25, 0], F: [14, 0] }

const CAT_LABEL = { premium: 'Premium', mountain: 'Mountain view', both: 'Premium, Mountain view' }

/** 'premium' | 'mountain' | 'both' | undefined */
function catOf(categories, id) {
  if (!categories) return undefined
  const p = categories.premium?.has(id)
  const m = categories.mountain?.has(id)
  return p && m ? 'both' : p ? 'premium' : m ? 'mountain' : undefined
}

/** Area centroid of a polygon "x,y x,y …" string. */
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
