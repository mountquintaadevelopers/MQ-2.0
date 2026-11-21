import { useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useClickOutside } from '../../hooks/useClickOutside.js'

/**
 * The dashboard's site-styled dropdown (instead of a native <select>): a pill button that opens a menu.
 * Used by the Leads filters and the blog editor.
 *
 *   <DashSelect label="Status" value={status} onChange={setStatus}
 *               options={[{ value: '', label: 'All statuses' }, { value: 'new', label: 'New' }]} />
 *
 * Keyboard: Enter / Space / ↓ opens; ↑ ↓ move; Enter picks; Escape closes.
 */
export function DashSelect({ label, value, options, onChange, className = '' }) {
  const [open, setOpen] = useState(false)
  const [focusIndex, setFocusIndex] = useState(0)
  const ref = useRef(null)
  const listId = useId()
  useClickOutside(ref, open, () => setOpen(false))
  const current = options.find((o) => o.value === value) || options[0]

  const openMenu = () => {
    setFocusIndex(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }
  const pick = (option) => {
    setOpen(false)
    if (option.value !== value) onChange(option.value)
    ref.current?.querySelector('button')?.focus()
  }

  const onKeyDown = (e) => {
    if (!open) {
      if (['ArrowDown', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setFocusIndex((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      pick(options[focusIndex])
    } else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <div className={`dash-select-wrap ${className}`} ref={ref} onKeyDown={onKeyDown}>
      <button
        type="button"
        className="dash-select-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${current?.label}`}
        onClick={() => (open ? setOpen(false) : openMenu())}
      >
        <span className="dash-select-value">{current?.label}</span>
        <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
      </button>
      {open && (
        <ul id={listId} className="dash-select-menu" role="listbox" aria-label={label}>
          {options.map((option, i) => (
            <li key={option.value} role="option" aria-selected={option.value === value}>
              <button
                type="button"
                tabIndex={-1}
                className="dash-select-option"
                data-focused={i === focusIndex || undefined}
                onMouseEnter={() => setFocusIndex(i)}
                onClick={() => pick(option)}
              >
                {option.label}
                {option.value === value && <Check className="ml-auto size-4" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
