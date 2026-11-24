/**
 * Site-wide inertial smooth scrolling (Lenis) - the weighted, gliding feel of Apple's product
 * pages on mouse wheels and trackpads. Touch devices keep their native momentum scrolling.
 *  • Loaded after first paint (dynamic import) so it never delays the page.
 *  • Off for anyone who prefers reduced motion.
 *  • Pauses whenever something locks the page (menu, modal, lightbox set body overflow: hidden).
 *  • Elements with [data-lenis-prevent] (and dialogs) scroll natively inside.
 */
let lenis = null
let starting = null
let wanted = false // false once stopSmoothScroll() ran - a Lenis still loading is then never started
let bodyWatcher = null
const frameSubs = new Set()

export const getLenis = () => lenis

/**
 * Run `cb` in the same frame Lenis moves the page (scroll-linked effects then never lag a frame
 * behind the scroll - the cause of a faint judder). Returns an unsubscribe function. Effects should
 * still listen to window 'scroll' too, for touch / keyboard / no-Lenis scrolling.
 */
export function onScrollFrame(cb) {
  frameSubs.add(cb)
  return () => frameSubs.delete(cb)
}

export function initSmoothScroll() {
  if (typeof window === 'undefined') return null
  wanted = true
  if (lenis || starting) return starting
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  starting = import('lenis').then(({ default: Lenis }) => {
    if (!wanted) {
      // the visitor already left the website pages while Lenis was loading
      starting = null
      return null
    }
    lenis = new Lenis({
      // Apple-style glide: frame-rate-independent damping that follows the wheel/trackpad continuously
      // (a fixed duration restarted on every wheel tick felt floaty). Lower = silkier, higher = tighter.
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 1,
      syncTouch: false, // phones keep their own native momentum - already the iPhone feel
      stopInertiaOnNavigate: true,
      autoRaf: true,
      prevent: (node) => !!node.closest?.('[role="dialog"], [data-lenis-prevent]'),
    })
    lenis.on('scroll', () => frameSubs.forEach((f) => f()))
    document.documentElement.classList.add('has-lenis')
    const sync = () => lenis && (document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start())
    bodyWatcher = new MutationObserver(sync)
    bodyWatcher.observe(document.body, { attributes: true, attributeFilter: ['style'] })
    sync()
    return lenis
  })
  return starting
}

/**
 * Switch smooth scrolling off - when the visitor leaves the website pages (the website's Layout unmounts,
 * e.g. Header → "Dashboard"). Without this, Lenis stayed on in the dashboard and took the mouse wheel away
 * from panels that scroll by themselves (the blog preview, the lead panel), so they seemed stuck.
 */
export function stopSmoothScroll() {
  wanted = false
  bodyWatcher?.disconnect()
  bodyWatcher = null
  if (lenis) {
    lenis.destroy()
    lenis = null
    starting = null
  }
  document.documentElement.classList.remove('has-lenis')
}

/** Scroll the window to y (px) - through Lenis when it's running, natively otherwise. */
export function scrollToY(y, { immediate = false } = {}) {
  if (lenis) lenis.scrollTo(y, { immediate, force: true })
  else window.scrollTo({ top: y, left: 0, behavior: immediate ? 'instant' : 'smooth' })
}
