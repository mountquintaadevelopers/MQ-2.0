import { scrollToY } from './smoothScroll.js'

/**
 * Refresh keeps your place: the scroll position of each page is remembered for the tab
 * (sessionStorage), and after a reload the page returns to it. New visits and in-app navigation
 * still start at the top (Layout handles those).
 *  • Browsers that restore on their own (Chrome, Edge) are left alone - nothing jumps twice.
 *  • The position is re-applied once the page has fully loaded (late images, fonts), unless the
 *    visitor has already started scrolling.
 */
const KEY = 'mq-scroll:'

const read = (path) => {
  try {
    return Number(sessionStorage.getItem(KEY + path)) || 0
  } catch {
    return 0
  }
}

/** Start remembering the position of whichever page is showing. Returns a cleanup. */
export function rememberScroll() {
  const save = () => {
    try {
      sessionStorage.setItem(KEY + window.location.pathname, String(Math.round(window.scrollY)))
    } catch {
      /* storage blocked - refresh simply starts at the top */
    }
  }
  let t = 0
  const onScroll = () => {
    clearTimeout(t)
    t = setTimeout(save, 200)
  }
  const onHide = () => document.visibilityState === 'hidden' && save()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('pagehide', save)
  window.addEventListener('beforeunload', save)
  document.addEventListener('visibilitychange', onHide)
  return () => {
    clearTimeout(t)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('pagehide', save)
    window.removeEventListener('beforeunload', save)
    document.removeEventListener('visibilitychange', onHide)
  }
}

/** On a reload, go back to where this page was. */
export function restoreScroll(path) {
  const nav = performance.getEntriesByType?.('navigation')?.[0]
  if (nav?.type !== 'reload' || window.location.hash) return
  const y = read(path)
  if (!y) return
  let touched = false
  const mark = () => (touched = true)
  const opts = { passive: true, once: true }
  window.addEventListener('wheel', mark, opts)
  window.addEventListener('touchstart', mark, opts)
  window.addEventListener('keydown', mark, { once: true })
  const apply = () => {
    if (!touched && Math.abs(window.scrollY - y) > 2) scrollToY(y, { immediate: true })
  }
  apply()
  requestAnimationFrame(apply)
  if (document.readyState === 'complete') setTimeout(apply, 60)
  else window.addEventListener('load', () => setTimeout(apply, 60), { once: true })
  document.fonts?.ready.then(apply)
}
