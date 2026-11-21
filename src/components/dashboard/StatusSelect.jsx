import { useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useClickOutside } from '../../hooks/useClickOutside.js'
import { LEAD_STATUSES, statusLabel } from '../../lib/leadQueries.js'

/**
 * A lead's status as a coloured pill that opens a site-styled menu (in the table row and the lead
 * panel). Colours per status: styles/dashboard.css ([data-status]). onChange(status) - the page
 * asks for a follow-up date when "Follow-up" is chosen.
 */
export function StatusSelect({ value, onChange, label = 'Status' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useClickOutside(ref, open, () => setOpen(false))

  return (
    <div className="dash-status-select" ref={ref}>
      <button
        type="button"
        className="dash-status-pill"
        data-status={value}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${statusLabel(value)}`}
        onClick={() => setOpen((o) => !o)}
      >
        {statusLabel(value)}
        <ChevronDown className="size-3.5" aria-hidden="true" />
      </button>
      {open && (
        <ul className="dash-status-menu" role="listbox" aria-label={label}>
          {LEAD_STATUSES.map((s) => (
            <li key={s.value} role="option" aria-selected={s.value === value}>
              <button
                type="button"
                className="dash-status-option"
                data-status={s.value}
                onClick={() => {
                  setOpen(false)
                  if (s.value !== value) onChange(s.value)
                }}
              >
                <span className="dash-status-dot" aria-hidden="true" />
                {s.label}
                {s.value === value && <Check className="ml-auto size-4" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
