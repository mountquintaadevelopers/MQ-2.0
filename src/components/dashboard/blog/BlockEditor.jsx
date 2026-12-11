import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Copy, Minus, Plus, Trash2 } from 'lucide-react'
import { useClickOutside } from '../../../hooks/useClickOutside.js'
import { BlogTextField } from './BlogTextField.jsx'
import { ImageUpload } from './ImageUpload.jsx'
import { DashSelect } from '../DashSelect.jsx'
import { SITE_PAGES } from '../../../lib/blogSeo.js'

/**
 * One block of the post in the editor: its fields (by type) and Move up / Move down / Duplicate / Remove.
 * Focusing anything inside makes it the "active" block - "+ ADD" puts new blocks after it.
 * Stored shapes: lib/blogSeo.js (newBlock) and components/blog/BlogBlocks.jsx (how the site shows them).
 */
// (in this order in the "+ Add block" menu: two per row)
export const BLOCK_LABELS = {
  intro: 'Intro',
  h2: 'Heading (H2)',
  h3: 'Sub-heading (H3)',
  paragraph: 'Paragraph',
  answer: 'Quick answer',
  list: 'List',
  table: 'Table',
  tip: 'Tip box',
  warning: 'Warning box',
  image: 'Image',
  quote: 'Quote',
  services: 'Site pages',
  cta: 'Call to action',
}

