import { Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Header } from './Header.jsx'
import { Footer } from './Footer.jsx'
import { FloatingWhatsApp, MobileBottomBar } from './FloatingActions.jsx'
import { ExitIntent } from './ExitIntent.jsx'
import { initSmoothScroll, scrollToY } from '../../lib/smoothScroll.js'
import { useRevealAll } from '../../hooks/useRevealAll.js'

/**
 * App shell shared by every route: skip link, header, page content, footer and the
 * global floating elements. New pages only need to render their own content.
 */
export function Layout() {
  const { pathname, hash } = useLocation()
  // Fade the page in on in-app navigation only (the first, server-rendered paint is never delayed).
  const firstPath = useRef(pathname)
  const [navigated, setNavigated] = useState(false)
  useEffect(() => {
    if (pathname !== firstPath.current) setNavigated(true)
  }, [pathname])

  // Scroll reveals for every [data-rv] element (re-scans on each page).
  useRevealAll(pathname)

  // Inertial smooth scrolling for the whole site (loads after first paint).
  useEffect(() => {
    const start = () => initSmoothScroll()
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [])

  // Scroll to top on route change (or to the anchored section if a hash is present).
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - 88, { immediate: true })
    } else {
      scrollToY(0, { immediate: true })
    }
  }, [pathname, hash])

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <a
        href="#main"
        className="sr-only z-[200] bg-gold px-4 py-3 font-semibold text-charcoal focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {/* Inner pages are code-split; header/footer stay mounted while they load. */}
        <Suspense fallback={<div className="min-h-[70vh] bg-sand" aria-busy="true" aria-label="Loading page" />}>
          <div key={pathname} className={navigated ? 'animate-page-in' : undefined}>
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
      <FloatingWhatsApp />
      <MobileBottomBar />
      <ExitIntent />
    </div>
  )
}
