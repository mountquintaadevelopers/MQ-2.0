import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Inbox, Settings, UserCog, Users, X } from 'lucide-react'
import { site } from '../../data/config.js'

/**
 * The dashboard's left menu: Leads (the page that exists) and the pages still to come, greyed out with
 * "Soon". On phones it is a drawer opened from the top bar's menu button (closes on the backdrop,
 * Escape, or a link).
 */
const COMING_SOON = [
  { label: 'Clients', icon: Users },
  { label: 'Users', icon: UserCog },
  { label: 'Settings', icon: Settings },
]

export function Sidebar({ open, onClose }) {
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
          <Link href="/dashboard/leads" className="dash-sidebar-brand" onClick={onClose}>
            {/* the cream logo, as on the site's dark footer */}
            <img src={site.logo.fullLight} alt={site.logo.alt} width={480} height={438} />
          </Link>
          <button type="button" className="dash-icon-button dash-sidebar-close" onClick={onClose} aria-label="Close menu">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="dash-sidebar-nav">
          <ul>
            <li>
              <Link href="/dashboard/leads" className="dash-nav-link" aria-current="page" onClick={onClose}>
                <Inbox className="size-[18px]" aria-hidden="true" /> Leads
              </Link>
            </li>
            {COMING_SOON.map(({ label, icon: Icon }) => (
              <li key={label}>
                <span className="dash-nav-link" aria-disabled="true">
                  <Icon className="size-[18px]" aria-hidden="true" /> {label}
                  <span className="dash-soon-badge">Soon</span>
                </span>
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
