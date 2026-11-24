'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Header } from './Header.jsx'
import { Footer } from './Footer.jsx'
import { MobileBottomBar } from './FloatingActions.jsx'
import { ExitIntent } from './ExitIntent.jsx'
import { initSmoothScroll, scrollToY, stopSmoothScroll } from '../../lib/smoothScroll.js'
import { rememberScroll, restoreScroll } from '../../lib/scrollMemory.js'
import { useRevealAll } from '../../hooks/useRevealAll.js'
import { usePauseOffscreen } from '../../hooks/usePauseOffscreen.js'

/**
 * App shell shared by every route (rendered by src/app/layout.jsx): skip link, header, page
 * content, footer and the global floating elements. New pages only need to render their own content.
 */
export function Layout({ children, footerPlaces }) {
  const pathname = usePathname()
  // Fade the page in on in-app navigation only (the first, server-rendered paint is never delayed).
  const firstPath = useRef(pathname)
  const [navigated, setNavigated] = useState(false)
  useEffect(() => {
    if (pathname !== firstPath.current) setNavigated(true)
  }, [pathname])

  // Scroll reveals for every [data-rv] element (re-scans on each page).
  useRevealAll(pathname)

  // Looping animations pause while their section is off screen (smooth scrolling on lighter laptops).
  usePauseOffscreen(pathname)

  // Inertial smooth scrolling for the whole site (loads after first paint) - and off again when the visitor
  // leaves the website pages (the dashboard and the login pages scroll natively).
  useEffect(() => {
    const start = () => initSmoothScroll()
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      stopSmoothScroll()
    }
  }, [])

  // Remember the scroll position of every page, so a refresh returns to it.
  useEffect(() => rememberScroll(), [])

  // Scroll to top on route change (or to the anchored section if a hash is present). Not on the first
  // load: a refresh goes back to where the visitor was instead of jumping to the hero.
  const shownPath = useRef(null) // the path last handled (Strict Mode runs effects twice in dev)
  useEffect(() => {
    if (shownPath.current === pathname) return
    const first = shownPath.current === null
    shownPath.current = pathname
    if (first) return restoreScroll(pathname)
    const { hash } = window.location
    const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - 88, { immediate: true })
    else if (!hash) scrollToY(0, { immediate: true })
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <a
        href="#main"
        className="sr-only z-[200] bg-gold px-4 py-3 font-semibold text-charcoal focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <div key={pathname} className={navigated ? 'animate-page-in' : undefined}>
          {children}
        </div>
      </main>
      <Footer places={footerPlaces} />
      <MobileBottomBar />
      <ExitIntent />
    </div>
  )
}
