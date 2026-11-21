import { useEffect, useRef, useState } from 'react'
import { Bold, Link2 } from 'lucide-react'
import { Modal } from '../../ui/Modal.jsx'
import { SITE_PAGES } from '../../../lib/blogSeo.js'

/**
 * A text box for a block, with the two formatting buttons: Bold (wraps the selection in **…**) and Link
 * (opens the Link dialog and inserts [text](address)). The website turns these marks into real bold
 * text and links (components/blog/BlogBlocks.jsx) - no HTML is ever stored.
 *
 *   <BlogTextField label="Paragraph" value={text} onChange={setText} rows={4} hint="…" />
 */
export function BlogTextField({ label, value, onChange, rows = 3, hint, placeholder, large = false, formatting = true }) {
  const ref = useRef(null)
  const [linkFor, setLinkFor] = useState(null) // { start, end, text } while the Link dialog is open

  const selection = () => {
    const el = ref.current
    return { start: el.selectionStart, end: el.selectionEnd, text: value.slice(el.selectionStart, el.selectionEnd) }
  }
  const replace = (start, end, insert, cursor) => {
    onChange(value.slice(0, start) + insert + value.slice(end))
    requestAnimationFrame(() => {
      const el = ref.current
      if (!el) return
      el.focus()
      el.setSelectionRange(cursor, cursor)
    })
  }
  const bold = () => {
    const { start, end, text } = selection()
    const inner = text || 'bold text'
    replace(start, end, `**${inner}**`, start + inner.length + 4)
  }

  return (
    <div className="blog-field">
      <div className="blog-field-head">
        <span className="blog-field-label">{label}</span>
        {formatting && (
          <span className="blog-format-buttons">
            <button type="button" className="blog-format-button" onMouseDown={(e) => e.preventDefault()} onClick={bold} aria-label="Bold" title="Bold">
              <Bold className="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="blog-format-button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setLinkFor(selection())}
              aria-label="Link"
              title="Link"
            >
              <Link2 className="size-3.5" aria-hidden="true" />
            </button>
          </span>
        )}
      </div>
      <textarea
        ref={ref}
        className={`dash-textarea blog-textarea ${large ? 'blog-textarea-large' : ''}`}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
      />
      {hint && <p className="blog-field-hint">{hint}</p>}
      <LinkDialog
        open={!!linkFor}
        initialText={linkFor?.text || ''}
        onClose={() => setLinkFor(null)}
        onInsert={(text, href) => {
          const { start, end } = linkFor
          const insert = `[${text}](${href})`
          setLinkFor(null)
          replace(start, end, insert, start + insert.length)
        }}
      />
    </div>
  )
}

/** A link address the blog accepts: a site page ("/…") or another website ("https://…"). */
export function linkProblem(href) {
  const h = href.trim()
  if (!h) return 'Add an address.'
  if (/^\/(?!\/)[^\s()]*$/.test(h)) return null
  if (/^https:\/\/[^\s()]+\.[^\s()]+$/i.test(h)) return null
  if (/^http:\/\//i.test(h)) return 'Use the secure address – it starts with https://'
  return 'A site page starts with “/” (e.g. /view-plots); another website needs https://'
}

export function LinkDialog({ open, initialText, onInsert, onClose }) {
  const [text, setText] = useState('')
  const [href, setHref] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setText(initialText)
    setHref('')
    setError('')
  }, [open, initialText])

  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return setError('Add the link text.')
    const problem = linkProblem(href)
    if (problem) return setError(problem)
    onInsert(text.trim().replace(/[[\]]/g, ''), href.trim())
  }

  return (
    <Modal open={open} onClose={onClose} title="Add a link" size="md">
      <form onSubmit={submit} noValidate className="grid gap-4">
        <label className="blog-field">
          <span className="blog-field-label">Link text</span>
          <input className="dash-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. see the plots" />
        </label>
        <label className="blog-field">
          <span className="blog-field-label">Address</span>
          <input className="dash-input" value={href} onChange={(e) => setHref(e.target.value)} placeholder="/view-plots  or  https://…" />
        </label>
        <div>
          <p className="blog-field-label">Site pages</p>
          <div className="blog-quick-links">
            {SITE_PAGES.map((page) => (
              <button key={page.path} type="button" className="dash-chip" aria-pressed={href === page.path} onClick={() => setHref(page.path)}>
                {page.label}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="blog-field-error">{error}</p>}
        <div className="dash-dialog-actions">
          <button type="button" className="dash-button dash-button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="dash-button dash-button-primary">
            Add link
          </button>
        </div>
      </form>
    </Modal>
  )
}
