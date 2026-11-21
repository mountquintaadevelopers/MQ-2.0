import { useRef, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { RangeCalendar } from './RangeCalendar.jsx'
import { useClickOutside } from '../../hooks/useClickOutside.js'
import { RANGES, formatDay } from '../../lib/leadQueries.js'

/**
 * The date range above the stats: All · Today · 3 · 7 · 15 · 30 days · Custom (opens the calendar).
 * onChange({ range, from, to }) - empty values remove them from the URL.
 */
export function DateRangeChips({ filters, onChange }) {
  const [calendarOpen, setCalendarOpen] = useState(false)
  const ref = useRef(null)
  useClickOutside(ref, calendarOpen, () => setCalendarOpen(false))
  const customLabel =
    filters.range === 'custom' && filters.from
      ? filters.to && filters.to !== filters.from
        ? `${formatDay(filters.from)} – ${formatDay(filters.to)}`
        : formatDay(filters.from)
      : 'Custom'

  return (
    <div className="dash-range" ref={ref}>
      <div className="dash-range-chips" role="group" aria-label="Date range">
        {RANGES.map((r) => (
          <button
            key={r.value}
            type="button"
            className="dash-chip"
            aria-pressed={filters.range === r.value}
            aria-expanded={r.value === 'custom' ? calendarOpen : undefined}
            onClick={() => {
              if (r.value === 'custom') return setCalendarOpen((o) => !o)
              setCalendarOpen(false)
              onChange({ range: r.value === 'all' ? '' : r.value, from: '', to: '' })
            }}
          >
            {r.value === 'custom' && <CalendarDays className="size-4" aria-hidden="true" />}
            {r.value === 'custom' ? customLabel : r.label}
          </button>
        ))}
      </div>
      {calendarOpen && (
        <RangeCalendar
          from={filters.range === 'custom' ? filters.from : ''}
          to={filters.range === 'custom' ? filters.to : ''}
          onApply={(from, to) => {
            onChange({ range: 'custom', from, to })
            setCalendarOpen(false)
          }}
          onClear={() => {
            onChange({ range: '', from: '', to: '' })
            setCalendarOpen(false)
          }}
        />
      )}
    </div>
  )
}
