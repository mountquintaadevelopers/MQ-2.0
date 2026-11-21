import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addDays, businessDate, formatDay } from '../../lib/leadQueries.js'

/**
 * The custom date range: a month in the site's style. First click = first day, second click = last day
 * (a click before the first day starts again from there). Days after today can't be picked.
 * Apply → onApply(from, to) ("YYYY-MM-DD", India time) · Clear → onClear().
 */
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

const monthLabel = (month) =>
  new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(`${month}-01T00:00:00Z`))

const shiftMonth = (month, n) => {
  const d = new Date(`${month}-01T00:00:00Z`)
  d.setUTCMonth(d.getUTCMonth() + n)
  return d.toISOString().slice(0, 7)
}

export function RangeCalendar({ from, to, onApply, onClear }) {
  const today = businessDate()
  const [start, setStart] = useState(from || '')
  const [end, setEnd] = useState(to || '')
  const [month, setMonth] = useState((from || today).slice(0, 7)) // "YYYY-MM"

  const first = `${month}-01`
  const leadingBlanks = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7 // weeks start on Monday
  const [year, monthNumber] = month.split('-').map(Number)
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  const days = Array.from({ length: daysInMonth }, (_, i) => addDays(first, i))

  const pick = (day) => {
    if (!start || end || day < start) {
      setStart(day)
      setEnd('')
    } else setEnd(day)
  }

  const hint = !start ? 'Pick the first day' : !end ? 'Now pick the last day' : `${formatDay(start, { year: true })} – ${formatDay(end, { year: true })}`

  return (
    <div className="dash-calendar" role="dialog" aria-label="Choose dates">
      <div className="dash-calendar-head">
        <button type="button" className="dash-icon-button" onClick={() => setMonth((m) => shiftMonth(m, -1))} aria-label="Previous month">
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <p className="dash-calendar-month">{monthLabel(month)}</p>
        <button
          type="button"
          className="dash-icon-button"
          onClick={() => setMonth((m) => shiftMonth(m, 1))}
          disabled={month >= today.slice(0, 7)}
          aria-label="Next month"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="dash-calendar-grid">
        {WEEKDAYS.map((d) => (
          <span key={d} className="dash-calendar-weekday" aria-hidden="true">
            {d}
          </span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {days.map((day) => {
          const edge = day === start || day === end
          const inRange = start && end && day > start && day < end
          return (
            <button
              key={day}
              type="button"
              className="dash-calendar-day"
              data-selected={edge || undefined}
              data-in-range={inRange || undefined}
              data-today={day === today || undefined}
              disabled={day > today}
              aria-pressed={edge}
              aria-label={formatDay(day, { year: true })}
              onClick={() => pick(day)}
            >
              {Number(day.slice(8))}
            </button>
          )
        })}
      </div>

      <p className="dash-calendar-hint" aria-live="polite">
        {hint}
      </p>
      <div className="dash-calendar-actions">
        <button type="button" className="dash-text-button" onClick={onClear}>
          Clear
        </button>
        <button type="button" className="dash-button dash-button-primary dash-button-small" disabled={!start} onClick={() => onApply(start, end || start)}>
          Apply
        </button>
      </div>
    </div>
  )
}
