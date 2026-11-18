import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { ChevronDown, Crown, Map as MapIcon, Menu, Mountain, Phone, X } from 'lucide-react'
import { Logo } from './Logo.jsx'
import { Button } from '../ui/Button.jsx'
import { useScrolled } from '../../hooks/useScrolled.js'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { nav, site } from '../../data/config.js'
import { telUrl, whatsappUrl } from '../../lib/links.js'

/**
 * Site header — shared by every page.
 *  • Sticky. Transparent with light text over each page's dark hero (dark text over the light home
 *    hero) → solid cream with a soft
 *    shadow once scrolled.
 *  • Desktop: logo · nav · gold "Book a Site Visit". (Call / WhatsApp live in the mobile menu,
 *    the floating WhatsApp button and the phone action bar — not in the header bar.)
 *  • Mobile: hamburger → full-screen slide-in menu (Esc closes, focus managed, scroll locked).
 *  • Nav items with `children` (e.g. "View Map") open a dropdown on desktop and list their
 *    sub-links under the item in the mobile menu.
 */
const CHILD_ICONS = { '/view-map': MapIcon, '/view-map/premium-plots': Crown, '/view-map/mountain-view': Mountain }
export function Header() {
  const scrolled = useScrolled(40)
  const { pathname } = useLocation()
  // the home hero is light (card row), every other page hero is dark
  const lightHero = pathname === '/'
  const light = !scrolled && !lightHero
  const [menuOpen, setMenuOpen] = useState(false)
  const { openLead } = useLeadModal()
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => setMenuOpen(false), [pathname])

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[var(--ease-luxe)] ${
          scrolled
            ? 'border-b border-white/60 bg-sand/75 shadow-[0_10px_40px_-18px_rgba(29,30,28,0.35)] backdrop-blur-xl backdrop-saturate-150'
            : 'bg-transparent'
        }`}
      >
        <div
          className={`container-luxe flex items-center justify-between gap-5 border-b transition-[height,border-color] duration-500 ${scrolled ? 'h-[4.5rem] border-transparent' : `h-20 lg:h-24 ${lightHero ? 'border-forest/10' : 'border-white/20'}`}`}
        >
          <Logo tone={light ? 'light' : 'dark'} />

          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-10 2xl:gap-14">
              {nav.map((item) =>
                item.children ? (
                  <li key={item.to}>
                    <NavDropdown item={item} light={light} />
                  </li>
                ) : (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `relative whitespace-nowrap py-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 ${
                          isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
                        } ${light ? 'text-sand' : 'text-forest'}`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                )
              )}
            </ul>
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden sm:block">
              <Button size="sm" variant={light ? 'light' : 'gold'} onClick={() => openLead('visit')}>
                Book a Site Visit
              </Button>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`-mr-2 grid size-11 place-items-center xl:hidden ${light ? 'text-sand' : 'text-forest'}`}
            >
              <Menu className="size-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} onBook={() => openLead('visit')} />
    </>
  )
}

/** Desktop nav dropdown (hover or click; Esc / outside click / navigation closes it). */
function NavDropdown({ item, light }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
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
        className={`relative inline-flex items-center gap-1 whitespace-nowrap py-2 text-[0.92rem] font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 ${
          active ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
        } ${light ? 'text-sand' : 'text-forest'}`}
      >
        {item.label}
        <ChevronDown className={`size-3.5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div id={panelId} hidden={!open} className="absolute top-full left-1/2 z-50 w-[19rem] -translate-x-1/2 pt-3">
        <ul className="animate-pop-in overflow-hidden rounded-xl border border-forest/10 bg-sand p-2 text-forest shadow-[0_24px_50px_-20px_rgba(20,20,19,0.45)]">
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

function MobileMenu({ open, onClose, onBook }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => closeRef.current?.focus(), 60)
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal={open ? 'true' : undefined}
      aria-hidden={open ? undefined : 'true'}
      aria-label="Site menu"
      inert={!open}
      className={`grain fixed inset-0 z-[60] flex flex-col bg-forest text-sand transition-transform duration-700 ease-[var(--ease-luxe)] xl:hidden ${
        open ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="container-luxe relative z-10 flex h-20 items-center justify-between">
        <Logo tone="light" onClick={onClose} />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="grid size-11 place-items-center rounded-full border border-sand/25"
        >
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Mobile" className="container-luxe relative z-10 flex-1 overflow-y-auto pt-2">
        <ul>
          {nav.map((item, i) => (
            <li
              key={item.to}
              className={`transition-all duration-700 ease-[var(--ease-luxe)] ${open ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'}`}
              style={{ transitionDelay: open ? `${100 + i * 45}ms` : '0ms' }}
            >
              <NavLink
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-baseline gap-4 border-b border-sand/10 py-3 font-display text-[1.9rem] font-medium transition-colors ${isActive ? 'text-gold-light' : 'hover:text-gold-light'}`
                }
              >
                <span className="font-sans text-xs tracking-widest text-sand/40">{String(i + 1).padStart(2, '0')}</span>
                {item.label}
              </NavLink>
              {item.children && (
                <ul className="border-b border-sand/10 py-2 pl-9">
                  {item.children.map((c) => {
                    const Ico = CHILD_ICONS[c.to] || MapIcon
                    return (
                      <li key={c.to}>
                        <NavLink
                          to={c.to}
                          end
                          onClick={onClose}
                          className={({ isActive }) =>
                            `flex items-center gap-3 py-2 text-base font-semibold transition-colors ${isActive ? 'text-gold-light' : 'text-sand/80 hover:text-gold-light'}`
                          }
                        >
                          <Ico className="size-4 text-gold-light" aria-hidden="true" />
                          {c.label}
                          <span className="text-xs font-normal text-sand/50">{c.hint}</span>
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-luxe relative z-10 space-y-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            onClose()
            onBook()
          }}
        >
          Book a Site Visit
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Button href={telUrl} variant="outlineLight" iconLeft={Phone}>
            Call
          </Button>
          <Button href={whatsappUrl()} variant="outlineLight">
            WhatsApp
          </Button>
        </div>
        <p className="text-center text-xs text-sand/60">{site.contact.hours.display}</p>
      </div>
    </div>
  )
}
