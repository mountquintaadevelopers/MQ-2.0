import { useRef, useState } from 'react'
import { Bell } from 'lucide-react'
import { useClickOutside } from '../../hooks/useClickOutside.js'
import { sourceLabel, timeAgo } from '../../lib/leadQueries.js'

/**
 * The bell: the number of leads this person hasn't opened yet, and a dropdown with the newest of them
 * (name · source · time ago). Clicking one opens it; "Mark all as seen" clears the count.
 * Counts come from the database (my_unseen_lead_count / my_unseen_leads), per person.
 */
export function NotificationBell({ count, leads, onOpenLead, onMarkAllSeen }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useClickOutside(ref, open, () => setOpen(false))

  return (
    <div className="dash-dropdown" ref={ref}>
      <button
        type="button"
        className="dash-icon-button dash-bell-button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={count ? `New leads: ${count} unseen` : 'New leads'}
      >
        <Bell className="size-5" aria-hidden="true" />
        {count > 0 && <span className="dash-bell-count">{count > 99 ? '99+' : count}</span>}
      </button>

      {open && (
        <div className="dash-dropdown-panel dash-bell-panel">
          <div className="dash-dropdown-head">
            <p className="dash-dropdown-title">New leads</p>
            {count > 0 && (
              <button type="button" className="dash-text-button" onClick={onMarkAllSeen}>
                Mark all as seen
              </button>
            )}
          </div>
          {leads.length ? (
            <ul className="dash-bell-list">
              {leads.map((lead) => (
                <li key={lead.id}>
                  <button
                    type="button"
                    className="dash-bell-item"
                    onClick={() => {
                      setOpen(false)
                      onOpenLead(lead.id)
                    }}
                  >
                    <span className="dash-bell-item-name">{lead.name}</span>
                    <span className="dash-bell-item-meta">
                      {sourceLabel(lead.source)} · {timeAgo(lead.created_at)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dash-bell-empty">You’re all caught up.</p>
          )}
        </div>
      )}
    </div>
  )
}
