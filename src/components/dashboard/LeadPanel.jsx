import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArchiveRestore, Archive, ChevronDown, ChevronUp, Mail, MessageCircle, Phone, X } from 'lucide-react'
import { StatusSelect } from './StatusSelect.jsx'
import { LeadNotes } from './LeadNotes.jsx'
import { LeadHistory } from './LeadHistory.jsx'
import { ArchiveDialog } from './ArchiveDialog.jsx'
import { createSupabaseBrowser } from '../../lib/supabaseBrowser.js'
import { businessDate, formatDateTime, formatDay, phoneDigits, sourceLabel } from '../../lib/leadQueries.js'

/**
 * One lead, in a panel from the side (opened by a row, the bell, or ?lead=<id> in the URL).
 * Opening it marks the lead as seen for this person (lead_views). Call / WhatsApp / Email, status,
 * follow-up date, every detail the visitor sent and where they came from, notes, and the history.
 * Admins also archive / restore. The arrow keys and Escape are handled by the page (DashboardLeads).
 *
 * onUpdate(id, changes) → true when saved · onStatusChange(lead, status) (asks for a date on Follow-up)
 */
export function LeadPanel({ leadId, isAdmin, version, hasPrev, hasNext, onPrev, onNext, onClose, onUpdate, onStatusChange, onSeen, onArchived }) {
  const supabase = useMemo(() => createSupabaseBrowser(), [])
  const [lead, setLead] = useState(null)
  const [notes, setNotes] = useState([])
  const [events, setEvents] = useState([])
  const [missing, setMissing] = useState(false)
  const [followUpDate, setFollowUpDate] = useState('')
  const [confirmArchive, setConfirmArchive] = useState(false)

  const load = useCallback(async () => {
    const [leadResult, notesResult, eventsResult] = await Promise.all([
      supabase.from('leads').select('*').eq('id', leadId).maybeSingle(),
      supabase.from('lead_notes').select('id, body, created_at, author:profiles(full_name, email)').eq('lead_id', leadId).order('created_at', { ascending: false }),
      supabase
        .from('lead_events')
        .select('id, kind, from_status, to_status, follow_up_on, created_at, actor:profiles(full_name, email)')
        .eq('lead_id', leadId)
        .order('created_at', { ascending: true })
        .order('id', { ascending: true }), // status + date saved together share a time; id keeps their order
    ])
    // not found, or not allowed (a manager can't open an archived lead)
    if (!leadResult.data) return setMissing(true)
    setMissing(false)
    setLead(leadResult.data)
    setFollowUpDate(leadResult.data.follow_up_on || '')
    setNotes(notesResult.data || [])
    setEvents(eventsResult.data || [])
  }, [supabase, leadId])

  // load, and again after any change (Realtime or this person's own edits)
  useEffect(() => {
    load()
  }, [load, version])

  // Opening = seen by me. Already seen → the database says "duplicate", which is fine.
  useEffect(() => {
    supabase
      .from('lead_views')
      .insert({ lead_id: leadId })
      .then(({ error }) => {
        if (!error) onSeen()
      })
  }, [supabase, leadId]) // onSeen is a fresh function every render; only a new lead should count

  const addNote = async (body) => {
    const { error } = await supabase.from('lead_notes').insert({ lead_id: leadId, body })
    if (error) return false
    load()
    return true
  }

  const saveFollowUp = async (date) => {
    if (await onUpdate(leadId, { follow_up_on: date || null })) load()
  }

  const archive = async () => {
    setConfirmArchive(false)
    if (await onUpdate(leadId, { archived_at: new Date().toISOString() })) onArchived()
  }
  const restore = async () => {
    if (await onUpdate(leadId, { archived_at: null })) onArchived()
  }

  const digits = phoneDigits(lead?.phone)
  const campaign = lead
    ? [lead.utm_source, lead.utm_medium, lead.utm_campaign, lead.utm_term, lead.utm_content].filter(Boolean).join(' / ')
    : ''
  const details = lead
    ? [
        ['Email', lead.email],
        ['Phone', lead.phone],
        ['City', lead.city],
        ['Budget', lead.budget],
        ['Plot', lead.plot],
        ['Visit date', lead.visit_date && formatDay(lead.visit_date, { year: true })],
        ['People', lead.visitors],
        ['Interested in', lead.interest],
        ['Callback', lead.callback == null ? null : lead.callback ? 'Yes' : 'No'],
        ['Source', sourceLabel(lead.source)],
        ['Sent from', lead.page_path],
        ['First page', lead.landing_page],
        ['Came from', lead.referrer || 'Direct visit'],
        ['Campaign', campaign],
        ['Received', formatDateTime(lead.created_at)],
      ].filter(([, value]) => value)
    : []

  return (
    <aside className="dash-panel" aria-label={lead ? `Lead: ${lead.name}` : 'Lead'}>
      <div className="dash-panel-head">
        <div className="dash-panel-nav">
          <button type="button" className="dash-icon-button" onClick={onPrev} disabled={!hasPrev} aria-label="Previous lead (↑)">
            <ChevronUp className="size-5" aria-hidden="true" />
          </button>
          <button type="button" className="dash-icon-button" onClick={onNext} disabled={!hasNext} aria-label="Next lead (↓)">
            <ChevronDown className="size-5" aria-hidden="true" />
          </button>
        </div>
        <button type="button" className="dash-icon-button" onClick={onClose} aria-label="Close (Esc)">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      {missing ? (
        <div className="dash-panel-body">
          <p className="dash-empty-title">This lead isn’t available</p>
          <p className="dash-empty-text">It may have been archived, or the link is wrong.</p>
        </div>
      ) : !lead ? (
        <div className="dash-panel-body">
          <p className="dash-card-note">Loading…</p>
        </div>
      ) : (
        <div className="dash-panel-body">
          <h2 className="dash-panel-title">{lead.name}</h2>
          {lead.archived_at && <p className="dash-panel-archived">Archived on {formatDateTime(lead.archived_at)}</p>}

          <div className="dash-quick-actions">
            <a className="dash-button dash-button-secondary dash-button-small" href={`tel:+${digits}`}>
              <Phone className="size-4" aria-hidden="true" /> Call
            </a>
            <a className="dash-button dash-button-secondary dash-button-small" href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
            </a>
            {lead.email && (
              <a className="dash-button dash-button-secondary dash-button-small" href={`mailto:${lead.email}`}>
                <Mail className="size-4" aria-hidden="true" /> Email
              </a>
            )}
          </div>

          <div className="dash-panel-controls">
            <div className="dash-panel-control">
              <span className="dash-panel-label">Status</span>
              <StatusSelect value={lead.status} onChange={(status) => onStatusChange(lead, status)} />
            </div>
            <div className="dash-panel-control">
              <label className="dash-panel-label" htmlFor="dash-follow-up-date">
                Follow-up date
              </label>
              <div className="dash-follow-up-row">
                <input
                  id="dash-follow-up-date"
                  type="date"
                  className="dash-input"
                  min={businessDate()}
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                />
                {followUpDate !== (lead.follow_up_on || '') && (
                  <button type="button" className="dash-button dash-button-primary dash-button-small" onClick={() => saveFollowUp(followUpDate)}>
                    Save
                  </button>
                )}
                {lead.follow_up_on && (
                  <button type="button" className="dash-text-button" onClick={() => saveFollowUp(null)}>
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          <section className="dash-panel-section" aria-labelledby="dash-details-title">
            <h3 id="dash-details-title" className="dash-panel-heading">
              Details
            </h3>
            <dl className="dash-details">
              {details.map(([label, value]) => (
                <div key={label} className="dash-detail">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <LeadNotes notes={notes} onAdd={addNote} />
          <LeadHistory lead={lead} events={events} />

          {isAdmin && (
            <div className="dash-panel-admin">
              {lead.archived_at ? (
                <button type="button" className="dash-button dash-button-secondary dash-button-small" onClick={restore}>
                  <ArchiveRestore className="size-4" aria-hidden="true" /> Restore
                </button>
              ) : (
                <button type="button" className="dash-button dash-button-secondary dash-button-small" onClick={() => setConfirmArchive(true)}>
                  <Archive className="size-4" aria-hidden="true" /> Archive
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <ArchiveDialog lead={confirmArchive ? lead : null} onConfirm={archive} onClose={() => setConfirmArchive(false)} />
    </aside>
  )
}
