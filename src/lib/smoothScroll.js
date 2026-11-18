/**
 * Site-wide inertial smooth scrolling (Lenis) — the weighted, gliding feel of Apple's product
 * pages on mouse wheels and trackpads. Touch devices keep their native momentum scrolling.
 *  • Loaded after first paint (dynamic import) so it never delays the page.
 *  • Off for anyone who prefers reduced motion.
 *  • Pauses whenever something locks the page (menu, modal, lightbox set body overflow: hidden).
 *  • Elements with [data-lenis-prevent] (and dialogs) scroll natively inside.
 */
let lenis = null
let starting = null

export const getLenis = () => lenis

export function initSmoothScroll() {
  if (typeof window === 'undefined' || lenis || starting) return starting
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  starting = import('lenis').then(({ default: Lenis }) => {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo-out: quick to respond, long soft landing
      smoothWheel: true,
      wheelMultiplier: 0.95,
      autoRaf: true,
      prevent: (node) => !!node.closest?.('[role="dialog"], [data-lenis-prevent]'),
    })
    document.documentElement.classList.add('has-lenis')
    const sync = () => (document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start())
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['style'] })
    sync()
    return lenis
  })
  return starting
}

/** Scroll the window to y (px) — through Lenis when it's running, natively otherwise. */
export function scrollToY(y, { immediate = false } = {}) {
  if (lenis) lenis.scrollTo(y, { immediate, force: true })
  else window.scrollTo({ top: y, left: 0, behavior: immediate ? 'instant' : 'smooth' })
}
