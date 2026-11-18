import { useId } from 'react'
import { RotateCcw } from 'lucide-react'
import { plotStatuses, plots } from '../../data/config.js'
import { SIZES } from './pricing.js'

export const DEFAULT_FILTERS = { status: 'all', size: 'all', feature: 'all' }

const FEATURES = [...new Set(plots.flatMap((p) => p.features || []))].sort()

/** Does a plot pass the filters? Shared by the plan (dimming) and the price list (rows). */
export function matchesFilters(plot, f) {
  if (f.status !== 'all' && plot.status !== f.status) return false
  const size = SIZES.find((s) => s.id === f.size)
  if (size && (plot.size < size.min || plot.size >= size.max)) return false
  if (f.feature !== 'all' && !plot.features?.includes(f.feature)) return false
  return true
}

/** Status chips + size / location selects. */
export function PlotFilters({ filters, onChange, counts, matchCount }) {
  const uid = useId()
  const set = (key) => (value) => onChange({ ...filters, [key]: value })
  const dirty = Object.keys(DEFAULT_FILTERS).some((k) => filters[k] !== DEFAULT_FILTERS[k])
  const statusOpts = [['all', 'All', plots.length], ...Object.entries(plotStatuses).map(([k, s]) => [k, s.label, counts[k] || 0])]

  return (
    <div className="border-y border-forest/15 py-3 sm:py-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {statusOpts.map(([key, label, n]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filters.status === key}
              onClick={() => set('status')(key)}
              className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${filters.status === key ? 'border-forest bg-forest text-sand' : 'border-forest/20 text-forest hover:border-forest/50'}`}
            >
              {key !== 'all' && <span className="size-2 rounded-full" style={{ background: plotStatuses[key].color }} aria-hidden="true" />}
              {label}
              <span className={filters.status === key ? 'text-sand/70' : 'text-stone'}>{n}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 xl:flex">
          <Select id={`${uid}-size`} label="Plot size" value={filters.size} onChange={set('size')} options={SIZES} />
          <Select
            id={`${uid}-feature`}
            label="Location"
            value={filters.feature}
            onChange={set('feature')}
            options={[{ id: 'all', label: 'Anywhere' }, ...FEATURES.map((f) => ({ id: f, label: f }))]}
          />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-forest/10 pt-3 text-sm">
        <p className="text-stone" aria-live="polite">
          <span className="font-semibold text-forest">{matchCount}</span> of {plots.length} plots match
        </p>
        {dirty && (
          <button
            type="button"
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark hover:text-forest"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" /> Reset filters
          </button>
        )}
      </div>
    </div>
  )
}

function Select({ id, label, value, onChange, options, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-9 w-full appearance-none rounded-xl border bg-white pr-8 pl-3 text-sm font-semibold text-forest xl:w-auto ${value !== 'all' ? 'border-gold' : 'border-forest/20'}`}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.id === 'all' ? `${label}: ${o.label}` : o.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 12 12"
        className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 text-forest"
        aria-hidden="true"
      >
        <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  )
}
