import { useEffect, useState } from 'react'
import { CircleCheck, FileText, GitFork, Sparkles } from 'lucide-react'
import { Modal } from '../../ui/Modal.jsx'
import { parseImport } from '../../../lib/blogHtmlTemplate.js'
import { BLOG_TEMPLATES, templateLabel } from '../../../lib/blogTemplates.js'

/**
 * The blog editor's site-styled dialogs (never the browser's alert / confirm / prompt):
 *   ConfirmDialog  - "Delete this post?" / "Unpublish?" with a confirm button (red for deleting)
 *   DoneDialog     - the ✓ popup after an action, with one "Done" button (and "View on site" when live)
 *   ScheduleDialog - date + time → "Schedule"
 *   TemplateDialog - "New post": Standard, Query Fan Out or LLM Structure
 *   ImportDialog   - paste a finished post in the post's own template → fills the editor, then lists what to check
 */

export function ConfirmDialog({ open, title, message, confirmLabel, danger = false, busy = false, onConfirm, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={title} description={message} size="sm">
      <div className="dash-dialog-actions">
        <button type="button" className="dash-button dash-button-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className={`dash-button ${danger ? 'dash-button-danger' : 'dash-button-primary'}`} onClick={onConfirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

export function DoneDialog({ done, onClose }) {
  return (
    <Modal open={!!done} onClose={onClose} title={done?.title} description={done?.message} size="sm">
      <div className="blog-done">
        <CircleCheck className="blog-done-icon" aria-hidden="true" strokeWidth={1.25} />
        {done?.viewHref && (
          <a href={done.viewHref} target="_blank" rel="noopener noreferrer" className="dash-text-button">
            View on site
          </a>
        )}
        <button type="button" className="dash-button dash-button-primary w-full" onClick={onClose}>
          Done
        </button>
      </div>
    </Modal>
  )
}

/** Local "YYYY-MM-DD" and "HH:MM" for the date / time pickers. */
const pad = (n) => String(n).padStart(2, '0')
const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function ScheduleDialog({ open, busy, error, onSchedule, onClose }) {
  const [day, setDay] = useState('')
  const [time, setTime] = useState('09:00')

  useEffect(() => {
    if (!open) return
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
    setDay(localDay(tomorrow))
    setTime('09:00')
  }, [open])

  const at = day && time ? new Date(`${day}T${time}`) : null
  const inFuture = at && at.getTime() > Date.now()

  return (
    <Modal open={open} onClose={onClose} title="Schedule the post" description="It goes live on the website by itself at this time (within a few minutes)." size="sm">
      <div className="blog-schedule-fields">
        <label className="blog-field">
          <span className="blog-field-label">Date</span>
          <input type="date" className="dash-input" min={localDay(new Date())} value={day} onChange={(e) => setDay(e.target.value)} />
        </label>
        <label className="blog-field">
          <span className="blog-field-label">Time</span>
          <input type="time" className="dash-input" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
      </div>
      {at && !inFuture && <p className="blog-field-error">Choose a date and time in the future.</p>}
      {error && <p className="blog-field-error">{error}</p>}
      <div className="dash-dialog-actions">
        <button type="button" className="dash-button dash-button-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="dash-button dash-button-primary" disabled={!inFuture || busy} onClick={() => onSchedule(at.toISOString())}>
          {busy ? 'Scheduling…' : 'Schedule'}
        </button>
      </div>
    </Modal>
  )
}

const TEMPLATE_ICONS = { standard: FileText, 'query-fan-out': GitFork, 'llm-structure': Sparkles }

export function TemplateDialog({ open, busy, error, onChoose, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Choose a template" description="The editor opens with the template’s sections, ready to write in." size="md">
      <div className="blog-template-choices">
        {BLOG_TEMPLATES.map((t) => {
          const Icon = TEMPLATE_ICONS[t.value]
          return (
            <button key={t.value} type="button" className="blog-template-choice" disabled={!!busy} onClick={() => onChoose(t.value)}>
              <span className="blog-template-icon" aria-hidden="true">
                <Icon className="size-5" strokeWidth={1.6} />
              </span>
              <span>
                <span className="blog-template-choice-name">{t.label}</span>
                <span className="blog-template-choice-text">{busy === t.value ? 'Opening the editor…' : t.description}</span>
              </span>
            </button>
          )
        })}
      </div>
      {error && (
        <p className="blog-field-error mt-3" role="alert">
          {error}
        </p>
      )}
    </Modal>
  )
}

const IMPORT_EXAMPLES = {
  standard: "export const post = {\n  slug: 'buying-farmland-near-hosur',\n  title: '…',\n  content: [ { type: 'intro', text: '…' } ],\n}",
  'query-fan-out': '<article>\n  <h1>…</h1>\n  <p>…</p>\n  <h2>Key takeaways</h2>\n  …\n</article>',
  'llm-structure': '<article>\n  <h1>…</h1>\n  <p>…</p>\n  <div class="quick-answer"><p><strong>In short:</strong> …</p></div>\n  …\n</article>',
}

/** template: the post's template - a post written for another one is refused (lib/blogHtmlTemplate.js). */
export function ImportDialog({ open, template = 'standard', onImport, onClose }) {
  const [source, setSource] = useState('')
  const [error, setError] = useState('')
  const [notes, setNotes] = useState(null) // after importing: the list of things to check

  useEffect(() => {
    if (!open) return
    setSource('')
    setError('')
    setNotes(null)
  }, [open])

  const runImport = () => {
    try {
      const { post, notes: found } = parseImport(source, template)
      onImport(post)
      setNotes(found)
      setError('')
    } catch (err) {
      setError(err.wrongTemplate ? err.message : `That couldn’t be read: ${err.message}`)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={notes ? 'Imported' : `Import a ${templateLabel(template)} post`}
      description={notes ? undefined : template === 'standard' ? 'Paste a post written as  export const post = { slug, title, … }. It replaces what’s in the editor.' : `Paste the finished ${templateLabel(template)} HTML, from <article> to </article>. It replaces the title, sections and FAQs in the editor.`}
      size="lg"
    >
      {notes ? (
        <div>
          {notes.length ? (
            <>
              <p className="blog-import-lead">The editor is filled in. Please check:</p>
              <ul className="blog-import-notes">
                {notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </>
          ) : (
            <p className="blog-import-lead">The editor is filled in – nothing to check.</p>
          )}
          <div className="dash-dialog-actions">
            <button type="button" className="dash-button dash-button-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      ) : (
        <div>
          <textarea
            className="dash-textarea blog-import-source"
            rows={14}
            spellCheck={false}
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder={IMPORT_EXAMPLES[template]}
            aria-label="The template"
          />
          {error && <p className="blog-field-error">{error}</p>}
          <div className="dash-dialog-actions">
            <button type="button" className="dash-button dash-button-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="dash-button dash-button-primary" disabled={!source.trim()} onClick={runImport}>
              Import
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
