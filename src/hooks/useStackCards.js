import { useEffect, useRef } from 'react'
import { onScrollFrame } from '../lib/smoothScroll.js'

/**
 * Stacking-cards effect (Why Mount Quintaa, Amenities).
 * Cards are CSS-sticky; as each one slides over the card before it, the covered cards shrink a
 * little and dim. Scroll-linked, written straight to the DOM (no React re-render per frame).
 * Reduced motion: the cards still stack (that's just scrolling) but without shrink / dim.
 *
 * Smoothness - each frame is pure arithmetic plus a transform / opacity write:
 *  • No layout reads while scrolling: where each sticky card sits is worked out from geometry
 *    measured once (and again only when the page resizes), the same rule the browser uses for
 *    position: sticky - so the browser never has to stop and re-lay-out the page mid-frame.
 *  • In step with the scroll: updated in the same frame the smooth scroll moves the page
 *    (onScrollFrame), not a frame later, so the tilt never trails the cards' movement.
 *  • Only transform and opacity change (both run on the GPU), and only when the value changes. The
 *    dim is a dark layer over each card whose opacity changes - a filter (brightness / blur) would
 *    make the browser repaint the whole photo card on every frame.
 *
 *   const { cardRef, innerRef } = useStackCards()
 *   <li ref={cardRef(i)} className="why-card sticky …"><div ref={innerRef(i)} className="why-card-inner …">
 *
 * `{ fallback: true }`: covered cards visibly fall back instead - they tip away (rotateX, hinged at
 * the bottom, with perspective), shrink and dim, and lift so their top edge keeps peeking
 * out above the card that covers them.
 */
