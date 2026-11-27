import { Inbox, SearchX, Archive } from 'lucide-react'
import { StatusSelect } from './StatusSelect.jsx'
import { businessDate, followUpTag, formatDateTime, sourceLabel, timeAgo } from '../../lib/leadQueries.js'

/**
 * The leads list: Name (with its tags), Contact, Source, Received, Status (changed right in the row).
 * Tags: NEW (this person hasn't opened it yet), Repeat (same phone or email as an earlier lead), and on
 * follow-ups "Follow up {date}" / "Due today" / "Overdue". Clicking a row opens the lead panel.
 * On phones each row becomes a card (styles/dashboard.css). Columns have fixed widths, so long names and emails
 * are cut with "…" on one line (the full text on hover, and in full in the lead panel).
 *
 * empty: 'none' (no leads yet) | 'filtered' (nothing matches) | 'archived' (no archived leads)
 */
const EMPTY = {
  none: { icon: Inbox, title: 'No leads yet', text: 'Enquiries from the website’s forms will appear here as soon as they arrive.' },
  filtered: { icon: SearchX, title: 'Nothing matches these filters', text: 'Try other dates or a different search.' },
  archived: { icon: Archive, title: 'No archived leads', text: 'Leads you archive will be kept here.' },
}

export function LeadsTable({ rows, repeatIds, loading, error, empty, activeId, onOpen, onStatusChange, onClearFilters }) {
  if (error) {
    return (
      <div className="dash-card dash-empty">
        <p className="dash-empty-title">Couldn’t load the leads</p>
        <p className="dash-empty-text">{error}</p>
      </div>
    )
  }

  if (!loading && !rows.length) {
    const { icon: Icon, title, text } = EMPTY[empty]
    return (
      <div className="dash-card dash-empty">
        <Icon className="dash-empty-icon" aria-hidden="true" strokeWidth={1.5} />
        <p className="dash-empty-title">{title}</p>
        <p className="dash-empty-text">{text}</p>
        {empty === 'filtered' && (
          <button type="button" className="dash-button dash-button-secondary dash-button-small" onClick={onClearFilters}>
            Clear filters
          </button>
        )}
      </div>
    )
  }

  const today = businessDate()
  return (
    <div className="dash-card dash-table-card" aria-busy={loading}>
      <table className="dash-table dash-leads-table">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Contact</th>
            <th scope="col">Source</th>
            <th scope="col">Received</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((lead) => {
            const isNew = !lead.lead_views?.length
            const followUp = followUpTag(lead, today)
            return (
              <tr key={lead.id} className="dash-table-row" data-active={lead.id === activeId || undefined} onClick={() => onOpen(lead.id)}>
                <td className="dash-table-name-cell">
                  <button
                    type="button"
                    className="dash-row-name"
                    title={lead.name}
                    onClick={(e) => {
                      e.stopPropagation()
                      onOpen(lead.id)
                    }}
                  >
                    {lead.name}
                  </button>
                  {(isNew || repeatIds.has(lead.id) || followUp) && (
                    <span className="dash-tags">
                      {isNew && (
                        <span className="dash-tag" data-tone="new">
                          NEW
                        </span>
                      )}
                      {repeatIds.has(lead.id) && (
                        <span className="dash-tag" data-tone="repeat">
                          Repeat
                        </span>
                      )}
                      {followUp && (
                        <span className="dash-tag" data-tone={followUp.tone}>
                          {followUp.label}
                        </span>
                      )}
                    </span>
                  )}
                </td>
                <td data-label="Contact">
                  <span className="dash-contact-phone">{lead.phone}</span>
                  {lead.email && (
                    <span className="dash-contact-email" title={lead.email}>
                      {lead.email}
                    </span>
                  )}
                </td>
                <td data-label="Source">{sourceLabel(lead.source)}</td>
                <td data-label="Received">
                  <time dateTime={lead.created_at} title={formatDateTime(lead.created_at)}>
                    {timeAgo(lead.created_at)}
                  </time>
                </td>
                <td data-label="Status" onClick={(e) => e.stopPropagation()}>
                  <StatusSelect value={lead.status} onChange={(status) => onStatusChange(lead, status)} label={`Status of ${lead.name}`} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
