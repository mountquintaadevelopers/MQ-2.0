import { useEffect, useRef } from 'react'

/**
 * Stacking-cards effect (Why Mount Quintaa, Amenities).
 * Cards are CSS-sticky; as each one slides over the card before it, the covered cards shrink a
 * little and dim. Scroll-linked, written straight to the DOM in a rAF loop (no React re-render per
 * frame). Reduced motion: the cards still stack (that's just scrolling) but without shrink / dim.
 *
 *   const { cardRef, innerRef } = useStackCards()
 *   <li ref={cardRef(i)} className="why-card sticky …"><div ref={innerRef(i)} className="why-card-inner …">
 */
export function useStackCards(onActive) {
  const cards = useRef([])
  const inners = useRef([])
  const activeCb = useRef(onActive)
  activeCb.current = onActive

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let lastTop = -1
    const update = () => {
      frame = 0
      const list = cards.current
      // how far each card has slid over the one before it (0 → 1)
      const cover = list.map((el, i) => {
        if (i === 0 || !el || !list[i - 1]) return 0
        const prev = list[i - 1].getBoundingClientRect()
        const cur = el.getBoundingClientRect()
        return Math.min(1, Math.max(0, (prev.bottom - cur.top) / prev.height))
      })
      // the card currently on top of the stack (optional callback, only on change)
      let top = 0
      cover.forEach((c, i) => c >= 0.5 && (top = i))
      if (top !== lastTop) {
        lastTop = top
        activeCb.current?.(top)
      }
      if (reduced) return
      inners.current.forEach((inner, i) => {
        if (!inner) return
        // every card stacked on top pushes this one a little further back
        let depth = 0
        for (let j = i + 1; j < cover.length; j++) depth += cover[j]
        inner.style.transform = depth ? `scale(${1 - Math.min(depth, 4) * 0.045})` : ''
        inner.style.filter = depth ? `brightness(${1 - Math.min(depth, 2) * 0.22})` : ''
      })
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return {
    cardRef: (i) => (el) => (cards.current[i] = el),
    innerRef: (i) => (el) => (inners.current[i] = el),
  }
}