const FALL_TILT = 15 // degrees a covered card tips back
const FALL_PERSPECTIVE = 1400 // px
// "not tipped" written with the same functions as a tipped card, so the browser can blend between them
const FLAT_FALL = `translateY(0px) perspective(${FALL_PERSPECTIVE}px) rotateX(0deg) scale(1)`
export function useStackCards(onActive, { fallback = false } = {}) {
  const cards = useRef([])
  const inners = useRef([])
  const activeCb = useRef(onActive)
  activeCb.current = onActive

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let lastTop = -1
    let lastY = NaN
    let geo = null // measured geometry (document coordinates) - see measure()
    const written = [] // last transform / dim written per card, so unchanged values aren't rewritten
    // one dark layer per card, faded in as cards stack on top of it
    const dims = reduced
      ? []
      : inners.current.map((inner) => {
          if (!inner) return null
          if (getComputedStyle(inner).position === 'static') inner.style.position = 'relative'
          inner.style.willChange = 'transform'
          if (fallback) inner.style.transformOrigin = '50% 100%'
          const d = document.createElement('span')
          d.setAttribute('aria-hidden', 'true')
          d.style.cssText =
            'position:absolute;inset:0;z-index:30;pointer-events:none;border-radius:inherit;background:#0b0c0a;opacity:0;will-change:opacity'
          inner.appendChild(d)
          return d
        })

    // Where every card sits when not stuck (its place in the list), how far from the top of the
    // screen it sticks, its height, and the lowest it may go (the list's end) - read once.
    const measure = () => {
      const list = cards.current
      const first = list.find(Boolean)
      if (!first) return (geo = null)
      const host = first.parentElement
      const y = window.scrollY
      const hr = host.getBoundingClientRect()
      const hs = getComputedStyle(host)
      let flow = hr.top + y + parseFloat(hs.paddingTop) + parseFloat(hs.borderTopWidth)
      const end = hr.bottom + y - parseFloat(hs.paddingBottom) - parseFloat(hs.borderBottomWidth)
      let prevMb = 0
      geo = list.map((el) => {
        if (!el) return null
        const cs = getComputedStyle(el)
        const mt = parseFloat(cs.marginTop) || 0
        const mb = parseFloat(cs.marginBottom) || 0
        const h = el.offsetHeight
        const natural = flow - prevMb + Math.max(prevMb, mt) // sibling margins collapse
        flow = natural + h + mb
        prevMb = mb
        return { natural, h, stick: parseFloat(cs.top) || 0, max: end - mb - h }
      })
      lastY = NaN // re-apply with the new geometry
    }
    // the card's top (document coordinates) at scroll position y - the position: sticky rule
    const topAt = (g, y) => Math.max(g.natural, Math.min(y + g.stick, g.max))

    // how far each card has slid over the one before it (0 → 1), at scroll position y
    const coversAt = (y) =>
      geo.map((g, i) => {
        const p = geo[i - 1]
        if (i === 0 || !g || !p) return 0
        return Math.min(1, Math.max(0, (topAt(p, y) + p.h - topAt(g, y)) / p.h))
      })
    // card i's look for a given cover list: { t: transform, o: dim opacity }
    const lookOf = (i, cover) => {
      let depth = 0
      for (let j = i + 1; j < cover.length; j++) depth += cover[j]
      if (!depth) return { t: fallback ? FLAT_FALL : 'scale(1)', o: 0 }
      if (!fallback) return { t: `scale(${(1 - Math.min(depth, 4) * 0.045).toFixed(4)})`, o: Math.min(depth, 2) * 0.22 }
      // fall back: tip away from the viewer (hinged at the bottom), shrink, dim…
      const near = Math.min(depth, 1) // the card right on top drives the tilt
      const s = 1 - Math.min(depth, 3) * 0.06
      const a = (near * FALL_TILT * Math.PI) / 180
      const h = geo[i].h
      // …and lift so the top edge stays where it was (plus a little), still peeking out
      const edge = (h * s * Math.cos(a) * FALL_PERSPECTIVE) / (FALL_PERSPECTIVE + h * s * Math.sin(a))
      const lift = h - edge + near * 10
      return {
        t: `translateY(${(-lift).toFixed(2)}px) perspective(${FALL_PERSPECTIVE}px) rotateX(${(near * FALL_TILT).toFixed(3)}deg) scale(${s.toFixed(5)})`,
        o: Math.min(depth, 2) * 0.24,
      }
    }

    // Best path: the browser's own scroll-linked animations (ScrollTimeline). The whole motion is
    // worked out once as keyframes along the page's scroll, and the GPU plays it in step with the
    // scroll - no script at all per frame, so it stays smooth even on a busy or slow laptop.
    const useTimeline = !reduced && typeof window.ScrollTimeline === 'function'
    let anims = []
    const buildTimeline = () => {
      anims.forEach((a) => a.cancel())
      anims = []
      if (!geo) return
      const root = document.scrollingElement || document.documentElement
      const maxY = root.scrollHeight - root.clientHeight
      if (maxY <= 0) return
      // where the motion changes: every card's stick / unstick point, filled in finely in between
      const marks = new Set()
      for (const g of geo) if (g) marks.add(g.natural - g.stick).add(g.max - g.stick)
      const edges = [...marks].map((y) => Math.min(maxY, Math.max(0, y))).sort((a, b) => a - b)
      const ys = new Set([0, maxY])
      for (let k = 0; k < edges.length - 1; k++) {
        const a = edges[k]
        const b = edges[k + 1]
        for (let s = 0; s <= 10; s++) ys.add(a + ((b - a) * s) / 10)
      }
      const samples = [...ys].sort((a, b) => a - b).map((y) => ({ y, cover: coversAt(y) }))
      const timeline = new window.ScrollTimeline({ source: root, axis: 'block' })
      inners.current.forEach((inner, i) => {
        if (!inner || !geo[i]) return
        const frames = samples.map(({ y, cover }) => ({ offset: y / maxY, ...lookOf(i, cover) }))
        // drop repeats in flat stretches (keeps the keyframe list short)
        const kf = frames.filter((f, k) => k === 0 || k === frames.length - 1 || f.t !== frames[k - 1].t || f.o !== frames[k - 1].o || f.t !== frames[k + 1].t || f.o !== frames[k + 1].o)
        inner.style.transform = ''
        anims.push(inner.animate(kf.map((f) => ({ offset: f.offset, transform: f.t })), { fill: 'both', timeline }))
        if (dims[i]) {
          dims[i].style.opacity = ''
          anims.push(dims[i].animate(kf.map((f) => ({ offset: f.offset, opacity: f.o })), { fill: 'both', timeline }))
        }
      })
    }

    const setDim = (i, v) => {
      const d = dims[i]
      if (!d) return
      const s = v ? v.toFixed(3) : '0'
      if (written[i]?.dim === s) return
      d.style.opacity = s
      ;(written[i] ||= {}).dim = s
    }
    const setTransform = (i, inner, t) => {
      if (written[i]?.t === t) return
      inner.style.transform = t
      ;(written[i] ||= {}).t = t
    }

    const update = () => {
      frame = 0
      if (!geo) measure()
      if (!geo) return
      const y = window.scrollY
      if (y === lastY) return
      lastY = y
      const cover = coversAt(y)
      // the card currently on top of the stack (optional callback, only on change)
      let top = 0
      cover.forEach((c, i) => c >= 0.5 && (top = i))
      if (top !== lastTop) {
        lastTop = top
        activeCb.current?.(top)
      }
      if (reduced || useTimeline) return // the timeline animations draw it
      inners.current.forEach((inner, i) => {
        if (!inner) return
        // every card stacked on top pushes this one a little further back
        let depth = 0
        for (let j = i + 1; j < cover.length; j++) depth += cover[j]
        if (!depth) {
          setTransform(i, inner, '')
          setDim(i, 0)
          return
        }
        if (!fallback) {
          setTransform(i, inner, `scale(${(1 - Math.min(depth, 4) * 0.045).toFixed(4)})`)
          setDim(i, Math.min(depth, 2) * 0.22)
          return
        }
        // fall back: tip away from the viewer (hinged at the bottom), shrink, dim…
        const near = Math.min(depth, 1) // the card right on top drives the tilt
        const s = 1 - Math.min(depth, 3) * 0.06
        const a = (near * FALL_TILT * Math.PI) / 180
        const h = geo[i]?.h || inner.offsetHeight
        // …and lift so the top edge stays where it was (plus a little), still peeking out
        const edge = (h * s * Math.cos(a) * FALL_PERSPECTIVE) / (FALL_PERSPECTIVE + h * s * Math.sin(a))
        const lift = h - edge + near * 10
        setTransform(
          i,
          inner,
          `translateY(${(-lift).toFixed(1)}px) perspective(${FALL_PERSPECTIVE}px) rotateX(${(near * FALL_TILT).toFixed(2)}deg) scale(${s.toFixed(4)})`
        )
        setDim(i, Math.min(depth, 2) * 0.24)
      })
    }

    // only while the stack is on (or near) the screen - elsewhere on the page it costs nothing per frame
    // (with the timeline, script only runs at all when someone wants to know the top card)
    let near = true
    const scripted = !useTimeline || Boolean(onActive)
    const onScroll = () => {
      if (scripted && near && !frame) frame = requestAnimationFrame(update)
    }
    // the smooth scroll's own frame: update right away, in step with the page
    const onFrame = () => {
      if (!scripted || !near) return
      if (frame) cancelAnimationFrame(frame)
      update()
    }
    const host = cards.current.find(Boolean)?.parentElement
    const io =
      host && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            ([e]) => {
              near = e.isIntersecting
              onScroll()
            },
            { rootMargin: '50% 0px' }
          )
        : null
    if (io) io.observe(host)
    // the page changed size (fonts, images, sections above): measure again
    let resizeFrame = 0
    const remeasure = () => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(() => {
        measure()
        if (useTimeline) buildTimeline()
        update()
      })
    }
    const ro = 'ResizeObserver' in window ? new ResizeObserver(remeasure) : null
    ro?.observe(document.body)
    measure()
    if (useTimeline) buildTimeline()
    update()
    const offFrame = onScrollFrame(onFrame)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', remeasure)
    return () => {
      offFrame()
      anims.forEach((a) => a.cancel())
      io?.disconnect()
      ro?.disconnect()
      dims.forEach((d) => d?.remove())
      cancelAnimationFrame(frame)
      cancelAnimationFrame(resizeFrame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', remeasure)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- set up once; options are fixed per use
  }, [])

  return {
    cardRef: (i) => (el) => (cards.current[i] = el),
    innerRef: (i) => (el) => (inners.current[i] = el),
  }
}
