import { useState } from 'react'
import { formatDay } from '../../lib/leadQueries.js'

/**
 * "Leads per day" - one bar per day of the chosen range (the last 30 days when "All" is chosen).
 * Hover or keyboard focus on a bar shows "{count} leads". days = [{ day: 'YYYY-MM-DD', total }].
 */
export function LeadsChart({ days, allTime }) {
  const [active, setActive] = useState(null) // the day whose tooltip shows
  const max = Math.max(1, ...days.map((d) => d.total))
  // a few day labels under the bars (first, middle, last) so long ranges stay readable
  const labelled = new Set([0, Math.floor((days.length - 1) / 2), days.length - 1])

  return (
    <section className="dash-card dash-chart" aria-labelledby="dash-chart-title">
      <div className="dash-card-head">
        <h2 id="dash-chart-title" className="dash-card-title">
          Leads per day
        </h2>
        {allTime && <p className="dash-card-note">Last 30 days</p>}
      </div>
      {days.length ? (
        <div className="dash-chart-plot">
          <span className="dash-chart-max" aria-hidden="true">
            {max}
          </span>
          <div className="dash-chart-bars" onMouseLeave={() => setActive(null)}>
            {days.map((d, i) => (
              <div key={d.day} className="dash-chart-column">
                <button
                  type="button"
                  className="dash-chart-bar-area"
                  aria-label={`${formatDay(d.day)}: ${d.total} ${d.total === 1 ? 'lead' : 'leads'}`}
                  onMouseEnter={() => setActive(d.day)}
                  onFocus={() => setActive(d.day)}
                  onBlur={() => setActive(null)}
                >
                  <span className="dash-chart-bar" data-empty={!d.total || undefined} style={{ height: `${(d.total / max) * 100}%` }} />
                  {active === d.day && (
                    <span className="dash-chart-tooltip" role="tooltip">
                      <strong>
                        {d.total} {d.total === 1 ? 'lead' : 'leads'}
                      </strong>
                      {formatDay(d.day)}
                    </span>
                  )}
                </button>
                <span className="dash-chart-day" aria-hidden="true">
                  {labelled.has(i) ? formatDay(d.day) : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="dash-card-note">Loading…</p>
      )}
    </section>
  )
}
