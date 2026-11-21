import { useEffect } from 'react'

/**
 * Smoothness: looping decorations (floating tiles, travelling glints, animated map lines…) only run
 * while their section is on screen. Off screen the section gets `data-offscreen` and index.css pauses
 * every animation inside it, so the browser isn't restyling and repainting things nobody can see on
 * every frame - on lighter laptops that background work is what makes scrolling stutter.
 * Watches every <section> (and the footer); re-scans when the page changes or sections are added later.
 */
export function usePauseOffscreen(key) {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute('data-offscreen', !e.isIntersecting)
      },
      { rootMargin: '20% 0px' } // wake a little before it scrolls in
    )
    const seen = new WeakSet()
    const scan = () => {
      for (const el of document.querySelectorAll('main section, footer')) {
        if (seen.has(el)) continue
        seen.add(el)
        io.observe(el)
      }
    }
    scan()
    let t = 0
    const mo = new MutationObserver(() => {
      clearTimeout(t)
      t = setTimeout(scan, 250)
    })
    const main = document.getElementById('main')
    if (main) mo.observe(main, { childList: true, subtree: true })
    return () => {
      clearTimeout(t)
      mo.disconnect()
      io.disconnect()
    }
  }, [key])
}
