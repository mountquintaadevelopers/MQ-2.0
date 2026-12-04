import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Footprints } from 'lucide-react'
import { Button } from '../../ui/Button.jsx'
import { SplitWords } from '../../ui/Motion.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { PhoneText } from '../../ui/PhoneText.jsx'
import { Label } from './Label.jsx'
import { useLeadModal } from '../../../context/LeadModalContext.jsx'
import { masterPlan, plots, siteWalk } from '../../../data/config.js'
import { PlanClouds, PlanLife } from '../../plots/PlanLife.jsx'
import { getLenis } from '../../../lib/smoothScroll.js'

const M_PER_PX = 0.69 // plan scale, calibrated from the printed plot areas (same as the plot pages)
const ZOOM = 1.9
const WALK_M_PER_MIN = 75 // an easy walking pace, as on the plot pages
const GLIDE_S = 1.4 // one stop → the next: the page glides this long (the plan's pan, 2s, runs alongside)
const easeInOut = (t) => -(Math.cos(Math.PI * t) - 1) / 2 // gentle start and landing - no jolt either end
const [VX, , VW, VH] = masterPlan.viewBox.split(' ').map(Number)

/** Centre point of each plot outline, for "plots near this stop". */
const centres = plots.map((p) => {
  const pts = p.shape.points.split(' ').map((xy) => xy.split(',').map(Number))
  return { plot: p, x: pts.reduce((t, [x]) => t + x, 0) / pts.length, y: pts.reduce((t, [, y]) => t + y, 0) / pts.length }
})

const FLAT_KEY = 'mq-walk-flat' // the walk was folded when the page was left (restored on a refresh)
const setFlatMemory = (on) => {
  try {
    if (on) sessionStorage.setItem(FLAT_KEY, '1')
    else sessionStorage.removeItem(FLAT_KEY)
  } catch {
    /* storage blocked */
  }
}

const round10 = (m) => Math.round(m / 10) * 10
const minutes = (m) => Math.max(1, Math.round(m / WALK_M_PER_MIN))

/**
 * WALK THE ESTATE - the stops of a site visit on the REAL Phase 1 master plan, told by scrolling.
 *  • Header (scrolls normally): title, intro and the route at a glance - stops, length, time on foot
 *    (legs between the lettered points, straight-line on the plan, rounded).
 *  • Then the walk: a tall track whose stage sticks under the header. Each equal stretch of scroll
 *    is one stop - cross into the next stretch and the plan glides to that marker (a trail draws
 *    from the last stop with a walker on it, the closest plots outline themselves), while the side
 *    swaps to the new stop. Scrolling back walks back.
 *  • The side keeps to the essentials: letter + stop count, name, one line on what is there, the
 *    distance from the gate; a rail of A-J that fills continuously with the scroll (tap a letter to
 *    go there); "Book this walk"; "Skip the walk" for anyone who'd rather move on.
 *  • Only on the way down: the walk plays when it's reached from above. Once the visitor is past it
 *    (and has stopped scrolling), it folds into one ordinary section showing the last stop - the
 *    page is shifted by the same amount, so nothing on screen moves - and coming back up it's just
 *    that section, no pinning and no animation (the route dots still switch stops on a tap). Back
 *    above it, it unfolds again for the next way down. Remembered across a refresh.
 *  • Screen readers and search engines get the whole route as a list; the stage is visual.
 *  • Without JavaScript the stage simply sits in the page at stop A.
 */
/*
 * page: the walk IS the page (/site-walk) - its heading is the page's <h1>, with room above for the header.
 */
