import { useEffect, useState } from 'react'

/** True once the page has scrolled past `offset` px. Passive + rAF-throttled. */
export function useScrolled(offset = 24) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    let frame = 0
    let last = null
    const update = () => {
      frame = 0
      const now = window.scrollY > offset
      if (now === last) return // only tell React when it changes, not on every scroll frame
      last = now
      setScrolled(now)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [offset])
  return scrolled
}
