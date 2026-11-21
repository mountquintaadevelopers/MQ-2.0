import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft, Inbox, PenLine, Settings, UserCog, Users, X } from 'lucide-react'
import { site } from '../../data/config.js'

/**
 * The dashboard's left menu, by role:
 *   admin / manager → Leads, and the pages still to come (greyed out, "Soon");
 *   SEO writer      → Blogs only.
 * On phones it is a drawer opened from the top bar's menu button (closes on the backdrop, Escape, or a link).
 */
const MENUS = {
  staff: [
    { label: 'Leads', to: '/dashboard/leads', icon: Inbox },
    { label: 'Clients', icon: Users },
    { label: 'Users', icon: UserCog },
    { label: 'Settings', icon: Settings },
  ],
  seo: [{ label: 'Blogs', to: '/dashboard/blogs', icon: PenLine }],
}

export function Sidebar({ role, open, onClose }) {
  const pathname = usePathname()
  const items = role === 'seo' ? MENUS.seo : MENUS.staff

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <>
      {open && <div className="dash-sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className="dash-sidebar" data-open={open || undefined} aria-label="Dashboard menu">
        <div className="dash-sidebar-head">
          <Link href={items[0].to} className="dash-sidebar-brand" onClick={onClose}>
            {/* the cream logo, as on the site's dark footer */}
            <img src={site.logo.fullLight} alt={site.logo.alt} width={480} height={438} />
          </Link>
          <button type="button" className="dash-icon-button dash-sidebar-close" onClick={onClose} aria-label="Close menu">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="dash-sidebar-nav">
          <ul>
            {items.map(({ label, to, icon: Icon }) => (
              <li key={label}>
                {to ? (
                  <Link
                    href={to}
                    className="dash-nav-link"
                    aria-current={pathname === to || pathname.startsWith(`${to}/`) ? 'page' : undefined}
                    onClick={onClose}
                  >
                    <Icon className="size-[18px]" aria-hidden="true" /> {label}
                  </Link>
                ) : (
                  <span className="dash-nav-link" aria-disabled="true">
                    <Icon className="size-[18px]" aria-hidden="true" /> {label}
                    <span className="dash-soon-badge">Soon</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <Link href="/" className="dash-sidebar-back">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to website
        </Link>
      </aside>
    </>
  )
}
