import { useRef, useState } from 'react'
import { ArrowLeft, CalendarClock, ChevronDown, ExternalLink, Eye, FileInput, Send, Trash2 } from 'lucide-react'
import { useClickOutside } from '../../../hooks/useClickOutside.js'
import { STATUS_LABELS } from '../../../lib/blogSeo.js'
import { templateLabel } from '../../../lib/blogTemplates.js'

/**
 * The editor's sticky top bar: ← Blogs · status pill · the post's template · "Saving… / Saved / Unsaved changes" ·
 * Import from template · Preview · View on site · Delete draft (Delete post) · Save draft · the Publish split button
 * (Publish now / Schedule…). Once live: Update and Unpublish (back to draft) instead.
 */
export function BlogEditorBar({ status, template, saveState, busy, onPreview, onViewSite, onBack, onImport, onDelete, onSaveDraft, onPublish, onSchedule, onUpdate, onUnpublish }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  useClickOutside(menuRef, menuOpen, () => setMenuOpen(false))
  const live = status !== 'draft'
  const saveLabel = { saving: 'Saving…', saved: 'Saved', dirty: 'Unsaved changes', error: 'Not saved' }[saveState]

  return (
    <div className="blog-editor-bar">
      <button type="button" className="blog-back-link" onClick={onBack}>
        <ArrowLeft className="size-4" aria-hidden="true" /> Blogs
      </button>
      <span className="blog-status-pill" data-status={status}>
        {STATUS_LABELS[status]}
      </span>
      <span className="blog-template-name">{templateLabel(template)}</span>
      <span className="blog-save-state" data-state={saveState} aria-live="polite">
        {saveLabel}
      </span>

      <div className="blog-editor-bar-actions">
        <button type="button" className="dash-button dash-button-secondary dash-button-small" onClick={onImport}>
          <FileInput className="size-4" aria-hidden="true" /> <span className="blog-hide-narrow">Import from template</span>
        </button>
        <button type="button" className="dash-button dash-button-secondary dash-button-small" disabled={busy} onClick={onPreview}>
          <Eye className="size-4" aria-hidden="true" /> Preview
        </button>
        {/* the post inside the real website (header, footer…), in a new tab - before it's published */}
        <button type="button" className="dash-button dash-button-secondary dash-button-small" disabled={busy} onClick={onViewSite}>
          <ExternalLink className="size-4" aria-hidden="true" /> View on site
        </button>
        <button type="button" className="dash-button dash-button-secondary dash-button-small" onClick={onDelete}>
          <Trash2 className="size-4" aria-hidden="true" /> <span className="blog-hide-narrow">{live ? 'Delete post' : 'Delete draft'}</span>
        </button>

        {live ? (
          <>
            <button type="button" className="dash-button dash-button-secondary dash-button-small" disabled={busy} onClick={onUnpublish}>
              Unpublish (back to draft)
            </button>
            <button type="button" className="dash-button dash-button-primary dash-button-small" disabled={busy} onClick={onUpdate}>
              Update
            </button>
          </>
        ) : (
          <>
            <button type="button" className="dash-button dash-button-secondary dash-button-small" disabled={busy} onClick={onSaveDraft}>
              Save draft
            </button>
            <div className="blog-split-button" ref={menuRef}>
              <button type="button" className="dash-button dash-button-primary dash-button-small blog-split-main" disabled={busy} onClick={onPublish}>
                <Send className="size-4" aria-hidden="true" /> Publish
              </button>
              <button
                type="button"
                className="dash-button dash-button-primary dash-button-small blog-split-toggle"
                disabled={busy}
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="More publish options"
              >
                <ChevronDown className="size-4" aria-hidden="true" />
              </button>
              {menuOpen && (
                <div className="dash-select-menu blog-split-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className="dash-select-option"
                    onClick={() => {
                      setMenuOpen(false)
                      onPublish()
                    }}
                  >
                    <Send className="size-4" aria-hidden="true" /> Publish now
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="dash-select-option"
                    onClick={() => {
                      setMenuOpen(false)
                      onSchedule()
                    }}
                  >
                    <CalendarClock className="size-4" aria-hidden="true" /> Schedule…
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
