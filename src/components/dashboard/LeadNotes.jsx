import { useState } from 'react'
import { formatDateTime } from '../../lib/leadQueries.js'

/**
 * The lead panel's notes: newest first with author and time, and a box to add one. The database
 * records the author itself (it can't be faked) and allows 1–4000 characters.
 * onAdd(body) → resolves true when saved.
 */
const MAX_LENGTH = 4000

export function LeadNotes({ notes, onAdd }) {
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const text = body.trim()
    if (!text) return
    setSaving(true)
    const saved = await onAdd(text)
    setSaving(false)
    if (saved) setBody('')
  }

  return (
    <section className="dash-panel-section" aria-labelledby="dash-notes-title">
      <h3 id="dash-notes-title" className="dash-panel-heading">
        Notes
      </h3>
      <form onSubmit={handleSubmit} className="dash-note-form">
        <textarea
          className="dash-textarea"
          rows={3}
          maxLength={MAX_LENGTH}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Add a note – a call, a quote sent, what they need…"
          aria-label="Add a note"
        />
        <button type="submit" className="dash-button dash-button-primary dash-button-small" disabled={saving || !body.trim()}>
          {saving ? 'Saving…' : 'Add note'}
        </button>
      </form>
      {notes.length > 0 && (
        <ul className="dash-note-list">
          {notes.map((note) => (
            <li key={note.id} className="dash-note">
              <p className="dash-note-body">{note.body}</p>
              <p className="dash-note-meta">
                {note.author?.full_name || note.author?.email || 'Someone'} · {formatDateTime(note.created_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
