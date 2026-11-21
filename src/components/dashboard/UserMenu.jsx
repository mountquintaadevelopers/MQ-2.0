import { useRef, useState } from 'react'
import { ChevronDown, KeyRound, LogOut } from 'lucide-react'
import { useClickOutside } from '../../hooks/useClickOutside.js'
import { logout } from '../../lib/authActions.js'
import { ChangePasswordDialog } from './ChangePasswordDialog.jsx'

/**
 * The user menu in the top bar: who is signed in (name, email, role), "Sound & desktop alerts" On/Off
 * (new-lead alerts, so admins and managers only - remembered per browser, hooks/useLeadAlerts.js),
 * "Change password" and "Log out".
 */
const ROLE_LABELS = { admin: 'Admin', manager: 'Manager', seo: 'SEO writer' }

// shown under the switch when alerts are on but the desktop part can't work
const PERMISSION_NOTES = {
  denied: 'Desktop notifications are blocked. Allow them for this site in your browser (the icon left of the address bar), then reload.',
  unsupported: 'This browser can’t show desktop notifications – the sound and the in-page card still work.',
}

export function UserMenu({ profile, showAlerts, alertsOn, setAlertsOn, notifyPermission }) {
  const [open, setOpen] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const ref = useRef(null)
  useClickOutside(ref, open, () => setOpen(false))

  const name = profile.full_name || profile.email
  const initials = name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <div className="dash-dropdown" ref={ref}>
      <button type="button" className="dash-user-button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Your account">
        <span className="dash-avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="dash-user-button-name">{name}</span>
        <ChevronDown className="size-4" aria-hidden="true" />
      </button>

      {open && (
        <div className="dash-dropdown-panel dash-user-panel">
          <div className="dash-user-summary">
            <p className="dash-user-name">{name}</p>
            <p className="dash-user-email">{profile.email}</p>
            <span className="dash-role-badge">{ROLE_LABELS[profile.role] || profile.role}</span>
          </div>
          <div className="dash-user-actions">
            {showAlerts && (
              <button type="button" role="switch" aria-checked={alertsOn} className="dash-menu-item" onClick={() => setAlertsOn(!alertsOn)}>
                <span>Sound & desktop alerts</span>
                <span className="dash-switch" data-on={alertsOn || undefined}>
                  {alertsOn ? 'On' : 'Off'}
                </span>
              </button>
            )}
            {showAlerts && alertsOn && PERMISSION_NOTES[notifyPermission] && (
              <p className="dash-menu-note" role="status">
                {PERMISSION_NOTES[notifyPermission]}
              </p>
            )}
            <button
              type="button"
              className="dash-menu-item"
              onClick={() => {
                setOpen(false)
                setChangingPassword(true)
              }}
            >
              <span>Change password</span>
              <KeyRound className="size-4" aria-hidden="true" />
            </button>
            <form action={logout}>
              <button type="submit" className="dash-menu-item">
                <span>Log out</span>
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      )}

      <ChangePasswordDialog open={changingPassword} onClose={() => setChangingPassword(false)} />
    </div>
  )
}
