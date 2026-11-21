import { formatDateTime, formatDay, statusLabel } from '../../lib/leadQueries.js'

/**
 * The lead's history, oldest first: "Lead received", then every change written by the database
 * itself (lead_events - nobody can add or edit these): status changes, follow-up dates, archive, restore.
 */
function describe(event) {
  const actor = event.actor?.full_name || event.actor?.email || 'Someone'
  switch (event.kind) {
    case 'status':
      return `${actor} changed status: ${statusLabel(event.from_status)} → ${statusLabel(event.to_status)}`
    case 'follow_up':
      return event.follow_up_on
        ? `${actor} set the follow-up date to ${formatDay(event.follow_up_on, { year: true })}`
        : `${actor} cleared the follow-up date`
    case 'archived':
      return `${actor} archived the lead`
    case 'restored':
      return `${actor} restored the lead`
    default:
      return `${actor} changed the lead`
  }
}

export function LeadHistory({ lead, events }) {
  const items = [{ id: 'received', text: 'Lead received', at: lead.created_at }, ...events.map((e) => ({ id: e.id, text: describe(e), at: e.created_at }))]
  return (
    <section className="dash-panel-section" aria-labelledby="dash-history-title">
      <h3 id="dash-history-title" className="dash-panel-heading">
        History
      </h3>
      <ol className="dash-history">
        {items.map((item) => (
          <li key={item.id} className="dash-history-item">
            <p className="dash-history-text">{item.text}</p>
            <time className="dash-history-time" dateTime={item.at}>
              {formatDateTime(item.at)}
            </time>
          </li>
        ))}
      </ol>
    </section>
  )
}
