import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Check, MapPin, Plus } from 'lucide-react'
import { StatusPill } from './PlotDetail.jsx'
import { formatINR, formatSqft } from '../../lib/format.js'
import { pricing } from '../../data/config.js'

const STATUS_ORDER = { available: 0, reserved: 1, sold: 2 }

const COLUMNS = [
  { key: 'id', label: 'Plot', get: (p) => Number(p.id) },
  { key: 'size', label: 'Size', get: (p) => p.size, align: 'right' },
  { key: 'location', label: 'Location', get: (p) => (p.features?.length ? 0 : 1) },
  { key: 'facing', label: 'Facing', get: (p) => (p.facing ? 0 : 1) },
  { key: 'status', label: 'Status', get: (p) => STATUS_ORDER[p.status] },
]

/**
 * "All Plots" — every plot with its size, location, facing and status (no prices — they're given
 * on request). Sortable table on tablet/desktop, cards on phones. Each row: view on plan, compare,
 * reserve.
 */
export function PriceList({ plots, onView, onEnquire, compareIds, onCompare, compareFull }) {
  const [sort, setSort] = useState({ key: 'id', dir: 1 })

  const rows = useMemo(() => {
    const col = COLUMNS.find((c) => c.key === sort.key)
    return [...plots].sort((a, b) => (col.get(a) - col.get(b)) * sort.dir || Number(a.id) - Number(b.id))
  }, [plots, sort])

  const toggleSort = (key) => setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: 1 }))

  if (!plots.length) {
    return (
      <p className="rounded-xl border border-dashed border-forest/25 px-6 py-12 text-center text-stone">
        No plots match these filters. Try a wider size range or another location.
      </p>
    )
  }

  const CompareBtn = ({ plot, compact }) => {
    const on = compareIds.includes(plot.id)
    return (
      <button
        type="button"
        onClick={() => onCompare(plot)}
        disabled={!on && compareFull}
        aria-pressed={on}
        aria-label={`${on ? 'Remove' : 'Add'} Plot ${plot.id} ${on ? 'from' : 'to'} compare`}
        title={!on && compareFull ? 'You can compare up to 3 plots' : undefined}
        className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-40 ${on ? 'border-forest bg-forest text-sand' : 'border-forest/25 text-forest hover:border-forest'} ${compact ? 'flex-1' : ''}`}
      >
        {on ? <Check className="size-3.5" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
        Compare
      </button>
    )
  }

  return (
    <>
      {/* Table — md and up */}
      <div className="hidden overflow-hidden rounded-xl border border-forest/10 bg-[#faf8f4] md:block">
        <table className="w-full text-sm">
          <caption className="sr-only">Phase 1 plots with size, location, facing and status. Column headers sort the table.</caption>
          <thead className="border-b border-forest/15 bg-forest/[0.04] text-left">
            <tr>
              {COLUMNS.map((c) => {
                const active = sort.key === c.key
                const Ico = active ? (sort.dir === 1 ? ArrowUp : ArrowDown) : ArrowUpDown
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
                    className={`px-4 py-1 font-semibold ${c.align === 'right' ? 'text-right' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className={`inline-flex h-10 items-center gap-1.5 text-xs uppercase tracking-[0.12em] ${active ? 'text-forest' : 'text-stone hover:text-forest'}`}
                    >
                      {c.label}
                      <Ico className="size-3.5" aria-hidden="true" />
                    </button>
                  </th>
                )
              })}
              <th scope="col" className="px-4">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest/10">
            {rows.map((p) => {
              const sold = p.status === 'sold'
              return (
                <tr key={p.id} className={`transition-colors hover:bg-white ${sold ? 'text-stone' : 'text-charcoal'}`}>
                  <th scope="row" className="px-4 py-3.5 text-left">
                    <span className="display text-2xl text-forest">Plot {p.id}</span>
                  </th>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums lining-nums">{formatSqft(p.size)}</td>
                  <td className="px-4 py-3.5">{p.features?.join(' · ') || <span className="text-stone">—</span>}</td>
                  <td className="px-4 py-3.5">{p.facing || <span className="text-stone">TBC</span>}</td>
                  <td className="px-4 py-3.5">
                    <StatusPill status={p.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onView(p)}
                        aria-label={`View Plot ${p.id} on the master plan`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-forest hover:bg-forest/5"
                      >
                        <MapPin className="size-3.5" aria-hidden="true" /> Details
                      </button>
                      <CompareBtn plot={p} />
                      {!sold && (
                        <button
                          type="button"
                          onClick={() => onEnquire(p)}
                          className="inline-flex h-9 items-center rounded-xl bg-gold px-3 text-xs font-semibold text-charcoal hover:bg-[#a8957a]"
                          aria-label={`Reserve Plot ${p.id}`}
                        >
                          Reserve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Cards — phones */}
      <div className="md:hidden">
        <label className="flex items-center justify-between gap-3 text-sm text-stone">
          Sort by
          <select
            value={`${sort.key}:${sort.dir}`}
            onChange={(e) => {
              const [key, dir] = e.target.value.split(':')
              setSort({ key, dir: Number(dir) })
            }}
            className="h-9 rounded-xl border border-forest/20 bg-white px-3 text-sm font-semibold text-forest"
          >
            <option value="id:1">Plot number</option>
            <option value="size:-1">Size: largest first</option>
            <option value="size:1">Size: smallest first</option>
            <option value="status:1">Availability</option>
          </select>
        </label>
        <ul className="mt-4 grid gap-3">
          {rows.map((p) => {
            const sold = p.status === 'sold'
            return (
              <li key={p.id} className={`rounded-xl border border-forest/10 bg-[#faf8f4] p-4 ${sold ? 'opacity-75' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="display text-2xl leading-none text-forest">Plot {p.id}</p>
                    <p className="mt-1.5 text-sm font-semibold text-charcoal">{formatSqft(p.size)}</p>
                    {p.features?.length > 0 && <p className="mt-0.5 text-xs text-stone">{p.features.join(' · ')}</p>}
                  </div>
                  <StatusPill status={p.status} />
                </div>
                <div className="mt-3 flex gap-2 border-t border-forest/10 pt-3">
                  <button
                    type="button"
                    onClick={() => onView(p)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-forest/25 text-xs font-semibold text-forest"
                  >
                    <MapPin className="size-3.5" aria-hidden="true" /> Details
                  </button>
                  <CompareBtn plot={p} compact />
                  {!sold && (
                    <button
                      type="button"
                      onClick={() => onEnquire(p)}
                      className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-gold text-xs font-semibold text-charcoal"
                    >
                      Reserve
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="mt-4 text-xs text-stone">
        Prices are shared on request. Reserve any available plot with a {formatINR(pricing.reservation.advance)} advance — 15 days of legal
        verification, then instalments and registration by day {pricing.reservation.totalDays}.
      </p>
    </>
  )
}
