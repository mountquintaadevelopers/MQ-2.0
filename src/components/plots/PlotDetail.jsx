import { ArrowRight, Check, ChevronLeft, ChevronRight, FileText, GitCompareArrows, MousePointerClick, X } from 'lucide-react'
import { Card } from '../ui/Card.jsx'
import { Button } from '../ui/Button.jsx'
import { plotStatuses, plots as allPlots, pricing } from '../../data/config.js'
import { formatINR, formatSqft } from '../../lib/format.js'

/** Status pill used on the plot card, plot list and comparison. */
export function StatusPill({ status, className = '' }) {
  const s = plotStatuses[status]
  const ink = status === 'reserved' ? '#6b5d48' : status === 'sold' ? '#5C5A55' : '#2F5A3B'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-current/20 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.1em] ${className}`}
      style={{ color: ink }}
    >
      <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden="true" />
      {s.label}
    </span>
  )
}

// Swatches match how each status looks on the plan (natural lawn / gold wash / grey wash).
const LEGEND_SWATCH = { available: '#8db35e', reserved: '#c9a96c', sold: '#9a9893' }

/** Colour legend for the master plan. */
export function PlotLegend({ counts }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-charcoal" aria-label="Plot status legend">
      {Object.entries(plotStatuses).map(([key, s]) => (
        <li key={key} className="flex items-center gap-2">
          <span
            className="size-3.5 rounded-[2px] border border-white shadow-[0_0_0_1px_rgba(29,30,28,0.25)]"
            style={{ background: LEGEND_SWATCH[key] }}
            aria-hidden="true"
          />
          {s.label}
          {counts && <span className="text-stone">({counts[key] || 0})</span>}
        </li>
      ))}
    </ul>
  )
}

/**
 * How a plot is reserved and paid for (from pricing.reservation in data/config.js):
 * Day 0 ₹50,000 advance → legal verification → 22% / 30% / 20% instalments → 28% balance at registration (day 75).
 * tone: 'light' (cream cards) | 'dark' (on forest)
 */
export function ReservationPlan({ tone = 'light', compact = false, animate = false }) {
  const { steps } = pricing.reservation
  const dark = tone === 'dark'
  return (
    <ol className={`relative space-y-5 pl-6 ${animate ? '' : `border-l ${dark ? 'border-gold/40' : 'border-gold/50'}`}`}>
      {animate && <span className="rp-line absolute top-0 bottom-0 -left-px w-[2px] bg-gold" aria-hidden="true" />}
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={`relative ${animate ? 'animate-rise' : ''}`}
          style={animate ? { animationDelay: `${450 + i * 280}ms` } : undefined}
        >
          <span
            className={`absolute top-0 -left-[35px] grid size-[22px] place-items-center rounded-full text-[0.65rem] font-bold ${
              dark ? 'bg-gold text-charcoal' : 'bg-forest text-sand'
            }`}
            aria-hidden="true"
          >
            {i + 1}
          </span>
          <p className={`text-[0.7rem] font-semibold uppercase tracking-[0.16em] ${dark ? 'text-gold-light' : 'text-gold-dark'}`}>
            {s.when}
          </p>
          <p className={`mt-0.5 font-semibold ${dark ? 'text-sand' : 'text-charcoal'} ${compact ? 'text-sm' : ''}`}>
            {s.title}
            {s.pay && <span className={dark ? 'text-gold-light' : 'text-forest'}> · {s.pay}</span>}
          </p>
          {!compact && <p className={`mt-0.5 text-xs leading-relaxed ${dark ? 'text-sand/70' : 'text-stone'}`}>{s.text}</p>}
        </li>
      ))}
    </ol>
  )
}

/**
 * Selected-plot panel: status + location, key facts, "price on request", the reservation plan,
 * then Enquire / Compare / Price details actions and prev–next stepping. No prices are shown.
 */
export function PlotDetail({ plot, onEnquire, onClear, onSelect, onCompare, comparing, compareFull, onPriceSheet, pool }) {
  if (!plot) return <EmptyState onSelect={onSelect} pool={pool} />

  const sold = plot.status === 'sold'
  const idx = allPlots.findIndex((p) => p.id === plot.id)
  const prev = allPlots[(idx - 1 + allPlots.length) % allPlots.length]
  const next = allPlots[(idx + 1) % allPlots.length]

  return (
    <Card key={plot.id} className="animate-pop-in" aria-live="polite">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">Phase 1</p>
          <h3 className="mt-1 text-4xl leading-none text-forest sm:text-5xl">Plot {plot.id}</h3>
        </div>
        <div className="flex items-center gap-1">
          {[
            [prev, ChevronLeft, `Previous plot (Plot ${prev.id})`],
            [next, ChevronRight, `Next plot (Plot ${next.id})`],
          ].map(([p, Ico, label]) => (
            <button
              key={label}
              type="button"
              onClick={() => onSelect(p)}
              className="grid size-9 place-items-center rounded-full text-forest hover:bg-forest/5"
              aria-label={label}
              title={label}
            >
              <Ico className="size-4" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={onClear}
            className="grid size-9 place-items-center rounded-full text-stone hover:bg-forest/5"
            aria-label="Close plot details"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 px-5 sm:px-6">
        <StatusPill status={plot.status} />
        {plot.features?.map((f) => (
          <span key={f} className="rounded-full bg-forest/[0.06] px-2.5 py-1 text-[0.7rem] font-semibold text-forest">
            {f}
          </span>
        ))}
      </div>

      {/* Key facts */}
      <dl className="mx-5 mt-5 grid grid-cols-3 divide-x divide-forest/10 border-y border-forest/10 text-center sm:mx-6">
        {[
          ['Size', formatSqft(plot.size)],
          ['Facing', plot.facing || 'TBC'],
          ['Price', 'On request'],
        ].map(([k, v]) => (
          <div key={k} className="px-1 py-3">
            <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-stone">{k}</dt>
            <dd className="mt-1 text-sm font-semibold text-charcoal">{v}</dd>
          </div>
        ))}
      </dl>

      {/* Reservation plan */}
      <div className="px-5 py-6 sm:px-6">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-stone">How to reserve Plot {plot.id}</p>
        <ReservationPlan />
      </div>

      {/* Actions */}
      <div className="border-t border-forest/10 bg-sand/40 px-5 py-5 sm:px-6">
        <Button
          variant={sold ? 'outlineDark' : 'gold'}
          className="w-full"
          icon={ArrowRight}
          onClick={() => onEnquire(plot)}
          disabled={sold}
        >
          {sold ? 'This Plot Is Sold' : `Reserve Plot ${plot.id}`}
        </Button>
        {sold && <SimilarPlots plot={plot} onSelect={onSelect} />}
        <div className={`mt-3 grid gap-3 ${onCompare ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {onCompare && (
            <button
              type="button"
              onClick={() => onCompare(plot)}
              disabled={!comparing && compareFull}
              aria-pressed={comparing}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors disabled:opacity-50 ${comparing ? 'border-forest bg-forest text-sand' : 'border-forest/30 text-forest hover:border-forest'}`}
            >
              {comparing ? <Check className="size-4" aria-hidden="true" /> : <GitCompareArrows className="size-4" aria-hidden="true" />}
              {comparing ? 'In compare' : compareFull ? 'Compare full (3)' : 'Compare'}
            </button>
          )}
          <button
            type="button"
            onClick={onPriceSheet}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-forest/30 text-sm font-semibold text-forest transition-colors hover:border-forest"
          >
            <FileText className="size-4" aria-hidden="true" />
            Price details
          </button>
        </div>
      </div>
    </Card>
  )
}

/** For a sold plot: the closest available plots by size. */
function SimilarPlots({ plot, onSelect }) {
  const similar = allPlots
    .filter((p) => p.status === 'available')
    .sort((a, b) => Math.abs(a.size - plot.size) - Math.abs(b.size - plot.size))
    .slice(0, 3)
  if (!similar.length) return null
  return (
    <div className="mt-3 text-sm">
      <p className="text-stone">Similar plots still available:</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {similar.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p)}
            className="rounded-full border border-forest/25 px-3 py-1.5 text-xs font-semibold text-forest hover:border-forest hover:bg-forest hover:text-sand"
          >
            Plot {p.id} · {formatSqft(p.size)}
          </button>
        ))}
      </div>
    </div>
  )
}

function EmptyState({ onSelect, pool = allPlots }) {
  const available = pool.filter((p) => p.status === 'available')
  const picks = [
    ['Largest available', available.reduce((a, b) => (b.size > a.size ? b : a), available[0])],
    ['Most compact', available.reduce((a, b) => (b.size < a.size ? b : a), available[0])],
    ['Stream-side', available.find((p) => p.features?.includes('Stream-side'))],
    ['Lake-side', available.find((p) => p.features?.includes('Lake-side'))],
  ].filter(([, p]) => p)

  return (
    <Card className="flex flex-col items-center p-6 text-center lg:p-8">
      <MousePointerClick className="mb-4 size-9 text-gold-dark" strokeWidth={1.25} aria-hidden="true" />
      <p className="display text-3xl text-forest">Select a plot</p>
      <p className="mt-2 max-w-xs text-sm text-stone">Tap any plot on the plan to see its size, location, status and how to reserve it.</p>
      {picks.length > 0 && (
        <div className="mt-6 w-full border-t border-forest/10 pt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone">Quick picks</p>
          <ul className="mt-3 grid gap-2 text-left">
            {picks.map(([label, p]) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => onSelect(p)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-forest/15 px-3.5 py-3 text-sm transition-colors hover:border-gold hover:bg-white"
                >
                  <span>
                    <span className="block text-xs text-stone">{label}</span>
                    <span className="font-semibold text-forest">Plot {p.id}</span>
                  </span>
                  <span className="font-semibold tabular-nums lining-nums text-gold-dark">{formatSqft(p.size)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