function TableEditor({ block, set }) {
  const columns = block.headers.length
  const update = (headers, rows) => set({ ...block, headers, rows })
  return (
    <div className="blog-table-editor">
      <div className="blog-table-scroll">
        <table>
          <thead>
            <tr>
              {block.headers.map((h, c) => (
                <th key={c}>
                  <input
                    className="dash-input"
                    value={h}
                    placeholder={`Heading ${c + 1}`}
                    onChange={(e) => update(block.headers.map((x, i) => (i === c ? e.target.value : x)), block.rows)}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c}>
                    <input
                      className="dash-input"
                      value={cell}
                      onChange={(e) =>
                        update(
                          block.headers,
                          block.rows.map((rw, ri) => (ri === r ? rw.map((x, ci) => (ci === c ? e.target.value : x)) : rw))
                        )
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.hint && <p className="blog-field-hint">{block.hint}</p>}
      <div className="blog-table-buttons">
        <button type="button" className="dash-text-button" onClick={() => update(block.headers, [...block.rows, Array(columns).fill('')])}>
          <Plus className="inline size-3.5" aria-hidden="true" /> Row
        </button>
        <button type="button" className="dash-text-button" disabled={block.rows.length <= 1} onClick={() => update(block.headers, block.rows.slice(0, -1))}>
          <Minus className="inline size-3.5" aria-hidden="true" /> Row
        </button>
        <button
          type="button"
          className="dash-text-button"
          disabled={columns >= 8}
          onClick={() => update([...block.headers, ''], block.rows.map((r) => [...r, '']))}
        >
          <Plus className="inline size-3.5" aria-hidden="true" /> Column
        </button>
        <button
          type="button"
          className="dash-text-button"
          disabled={columns <= 1}
          onClick={() => update(block.headers.slice(0, -1), block.rows.map((r) => r.slice(0, -1)))}
        >
          <Minus className="inline size-3.5" aria-hidden="true" /> Column
        </button>
      </div>
    </div>
  )
}

function SitePagesEditor({ block, set }) {
  const items = block.items
  const setItem = (i, changes) => set({ ...block, items: items.map((it, n) => (n === i ? { ...it, ...changes } : it)) })
  return (
    <div className="grid gap-3">
      {items.map((item, i) => (
        <div key={i} className="blog-site-page-row">
          <DashSelect
            label="Site page"
            value={item.slug}
            options={[{ value: '', label: 'Choose a page' }, ...SITE_PAGES.map((p) => ({ value: p.path, label: p.label }))]}
            onChange={(slug) => setItem(i, { slug, name: SITE_PAGES.find((p) => p.path === slug)?.label || '' })}
          />
          <input className="dash-input flex-1" value={item.reason} placeholder="Why it fits (one line)" onChange={(e) => setItem(i, { reason: e.target.value })} />
          <button
            type="button"
            className="dash-icon-button"
            disabled={items.length <= 1}
            onClick={() => set({ ...block, items: items.filter((_, n) => n !== i) })}
            aria-label="Remove this page"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      ))}
      <button type="button" className="dash-text-button justify-self-start" onClick={() => set({ ...block, items: [...items, { slug: '', name: '', reason: '' }] })}>
        + Add a page
      </button>
    </div>
  )
}

function Fields({ block, set, postId }) {
  // block.hint: the template's grey text in an empty box (lib/blogTemplates.js)
  const text = (label, opts = {}) => <BlogTextField label={label} value={block.text} placeholder={block.hint} onChange={(t) => set({ ...block, text: t })} {...opts} />
  switch (block.type) {
    case 'intro':
      return text('Intro', { rows: 3, large: true, hint: 'The larger opening paragraph – put the main keyword in the first sentence.' })
    case 'h2':
      return text('Heading (H2)', { rows: 1, formatting: false })
    case 'h3':
      return text('Sub-heading (H3)', { rows: 1, formatting: false })
    case 'paragraph':
      return text('Paragraph', { rows: 4 })
    case 'answer':
      return text('Quick answer', { rows: 3, hint: 'Shown in a box that starts with “In short:”. 40–60 words.' })
    case 'quote':
      return text('Quote', { rows: 2 })
    case 'tip':
      return text('💡 Tip', { rows: 2 })
    case 'warning':
      return text('⚠️ Warning', { rows: 2 })
    case 'list':
      return (
        <div className="grid gap-2">
          <BlogTextField
            label="List – one item per line"
            rows={4}
            value={block.items.join('\n')}
            placeholder={block.hint}
            onChange={(t) => set({ ...block, items: t.split('\n') })}
          />
          <label className="blog-checkbox">
            <input type="checkbox" checked={!!block.ordered} onChange={(e) => set({ ...block, ordered: e.target.checked })} /> Numbered list
          </label>
        </div>
      )
    case 'table':
      return <TableEditor block={block} set={set} />
    case 'image':
      return (
        <div className="grid gap-3">
          <ImageUpload postId={postId} value={block.src} onChange={(src) => set({ ...block, src })} />
          <label className="blog-field">
            <span className="blog-field-label">Alt text</span>
            <input className="dash-input" value={block.alt} onChange={(e) => set({ ...block, alt: e.target.value })} placeholder="Describe the image, include the keyword where it fits" />
          </label>
          <div className="blog-two-fields">
            <label className="blog-field">
              <span className="blog-field-label">Caption (optional)</span>
              <input className="dash-input" value={block.caption} onChange={(e) => set({ ...block, caption: e.target.value })} />
            </label>
            <label className="blog-field">
              <span className="blog-field-label">Credit (optional)</span>
              <input className="dash-input" value={block.credit} onChange={(e) => set({ ...block, credit: e.target.value })} />
            </label>
          </div>
        </div>
      )
    case 'services':
      return <SitePagesEditor block={block} set={set} />
    case 'cta':
      return (
        <div className="grid gap-3">
          {text('CTA text', { rows: 2, hint: 'End every post with one.' })}
          <div className="blog-two-fields">
            <label className="blog-field">
              <span className="blog-field-label">Button text</span>
              <input className="dash-input" value={block.buttonText} onChange={(e) => set({ ...block, buttonText: e.target.value })} />
            </label>
            <label className="blog-field">
              <span className="blog-field-label">Button link</span>
              <input className="dash-input" value={block.buttonLink} onChange={(e) => set({ ...block, buttonLink: e.target.value })} placeholder="/contact" />
            </label>
          </div>
        </div>
      )
    default:
      return null
  }
}

export function BlockEditor({ block, index, total, active, postId, onChange, onMove, onDuplicate, onRemove, onFocus }) {
  return (
    <section className="blog-block" data-active={active || undefined} data-type={block.type} onFocus={onFocus} onClick={onFocus} aria-label={`${BLOCK_LABELS[block.type]} block`}>
      <div className="blog-block-head">
        <span className="blog-block-type">{BLOCK_LABELS[block.type]}</span>
        <div className="blog-block-controls">
          <button type="button" className="dash-icon-button" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up" title="Move up">
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
          <button type="button" className="dash-icon-button" disabled={index === total - 1} onClick={() => onMove(1)} aria-label="Move down" title="Move down">
            <ArrowDown className="size-4" aria-hidden="true" />
          </button>
          <button type="button" className="dash-icon-button" onClick={onDuplicate} aria-label="Duplicate" title="Duplicate">
            <Copy className="size-4" aria-hidden="true" />
          </button>
          <button type="button" className="dash-icon-button" onClick={onRemove} aria-label="Remove" title="Remove">
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <Fields block={block} set={onChange} postId={postId} />
    </section>
  )
}

/**
 * "+ Add block" - the dashed pill before, between and after the blocks. Opens a two-column menu of block
 * types; the chosen block goes in exactly at this spot. Closes on a click outside or Escape.
 */
export function AddBlockButton({ onAdd }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useClickOutside(ref, open, () => setOpen(false))
  return (
    <div className="blog-add-block" ref={ref}>
      <button type="button" className="blog-add-block-button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Plus className="size-3.5" aria-hidden="true" /> Add block
      </button>
      {open && (
        <div className="blog-add-block-menu" role="menu" aria-label="Add a block">
          {Object.entries(BLOCK_LABELS).map(([type, label]) => (
            <button
              key={type}
              type="button"
              role="menuitem"
              className="blog-add-block-option"
              onClick={() => {
                setOpen(false)
                onAdd(type)
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function BlockToolbar({ onAdd }) {
  return (
    <div className="blog-block-toolbar" role="toolbar" aria-label="Add a block">
      <span className="blog-block-toolbar-label">+ ADD</span>
      {Object.entries(BLOCK_LABELS).map(([type, label]) => (
        <button key={type} type="button" className="dash-chip" onClick={() => onAdd(type)}>
          {label}
        </button>
      ))}
    </div>
  )
}
