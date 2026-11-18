import { useEffect } from 'react'

/**
 * Site-wide scroll reveals. Mark any element with data-rv="up" | "scale" | "left" | "right"
 * (optionally style={{ '--rv-i': n }} to stagger) and it animates in the first time it enters the
 * viewport (the element gets a data-rv-in attribute — an attribute, not a class, so React re-rendering
 * the element's className can never wipe it and replay the entrance; CSS in styles/landing.css does
 * the motion). One observer for the whole page; lazily-mounted sections are picked up by a
 * MutationObserver.
 * Reduced motion: everything is shown immediately.
 */
export function useRevealAll(key) {
  useEffect(() => {
    const root = document.getElementById('main') || document.body
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('IntersectionObserver' in window)) {
      root.querySelectorAll('[data-rv]').forEach((el) => el.setAttribute('data-rv-in', ''))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          // reveal the whole row (siblings that are also [data-rv]) — cards in sideways-scrolling
          // tracks would otherwise stay hidden until scrolled across; --rv-i keeps the stagger
          const group = e.target.parentElement ? [...e.target.parentElement.children].filter((c) => c.hasAttribute('data-rv')) : [e.target]
          for (const el of group) {
            el.setAttribute('data-rv-in', '')
            io.unobserve(el)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    )
    const scan = () => root.querySelectorAll('[data-rv]:not([data-rv-in])').forEach((el) => io.observe(el))
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(root, { childList: true, subtree: true })
    // safety net: never leave content hidden (e.g. very tall elements that never cross the threshold)
    const t = setTimeout(() => root.querySelectorAll('[data-rv]:not([data-rv-in])').forEach((el) => el.getBoundingClientRect().top < window.innerHeight && el.setAttribute('data-rv-in', '')), 2500)
    return () => {
      io.disconnect()
      mo.disconnect()
      clearTimeout(t)
    }
  }, [key])
}
