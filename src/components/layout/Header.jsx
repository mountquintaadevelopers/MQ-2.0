import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ChevronDown, Crown, Map as MapIcon, Mountain } from 'lucide-react'
import { Logo } from './Logo.jsx'
import { NavLink } from '../ui/NavLink.jsx'
import { useScrolled } from '../../hooks/useScrolled.js'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { nav } from '../../data/config.js'

/**
 * Site header - shared by every page.
 *  • Sticky. Transparent with light text over each page's dark hero (dark text over the light home
 *    hero) → frosted white with a soft shadow once scrolled.
 *  • Laptops (xl): logo on the left; on the right, plain sentence-case links (grey, darker when active)
 *    followed by an outlined white "Book a Site Visit" button.
 *  • Below that: no menu - just the logo (and Book a Site Visit from 640px); on phones the map, chat,
 *    About and booking live in the floating dock at the foot of the screen.
 *  • Nav items with `children` (e.g. "View Map") open a dropdown on laptops.
 */
const CHILD_ICONS = { '/view-map': MapIcon, '/view-map/premium-plots': Crown, '/view-map/mountain-view': Mountain }

// pages whose header sits on white (dark header text): white heroes, and View Plots and each plot's
// page, whose dark heroes start below the navbar instead of running under it
const LIGHT_HERO = new Set(['/', '/about', '/contact', '/view-plots'])
const onWhite = (path) => LIGHT_HERO.has(path) || path.startsWith('/view-plots/') || path.startsWith('/farmland')

/** Desktop top-level link / dropdown trigger: small sentence-case text, grey → dark on hover / when active. */
const navItemClass = (active, light) =>
  `inline-flex items-center gap-1 whitespace-nowrap py-2 text-sm transition-colors duration-300 ${active ? 'font-medium' : ''} ${
    light ? (active ? 'text-white' : 'text-sand/75 hover:text-white') : active ? 'text-charcoal' : 'text-stone hover:text-charcoal'
  }`

export function Header() {
  const scrolled = useScrolled(40)
  const pathname = usePathname()
  // pages with a light (white) hero get dark header text; every other page hero is dark
  const lightHero = onWhite(pathname)
  const light = !scrolled && !lightHero
  const { openLead } = useLeadModal()

  // Signed in? Supabase keeps the sign-in in a "sb-…-auth-token" cookie (removed on Log out). Checked in the
  // browser - no extra download or request - and again on every page change. (The pages are prebuilt, so it
  // reads "Log in" for a moment before switching to "Dashboard".)
  const [signedIn, setSignedIn] = useState(false)
  useEffect(() => {
    setSignedIn(/(?:^|;\s*)sb-[^=;]+-auth-token(?:\.\d+)?=/.test(document.cookie))
  }, [pathname])

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[var(--ease-luxe)] ${
          scrolled
            ? 'border-b border-white/60 bg-white/75 shadow-[0_10px_40px_-18px_rgba(29,30,28,0.35)] backdrop-blur-xl backdrop-saturate-150'
            : 'bg-transparent'
        }`}
      >
        <div
          className={`container-luxe flex items-center justify-between gap-5 transition-[height] duration-500 ${scrolled ? 'h-[4.5rem]' : 'h-20 lg:h-24'}`}
        >
          <Logo tone={light ? 'light' : 'dark'} className={scrolled ? 'h-14' : 'h-14 lg:h-[4.25rem]'} />

          <div className="flex items-center gap-3 sm:gap-4 xl:gap-12">
            <nav aria-label="Primary" className="hidden xl:block">
              <ul className="flex items-center gap-10 2xl:gap-12">
                {nav.map((item) =>
                  item.children ? (
                    <li key={item.to}>
                      <NavDropdown item={item} light={light} />
                    </li>
                  ) : (
                    <li key={item.to}>
                      <NavLink to={item.to} end={item.to === '/'} className={({ isActive }) => navItemClass(isActive, light)}>
                        {item.label}
                      </NavLink>
                    </li>
                  )
                )}
              </ul>
            </nav>

            {/* Log in / Dashboard - laptops only, styled as a nav link so "Book a Site Visit" stays the one button.
                Signed in (any role) → "Dashboard"; /dashboard then sends each role to its own page (Leads, Blogs,
                or a client's account). Logged out → "Log in". */}
            <div className="hidden xl:block">
              <NavLink to={signedIn ? '/dashboard' : '/login'} className={({ isActive }) => navItemClass(isActive, light)}>
                {signedIn ? 'Dashboard' : 'Log in'}
              </NavLink>
            </div>

            <button
              type="button"
              onClick={() => openLead('visit')}
              className="hidden h-11 items-center justify-center whitespace-nowrap rounded-2xl border border-[#d6d2cc] bg-white px-8 text-sm font-semibold text-charcoal shadow-[0_6px_18px_-4px_var(--color-sage)] transition-all duration-300 hover:border-charcoal/40 hover:shadow-[0_10px_24px_-6px_var(--color-sage)] active:scale-[0.98] sm:inline-flex"
            >
              Book a Site Visit
            </button>
          </div>
        </div>
      </header>
    </>
  )
}

/** Desktop nav dropdown (hover or click; Esc / outside click / navigation closes it). */
function NavDropdown({ item, light }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const ref = useRef(null)
  const closeTimer = useRef(0)
  const active = pathname === item.to || pathname.startsWith(item.to + '/')
  const panelId = `nav-${item.to.replace(/\W+/g, '-')}`

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDoc = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        ref.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const enter = () => {
    clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 160)
  }

  return (
    <div ref={ref} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={navItemClass(active || open, light)}
      >
        {item.label}
        <ChevronDown className={`size-3.5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div id={panelId} hidden={!open} className="absolute top-full left-1/2 z-50 w-[19rem] -translate-x-1/2 pt-3">
        <ul className="animate-pop-in overflow-hidden rounded-xl border border-forest/10 bg-white p-2 text-forest shadow-[0_24px_50px_-20px_rgba(20,20,19,0.45)]">
          {item.children.map((c) => {
            const Ico = CHILD_ICONS[c.to] || MapIcon
            return (
              <li key={c.to}>
                <NavLink
                  to={c.to}
                  end
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${isActive ? 'bg-forest/[0.07]' : 'hover:bg-forest/[0.05]'}`
                  }
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-forest text-gold-light transition-transform duration-300 group-hover:scale-110">
                    <Ico className="size-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{c.label}</span>
                    <span className="block text-xs text-stone">{c.hint}</span>
                  </span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