export function SiteWalk({ duo, page = false } = {}) {
  const { openLead } = useLeadModal()
  const [{ i, from }, setWalk] = useState({ i: 0, from: null })
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const railRef = useRef(null)
  const viewRef = useRef(null)

  const stops = useMemo(() => {
    const list = siteWalk.stops.map((s) => ({ ...s, m: masterPlan.markers.find((m) => m.id === s.marker) })).filter((s) => s.m)
    let along = 0
    return list.map((s, n) => {
      if (n > 0) along += Math.hypot(s.m.x - list[n - 1].m.x, s.m.y - list[n - 1].m.y) * M_PER_PX
      const near = centres
        .map((c) => ({ ...c, d: Math.hypot(c.x - s.m.x, c.y - s.m.y) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3)
        .map((c) => c.plot)
      return { ...s, along: round10(along), near }
    })
  }, [])
  const n = stops.length
  const stop = stops[i]
  const snapping = useRef(false) // a programmatic scroll is running - don't read it as a gesture
  const [flat, setFlat] = useState(false) // folded: one ordinary section, no scroll animation
  const flatRef = useRef(false)

  // where the track starts (page px, already allowing for the header) and how far it runs while pinned;
  // plus where the track ends, the section starts and the header's height (for folding / unfolding)
  const measure = () => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return { start: 0, run: 0, end: 0, top: 0, header: 0 } // leaving the page
    const y = window.scrollY
    const top = parseFloat(getComputedStyle(stage).top) || 0
    const trackTop = track.getBoundingClientRect().top + y
    const run = flatRef.current ? 0 : track.offsetHeight - stage.offsetHeight
    return {
      start: trackTop - top,
      run,
      end: trackTop + run, // the stage's top once it has stopped pinning (the walk is over)
      top: (sectionRef.current?.getBoundingClientRect().top ?? 0) + y,
    }
  }

  // refreshed while the walk was folded: fold it again before the page goes back to its place
  useLayoutEffect(() => {
    const nav = performance.getEntriesByType?.('navigation')?.[0]
    let was = false
    try {
      was = sessionStorage.getItem(FLAT_KEY) === '1'
    } catch {
      /* storage blocked */
    }
    if (nav?.type !== 'reload' || !was) return setFlatMemory(false)
    flatRef.current = true
    trackRef.current?.setAttribute('data-flat', '')
    setFlat(true)
    setWalk({ i: n - 1, from: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, [])

  // folded: the route line shows the stop on display
  useEffect(() => {
    if (flat) railRef.current?.style.setProperty('--pn', (i + 0.5).toFixed(3))
  }, [flat, i])
  // a programmatic glide (through Lenis when it runs); flagged so it isn't read as the visitor's gesture
  const glide = (y) => {
    snapping.current = true
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(y, { duration: 1.2, easing: easeInOut, force: true })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }
  const glideRef = useRef(glide)
  glideRef.current = glide
  const measureRef = useRef(measure)
  measureRef.current = measure

  // scroll → stop: progress through the track, split into n equal stretches (stop k = stretch k).
  // One gesture, one stop: when a scroll gesture ends inside the walk, the page eases to the middle of
  // the next stretch in that direction (a long flick keeps the stop it reached). Leaving past A or J is
  // never held back; reduced-motion visitors scroll freely.
  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let idle = 0
    let touching = false
    let near = true
    let gestureY = window.scrollY
    let lastPn = ''
    let forcedK = null // during a stop-to-stop glide the stop is already decided - don't let the scroll flip it back
    let engaged = false // the walk has taken over the wheel (pinned, and settled on a stop)
    let leaving = 0 // the direction someone is scrolling out of the walk (past A or J) - let it run
    let gliding = false
    let lastWheel = 0
    // Smoothness: the track's place on the page is measured once and again only when the layout
    // changes (resize, content above growing) - so scrolling itself reads no layout at all.
    let geo = measureRef.current()
    const update = () => {
      raf = 0
      const { start, run } = geo
      if (flatRef.current || run <= 0) return // folded, or not pinned (no room) - the stop stays put
      const p = Math.min(1, Math.max(0, (window.scrollY - start) / run))
      const pn = (p * n).toFixed(3)
      if (pn !== lastPn) {
        lastPn = pn
        railRef.current?.style.setProperty('--pn', pn)
      }
      const k = forcedK ?? Math.min(n - 1, Math.floor(p * n))
      setWalk((w) => (w.i === k ? w : { i: k, from: w.i }))
    }
    // One wheel gesture = one stop: while the walk is pinned, the wheel no longer scrolls the page -
    // a gesture glides it (eased, GLIDE_S) to the next stop in that direction, and the stop changes the
    // moment the gesture starts. The rest of that gesture (a trackpad's inertia tail) is absorbed.
    const stepTo = (k) => {
      gliding = true
      forcedK = k
      snapping.current = true
      setWalk((w) => (w.i === k ? w : { i: k, from: w.i }))
      const { start, run } = geo
      const y = start + ((k + 0.5) / n) * run
      const done = () => {
        gliding = false
        forcedK = null
        snapping.current = false
        gestureY = window.scrollY
      }
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(y, { duration: GLIDE_S, easing: easeInOut, lock: true, force: true, onComplete: done })
      else {
        window.scrollTo({ top: y, behavior: 'smooth' })
        setTimeout(done, GLIDE_S * 1000)
      }
    }
    const onWheel = (e) => {
      if (flatRef.current || calm || !near || e.ctrlKey || !getLenis()) return // smooth-wheel desktops only; pinch-zoom passes
      const dy = e.deltaY
      if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return
      const { start, run } = geo
      const y = window.scrollY
      if (run <= 0 || y < start - 2 || y > start + run + 2) {
        engaged = false
        leaving = 0
        return
      }
      const dir = dy > 0 ? 1 : -1
      if (leaving === dir) return // on the way out - keep going
      leaving = 0
      const t = performance.now()
      const fresh = t - lastWheel > 180 || Math.abs(dy) >= 50 // a new gesture, or a mouse-wheel notch
      lastWheel = t
      if (gliding) return e.preventDefault(), e.stopPropagation()
      const k = Math.min(n - 1, Math.max(0, Math.floor((y - start) / (run / n))))
      const between = Math.abs(y - (start + ((k + 0.5) / n) * run)) > 8
      if (!engaged && between) {
        // just arrived in the walk, part-way into a stop: settle on it first
        engaged = true
        e.preventDefault()
        e.stopPropagation()
        return stepTo(k)
      }
      engaged = true
      const to = k + dir
      if (to < 0 || to > n - 1) {
        // past A or J: let the page scroll on out
        engaged = false
        leaving = dir
        return
      }
      e.preventDefault()
      e.stopPropagation()
      if (fresh) stepTo(to)
    }
    // Fold the walk once the visitor is past it (the stage's top has gone up under the header, scrolling
    // stopped). Folding takes out the scroll room above the stage; the content in view is measured before
    // and after and the page shifted back by the difference, so the stage and everything below it stay
    // exactly where they are on screen.
    const fold = () => {
      const track = trackRef.current
      const anchor = sectionRef.current?.nextElementSibling || document.querySelector('footer')
      if (!track || !anchor) return
      const before = anchor.getBoundingClientRect().top
      flatRef.current = true
      track.setAttribute('data-flat', '')
      const shift = anchor.getBoundingClientRect().top - before // negative: the page got shorter above
      if (Math.abs(shift) > 0.5) {
        const to = window.scrollY + shift
        const lenis = getLenis()
        if (lenis) lenis.scrollTo(to, { immediate: true, force: true })
        else window.scrollTo(0, to)
      }
      gestureY = window.scrollY
      engaged = false
      leaving = 0
      setFlat(true)
      setWalk((w) => (w.i === n - 1 ? w : { i: n - 1, from: null }))
      setFlatMemory(true)
      geo = measureRef.current()
    }
    // Unfold once the visitor is back above it (the whole section below the screen): it grows below
    // the screen, so again nothing in view moves. Starts again at stop A.
    const unfold = () => {
      flatRef.current = false
      trackRef.current?.removeAttribute('data-flat')
      setFlat(false)
      setWalk({ i: 0, from: null })
      setFlatMemory(false)
      lastPn = ''
      geo = measureRef.current()
    }
    // returns true when the walk is folded (nothing else to do)
    const checkFold = () => {
      const y = window.scrollY
      if (flatRef.current) {
        if (geo.top > y + window.innerHeight) unfold()
        return flatRef.current
      }
      const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 72
      if (geo.run > 0 && geo.end <= y + Math.max(0, header)) {
        // wait until a smooth glide has landed (never fold mid-motion)
        if (gliding || getLenis()?.isScrolling === 'smooth') {
          clearTimeout(idle)
          idle = setTimeout(settle, 160)
        } else fold()
      }
      return flatRef.current
    }
    const settle = () => {
      if (touching) return
      if (checkFold()) return
      const y = window.scrollY
      const dy = y - gestureY
      gestureY = y
      if (snapping.current) return void (snapping.current = false) // our own glide just finished
      const { start, run } = geo
      if (calm || run <= 0 || Math.abs(dy) < 24) return
      const step = run / n
      const at = (v) => (v >= start && v <= start + run ? Math.min(n - 1, Math.floor((v - start) / step)) : null)
      const now = at(y)
      if (now === null) return
      const was = at(y - dy)
      const to = was === null ? now : dy > 0 ? Math.max(now, was + 1) : Math.min(now, was - 1)
      if (to < 0 || to > n - 1) return // scrolling on out of the walk
      const dest = start + (to + 0.5) * step
      if (Math.abs(dest - y) > 4) glideRef.current(dest)
    }
    // only while the walk is on (or near) the screen - elsewhere it costs nothing per frame
    const onScroll = () => {
      clearTimeout(idle)
      idle = setTimeout(settle, 140) // also while far away: that's when the walk folds / unfolds
      if (near && !raf) raf = requestAnimationFrame(update)
    }
    const remeasure = () => {
      geo = measureRef.current()
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onTouchStart = () => {
      touching = true
      clearTimeout(idle)
    }
    const onTouchEnd = () => {
      touching = false
      clearTimeout(idle)
      if (near) idle = setTimeout(settle, 140)
    }
    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            ([e]) => {
              near = e.isIntersecting
              if (near) remeasure()
            },
            { rootMargin: '50% 0px' }
          )
        : null
    io?.observe(track)
    const ro = 'ResizeObserver' in window ? new ResizeObserver(remeasure) : null
    ro?.observe(document.body)
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onWheel, { capture: true, passive: false }) // before Lenis sees it
    window.addEventListener('resize', remeasure)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchEnd, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(idle)
      io?.disconnect()
      ro?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel, { capture: true })
      window.removeEventListener('resize', remeasure)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [n])

  // the plan frame fills whatever room the stage has: keep the pan maths (--r = frame ÷ plan height) true
  useEffect(() => {
    const el = viewRef.current
    if (!el || !('ResizeObserver' in window)) return
    const set = () => {
      const { width, height } = el.getBoundingClientRect()
      if (width && height) el.style.setProperty('--r', ((height / width) * (masterPlan.width / masterPlan.height)).toFixed(4))
    }
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // tap a letter on the rail: glide to the middle of that stop's stretch
  const goTo = (k) => {
    if (flatRef.current) return setWalk((w) => (w.i === k ? w : { i: k, from: w.i })) // folded: just show it
    const { start, run } = measure()
    if (run > 0) glide(start + ((k + 0.5) / n) * run)
  }
  // skip: the next section lands right under the header
  const skip = () => {
    const header = document.querySelector('header')?.offsetHeight ?? 72
    glide(sectionRef.current.getBoundingClientRect().bottom + window.scrollY - header)
  }

  // where the marker sits on the plan (0-1), drives the CSS zoom/pan
  const fx = (stop.m.x - VX) / VW
  const fy = stop.m.y / VH

  return (
    <section ref={sectionRef} aria-labelledby="walk-title" className={`sw-section bg-forest-deep text-sand ${page ? 'below-nav' : ''}`}>
      <div className="container-luxe">
        {/* centre-focused header: heading, then the subheading beneath it */}
        <div className="mx-auto max-w-3xl text-center">
          {duo ? (
            <DuoTitle as={page ? 'h1' : 'h2'} id="walk-title" title={duo.title ?? duo.main} light align="center" />
          ) : (
            <>
              <Label index={5} tone="light">
                {siteWalk.eyebrow}
              </Label>
              <SplitWords as="h2" id="walk-title" text={siteWalk.title} className="mt-5 text-[2.35rem] leading-[1.08] sm:text-5xl" />
            </>
          )}
          {siteWalk.intro && (
            <p className="sec-sub mx-auto mt-2 max-w-xl text-[0.95rem] leading-7 text-sand/65" data-rv="up" style={{ '--rv-i': 1 }}>
              <PhoneText short={siteWalk.introShort}>{siteWalk.intro}</PhoneText>
            </p>
          )}
        </div>

        {/* the whole route, for screen readers and search engines */}
        <ol className="sr-only">
          {stops.map((s) => (
            <li key={s.marker}>
              Stop {s.marker}, {s.title}: {s.text} {s.along ? `About ${minutes(s.along)} minutes’ walk from the gate.` : ''} Closest plots:{' '}
              {s.near.map((p) => p.id).join(', ')}.
            </li>
          ))}
        </ol>
      </div>

      {/* the walk: scroll through the track, the stage stays */}
      <div ref={trackRef} className="sw-track mt-4 lg:mt-6" style={{ '--stops': n }} data-flat={flat || undefined}>
        <div ref={stageRef} className="sw-stage">
          <div className="container-luxe sw-stage-grid">
            <figure ref={viewRef} className="walk-view sw-view relative overflow-hidden rounded-[1.5rem] bg-white">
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
                  {stop.near.map((p, k) => (
                    <polygon key={`${i}-${p.id}`} points={p.shape.points} pathLength="1" className="walk-near" style={{ '--n': k }} />
                  ))}
                  {from !== null && <WalkTrail key={`${from}-${i}`} a={stops[from].m} b={stop.m} />}
                  {stops.map((s, k) => (
                    <g key={s.marker} className="walk-marker" data-active={k === i || undefined} data-visited={k < i || undefined}>
                      {k === i && <circle cx={s.m.x} cy={s.m.y} r="6" className="plan-marker-ring" />}
                      <circle cx={s.m.x} cy={s.m.y} r={k === i ? 7 : 5.5} />
                      <text x={s.m.x} y={s.m.y + 2.2} textAnchor="middle">
                        {s.marker}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <PlanClouds />
            </figure>

            <div className="sw-side">
              {/* where you are */}
              <div className="sw-side-top">
                <p className="sw-eyebrow">
                  <Footprints className="size-3.5" aria-hidden="true" /> Guided site walk
                </p>
              </div>

              {/* the stop - every stop in one cell, so the side never changes height; the current one shows */}
              <div className="sw-now" aria-hidden="true">
                {stops.map((s, k) => (
                  <div key={s.marker} className="sw-now-item" data-state={k === i ? 'now' : k < i ? 'past' : 'next'}>
                    <p className="sw-now-name">
                      <span>{s.title}</span>
                    </p>
                    <p className="sw-now-text">{s.text}</p>
                    <dl className="sw-stats">
                      {k === 0 ? (
                        <div>
                          <dd>Start</dd>
                          <dt>where every visit begins</dt>
                        </div>
                      ) : (
                        <div>
                          <dd>{minutes(s.along)} min</dd>
                          <dt>walk from the gate</dt>
                        </div>
                      )}
                    </dl>
                  </div>
                ))}
              </div>

              <div className="sw-side-foot">
                {/* the route line: one dot per stop, filling as you scroll; the current dot shows its letter */}
                <div ref={railRef} className="sw-line" style={{ '--pn': 0, '--stops': n }}>
                  <span className="sw-line-track" aria-hidden="true">
                    <span className="sw-line-fill" />
                  </span>
                  <ol className="sw-line-dots">
                    {stops.map((s, k) => (
                      <li key={s.marker}>
                        <button
                          type="button"
                          className="sw-stop"
                          data-state={k === i ? 'now' : k < i ? 'past' : undefined}
                          aria-label={`Go to stop ${s.marker}: ${s.title}`}
                          aria-current={k === i ? 'step' : undefined}
                          onClick={() => goTo(k)}
                        >
                          <span>{s.marker}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                  <p className="sw-line-ends" aria-hidden="true">
                    <span>Entrance</span>
                    <span>Lake</span>
                  </p>
                </div>
                <div className="sw-side-actions">
                  <Button variant="light" size="sm" arrow={false} onClick={() => openLead('visit')} className="sw-book">
                    {siteWalk.ctaLabel}
                  </Button>
                  {!flat && (
                    <button type="button" className="sw-skip" onClick={skip}>
                      Skip the walk
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** The leg just walked: a trail (gently curved) draws from stop a to stop b while a walker dot
 *  travels it, timed with the plan's 2s pan. */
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
          dur="2s"
          fill="freeze"
          path={d}
          calcMode="spline"
          keyPoints="0;1"
          keyTimes="0;1"
          keySplines="0.45 0 0.2 1"
        />
      </circle>
    </g>
  )
}
