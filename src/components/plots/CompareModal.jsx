import { Trash2 } from 'lucide-react'
import { Modal } from '../ui/Modal.jsx'
import { StatusPill } from './PlotDetail.jsx'
import { pricing } from '../../data/config.js'
import { formatINR, formatSqft } from '../../lib/format.js'

/**
 * Side-by-side comparison of up to 3 plots: status, size, facing and location (no prices — they're
 * given on request). The largest plot is marked in gold.
 */
export function CompareModal({ open, onClose, plots, onRemove, onEnquire, onView }) {
  const largest = plots.length > 1 ? Math.max(...plots.map((p) => p.size)) : null

  const rows = [
    ['Status', (p) => <StatusPill status={p.status} />],
    [
      'Plot size',
      (p) => (
        <Mark on={p.size === largest} label="Largest">
          {formatSqft(p.size)}
        </Mark>
      ),
      true,
    ],
    ['Facing', (p) => p.facing || 'TBC'],
    ['Location', (p) => p.features?.join(', ') || '—'],
    ['Price', () => 'On request'],
    ['To reserve', () => `${formatINR(pricing.reservation.advance)} advance`],
  ]

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Compare ${plots.length} plots`}
      size="lg"
      description="Side-by-side details for your shortlist."
    >
      {plots.length === 0 ? (
        <p className="py-6 text-center text-stone">Add plots to compare from the plan or the plot list.</p>
      ) : (
        <>
          <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[520px] text-sm">
              <caption className="sr-only">Comparison of selected plots</caption>
              <thead>
                <tr className="border-b border-forest/15">
                  <td className="w-[30%]" />
                  {plots.map((plot) => (
                    <th key={plot.id} scope="col" className="px-3 pb-3 text-left align-bottom">
                      <div className="flex items-center justify-between gap-2">
                        <span className="display text-3xl text-forest">Plot {plot.id}</span>
                        <button
                          type="button"
                          onClick={() => onRemove(plot)}
                          aria-label={`Remove Plot ${plot.id} from compare`}
                          className="grid size-8 place-items-center rounded-full text-stone hover:bg-forest/5 hover:text-forest"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {rows.map(([label, render, strong]) => (
                  <tr key={label} className={strong ? 'bg-forest/[0.035]' : ''}>
                    <th scope="row" className={`py-2.5 pr-3 text-left ${strong ? 'font-semibold text-forest' : 'font-normal text-stone'}`}>
                      {label}
                    </th>
                    {plots.map((p) => (
                      <td key={p.id} className={`px-3 py-2.5 tabular-nums lining-nums ${strong ? 'font-semibold' : ''} text-charcoal`}>
                        {render(p)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td />
                  {plots.map((plot) => (
                    <td key={plot.id} className="px-3 pt-4">
                      <div className="flex flex-col gap-2">
                        {plot.status !== 'sold' && (
                          <button
                            type="button"
                            onClick={() => onEnquire(plot)}
                            className="h-10 rounded-xl bg-gold px-3 text-xs font-semibold text-charcoal hover:bg-[#a8957a]"
                          >
                            Reserve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onView(plot)}
                          className="h-10 rounded-xl border border-forest/25 px-3 text-xs font-semibold text-forest hover:border-forest"
                        >
                          View on plan
                        </button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-stone">
            Prices are shared on request. Every plot is reserved the same way: {formatINR(pricing.reservation.advance)} advance, 15 days of
            legal verification, then instalments and registration by day {pricing.reservation.totalDays}.
          </p>
        </>
      )}
    </Modal>
  )
}

function Mark({ on, label, children }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {children}
      {on && (
        <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-gold-dark">
          {label}
        </span>
      )}
    </span>
  )
}
