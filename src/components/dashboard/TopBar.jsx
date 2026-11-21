import { Menu } from 'lucide-react'
import { NotificationBell } from './NotificationBell.jsx'
import { UserMenu } from './UserMenu.jsx'

/** The bar above every dashboard page: the menu button (phones), the bell and the user menu. */
export function TopBar({ profile, onOpenMenu, unseen, onOpenLead, onMarkAllSeen, alertsOn, setAlertsOn }) {
  return (
    <header className="dash-topbar">
      <button type="button" className="dash-icon-button dash-menu-button" onClick={onOpenMenu} aria-label="Open menu">
        <Menu className="size-5" aria-hidden="true" />
      </button>
      <div className="dash-topbar-actions">
        <NotificationBell count={unseen.count} leads={unseen.leads} onOpenLead={onOpenLead} onMarkAllSeen={onMarkAllSeen} />
        <UserMenu profile={profile} alertsOn={alertsOn} setAlertsOn={setAlertsOn} />
      </div>
    </header>
  )
}
