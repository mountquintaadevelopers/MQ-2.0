import { useEffect, useRef } from 'react'
import { useReducedMotion } from './useReducedMotion.js'

/**
 * Light parallax: translates the referenced element vertically as its parent scrolls
 * through the viewport. Writes the transform directly (no React re-renders).
 * The element should be absolutely positioned and slightly oversized (we scale it 1.12).
 * Disabled when the user prefers reduced motion.
 * @param {number} strength fraction of scroll distance to move (0.1-0.2 looks natural)
 */
export function useParallax(strength = 0.12) {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      el.style.transform = ''
      return
    }
    let frame = 0
    const update = () => {
      frame = 0
      const parent = el.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > window.innerHeight) return
      // 0 when the section is centred in the viewport
      const offset = rect.top + rect.height / 2 - window.innerHeight / 2
      el.style.transform = `translate3d(0, ${(-offset * strength).toFixed(1)}px, 0) scale(1.12)`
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
  }, [strength, reduced])

  return ref
}
