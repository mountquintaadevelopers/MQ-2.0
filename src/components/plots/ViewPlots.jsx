import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { GenPlan } from './GenPlan.jsx'
import { masterPlan, plotCategories, plotPath, plots } from '../../data/config.js'

/**
 * "View Plots" - the master plan as a dark full-bleed screen ("genplan"): a numbered pin on every
 * plot (gold ring = premium, blue = mountain view, grey = sold, dashed = reserved) and amenity pills.
 * Hover a plot to outline it; clicking opens its own page (/view-plots/plot-N).
 */
export function ViewPlots() {
  const router = useRouter()
  const [picked, setPicked] = useState(null)
  const [revealed, setRevealed] = useState(false) // pins have played in
  const sectionRef = useRef(null)
  const markRef = useRef(null)

  // Desktop (motion allowed, browsers with scroll-driven animations): the section is tall and the plan
  // stays pinned while it unfolds - the browser plays that in step with the scroll (genplan.css,
  // gp-unfold), with no script per frame. Just before it lies flat a marker (145svh down the section)
  // scrolls into view and the pins drop in. Phones / reduced motion / older browsers: no pinning, the
  // plan lies flat and the reveal plays when it comes into view.
  useEffect(() => {
    const el = sectionRef.current
    const mark = markRef.current
    if (!el || !mark) return
    const unfold =
      window.matchMedia('(min-width: 48rem) and (prefers-reduced-motion: no-preference)').matches &&
      typeof CSS !== 'undefined' &&
      CSS.supports('animation-timeline: view()')
    const io = new IntersectionObserver(
      ([e]) => {
        // in view, or already scrolled past (arriving from further down the page)
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return
        io.disconnect()
        setRevealed(true)
      },
      { threshold: unfold ? 0 : 0.2 }
    )
    io.observe(unfold ? mark : el)
    return () => io.disconnect()
  }, [])

  // Clicking a plot: its pin ripples for a beat, then its page opens.
  const open = (p) => {
    if (picked) return
    setPicked(p.id)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(() => router.push(plotPath(p)), reduced ? 0 : 480)
  }

  const sets = useMemo(() => ({ premium: new Set(plotCategories.premium.plots), mountain: new Set(plotCategories.mountain.plots) }), [])

  return (
    <section ref={sectionRef} id="plan" aria-labelledby="viewplots-title" className="gp-screen relative isolate scroll-mt-20 bg-forest-deep text-sand" data-play={revealed || undefined}>
      <span ref={markRef} className="gp-mark" aria-hidden="true" />
      <div className="gp-sticky relative">
      <div className="gp-stage relative">
        <GenPlan plots={plots} categories={sets} selectedId={picked} onSelect={open} play={revealed} />
      </div>

      <h2 id="viewplots-title" className="sr-only">
        Phase 1 master plan - {masterPlan.phaseAcres} acres, {plots.length} plots
      </h2>

      {/* scroll cue while the plan is still tilted (desktop scroll reveal) */}
      <p className="gp-cue pointer-events-none absolute inset-x-0 bottom-10 z-10 hidden text-center text-[0.66rem] font-semibold uppercase tracking-[0.3em] text-sand/70" aria-hidden="true">
        Scroll to unfold the plan
      </p>
      </div>
    </section>
  )
}
