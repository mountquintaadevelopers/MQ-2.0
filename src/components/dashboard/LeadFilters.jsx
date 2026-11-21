import { useEffect, useState } from 'react'
import { Download, Search } from 'lucide-react'
import { DashSelect } from './DashSelect.jsx'
import { LEAD_SOURCES, LEAD_STATUSES } from '../../lib/leadQueries.js'

/**
 * The filter row: status, source, search (applied 0.3 s after typing stops) and "Clear filters".
 * Admins also get the Active / Archived switch and "Export CSV" (the export checks the role again on
 * the server). Every filter lives in the URL - onChange({ status: 'new' }) etc.
 */
export function LeadFilters({ filters, isAdmin, hasFilters, onChange, onClear, exportHref }) {
  const [search, setSearch] = useState(filters.q)

  // the URL changed (Clear filters, back button…) → show its search
  // (but not while typing "ravi " - the trailing space stays)
  useEffect(() => setSearch((s) => (s.trim() === filters.q ? s : filters.q)), [filters.q])

  // only the typed text starts the timer (not every re-render of the page)
  useEffect(() => {
    if (search.trim() === filters.q) return
    const timer = setTimeout(() => onChange({ q: search.trim() }), 300)
    return () => clearTimeout(timer)
  }, [search])

  return (
    <div className="dash-filters">
      <div className="dash-filters-main">
        <DashSelect
          label="Status"
          value={filters.status}
          onChange={(status) => onChange({ status })}
          options={[{ value: '', label: 'All statuses' }, ...LEAD_STATUSES]}
        />
        <DashSelect
          label="Source"
          value={filters.source}
          onChange={(source) => onChange({ source })}
          options={[{ value: '', label: 'All sources' }, ...LEAD_SOURCES]}
        />
        <label className="dash-search">
          <Search className="size-4" aria-hidden="true" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone or email" aria-label="Search leads" />
        </label>
        {hasFilters && (
          <button type="button" className="dash-text-button" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>

      {isAdmin && (
        <div className="dash-filters-admin">
          <div className="dash-segmented" role="group" aria-label="Show">
            <button type="button" aria-pressed={!filters.archived} onClick={() => onChange({ view: '' })}>
              Active
            </button>
            <button type="button" aria-pressed={filters.archived} onClick={() => onChange({ view: 'archived' })}>
              Archived
            </button>
          </div>
          <a href={exportHref} className="dash-button dash-button-secondary dash-button-small" download>
            <Download className="size-4" aria-hidden="true" /> Export CSV
          </a>
        </div>
      )}
    </div>
  )
}
