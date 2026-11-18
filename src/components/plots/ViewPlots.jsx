import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Check, Crown, Mountain } from 'lucide-react'
import { GenPlan } from './GenPlan.jsx'
import { masterPlan, plotCategories, plotPath, plots, plotsSection } from '../../data/config.js'

const FILTERS = [
  ['premium', Crown],
  ['mountain', Mountain],
]

/**
 * "View Plots" — the master plan as a dark full-bleed screen ("genplan"): a numbered pin on every
 * plot (gold ring = premium, blue = mountain view, grey = sold, dashed = reserved), amenity pills,
 * filter + colour-key pills on top and a large "Master plan" title below.
 * Hover a plot for its card; clicking opens its own page (/view-plots/plot-N).
 */
export function ViewPlots() {
  const navigate = useNavigate()
  const [active, setActive] = useState([]) // [] = no filter
  const [picked, setPicked] = useState(null)
  const [preview, setPreview] = useState(null) // colour-key item being hovered
  const [revealed, setRevealed] = useState(false) // pins + title have played in
  const sectionRef = useRef(null)

  // Desktop (motion allowed): the section is tall and the plan stays pinned full-screen while
  // scrolling unfolds it — --u goes 0 → 1 (eased) from tilted-back to flat; near the end the pins
  // drop in. Phones / reduced motion: no pinning; the reveal plays when the plan comes into view.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const mq = window.matchMedia('(min-width: 48rem) and (prefers-reduced-motion: no-preference)')
    let raf = 0
    const update = () => {
      raf = 0
      if (!mq.matches) {
        el.style.setProperty('--u', '1')
        return
      }
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      // starts when the section is just under half-way up the screen, flat ~0.6 screens after pinning
      const lin = Math.min(Math.max((vh * 0.45 - r.top) / (vh * 1.05), 0), 1)
      const eased = lin < 0.5 ? 4 * lin ** 3 : 1 - (-2 * lin + 2) ** 3 / 2 // ease-in-out cubic
      el.style.setProperty('--u', eased.toFixed(4))
      if (lin > 0.86) setRevealed(true)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !mq.matches) setRevealed(true)
      },
      { threshold: 0.2 }
    )
    io.observe(el)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  // Clicking a plot: its pin ripples for a beat, then its page opens.
  const open = (p) => {
    if (picked) return
    setPicked(p.id)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(() => navigate(plotPath(p)), reduced ? 0 : 480)
  }

  const sets = useMemo(() => ({ premium: new Set(plotCategories.premium.plots), mountain: new Set(plotCategories.mountain.plots) }), [])
  const matches = useMemo(() => {
    if (!active.length) return null
    return new Set(plots.filter((p) => active.some((k) => sets[k].has(p.id))).map((p) => p.id))
  }, [active, sets])

  // which plots each colour-key item stands for (hover the key to light them up on the plan)
  const keySets = useMemo(() => {
    const status = (st) => new Set(plots.filter((p) => p.status === st).map((p) => p.id))
    return {
      Premium: new Set(plotCategories.premium.plots),
      'Mountain view': new Set(plotCategories.mountain.plots),
      Available: status('available'),
      Reserved: status('reserved'),
      Sold: status('sold'),
    }
  }, [])
  const shownMatches = preview ? keySets[preview] : matches

  const toggle = (k) => setActive((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]))
  const avail = (k) => plots.filter((p) => sets[k].has(p.id) && p.status === 'available').length
  const shownCount = matches ? matches.size : plots.length

  const legend = [
    ['Premium', 'gp-key-premium'],
    ['Mountain view', 'gp-key-mountain'],
    ['Available', 'gp-key-available'],
    ['Reserved', 'gp-key-reserved'],
    ['Sold', 'gp-key-sold'],
  ]

  return (
    <section ref={sectionRef} id="plan" aria-labelledby="viewplots-title" className="gp-screen relative isolate scroll-mt-20 bg-forest-deep text-sand" data-play={revealed || undefined}>
      <div className="gp-sticky relative">
      {/* controls: above the plan on phones, floating over it on larger screens */}
      <div className="gp-controls relative z-10 flex flex-col gap-4 px-4 pt-8 sm:px-8 md:absolute md:inset-x-0 md:top-0 md:flex-row md:items-start md:justify-between md:pt-[6rem]">
        <div className="flex flex-col gap-3">
          <div role="group" aria-label="Filter plots" className="flex flex-wrap gap-2">
            {FILTERS.map(([k, Ico]) => {
              const on = active.includes(k)
              const cat = plotCategories[k]
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(k)}
                  className={`gp-chip inline-flex h-10 items-center gap-2 rounded-full border pr-4 pl-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 ${
                    on ? 'border-sand bg-sand text-forest' : 'glass-dark border-sand/25 text-sand hover:border-sand/60'
                  }`}
                >
                  <span className="grid size-7 place-items-center rounded-full" style={{ background: on ? '#1d1e1c' : cat.color, color: '#fff' }}>
                    {on ? <Check className="size-3.5" aria-hidden="true" /> : <Ico className="size-3.5" aria-hidden="true" />}
                  </span>
                  {cat.short}
                  <span className={on ? 'text-forest/60' : 'text-sand/60'}>{avail(k)} free</span>
                </button>
              )
            })}
            {active.length > 0 && (
              <button type="button" onClick={() => setActive([])} className="h-10 px-3 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-light hover:underline">
                Show all
              </button>
            )}
          </div>
          <p className="text-xs text-sand/70" aria-live="polite">
            Showing <span className="font-semibold text-sand">{shownCount}</span> of {plots.length} plots · click a plot to open it
          </p>
          <p className="max-w-xs text-[0.65rem] text-sand/50">{plotsSection.note}</p>
        </div>

        <ul className="glass-dark flex flex-wrap gap-x-1 gap-y-1 self-start rounded-2xl border border-sand/15 p-1.5 md:rounded-full" aria-label="Colour key">
          {legend.map(([label, cls]) => (
            <li key={label}>
              <button
                type="button"
                onMouseEnter={() => setPreview(label)}
                onMouseLeave={() => setPreview(null)}
                onFocus={() => setPreview(label)}
                onBlur={() => setPreview(null)}
                aria-label={`${label} ${keySets[label].size} — highlight on the plan`}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  preview === label ? 'bg-sand text-forest' : 'text-sand/85 hover:bg-white/10'
                }`}
              >
                <span className={`gp-key ${cls}`} aria-hidden="true" />
                {label}
                <span className={preview === label ? 'text-forest/60' : 'text-sand/50'}>{keySets[label].size}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="gp-stage relative mt-6 md:mt-0">
        <GenPlan plots={plots} matches={shownMatches} categories={sets} selectedId={picked} onSelect={open} play={revealed} />
      </div>

      <h2 id="viewplots-title" className="sr-only">
        Phase 1 master plan — {masterPlan.phaseAcres} acres, {plots.length} plots
      </h2>

      {/* scroll cue while the plan is still tilted (desktop scroll reveal) */}
      <p className="gp-cue pointer-events-none absolute inset-x-0 bottom-10 z-10 hidden text-center text-[0.66rem] font-semibold uppercase tracking-[0.3em] text-sand/70" aria-hidden="true">
        Scroll to unfold the plan
      </p>
      </div>
    </section>
  )
}
