import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, FileSpreadsheet, GitCompareArrows, Map as MapIcon, ReceiptText, Table2, View, X } from 'lucide-react'
import { MasterPlan } from './MasterPlan.jsx'
import { PlotDetail, PlotLegend, StatusPill } from './PlotDetail.jsx'
import { PlotFilters, DEFAULT_FILTERS, matchesFilters } from './PlotFilters.jsx'
import { PriceList } from './PriceList.jsx'
import { CompareModal } from './CompareModal.jsx'
import { Button } from '../ui/Button.jsx'
import { Reveal } from '../ui/Reveal.jsx'
import { VirtualTour } from '../ui/VirtualTour.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { masterPlan, plots, plotsRemaining, plotsSection, pricing, virtualTour } from '../../data/config.js'
import { formatINR, formatSqft } from '../../lib/format.js'

const MAX_COMPARE = 3
const fmt = new Intl.NumberFormat('en-IN')

/**
 * Phase 1 explorer - at-a-glance summary strip and three tabs:
 *   [Interactive Master Plan]  cleaned plan, clickable plots, price breakdown / payment plan / EMI panel
 *   [All Plots & Prices]       sortable, filterable price list
 *   [360° Virtual Tour]
 * Filters and the compare shortlist (up to 3 plots) are shared by the plan and the list.
 * On phones, tapping a plot opens a bottom card (price + Enquire) so the plan stays in view.
 * Used by sections/home/Plots.jsx (not on any page at the moment - it was on the removed /projects/phase-1).
 */
export function PlotsExplorer({ heading }) {
  const { openLead } = useLeadModal()
  const [tab, setTab] = useState('plan')
  const [selected, setSelected] = useState(null)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [compareIds, setCompareIds] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [marker, setMarker] = useState(null)
  const [planInView, setPlanInView] = useState(false)
  const detailRef = useRef(null)
  const planRef = useRef(null)

  const counts = useMemo(() => plots.reduce((acc, p) => ({ ...acc, [p.status]: (acc[p.status] || 0) + 1 }), {}), [])
  const filtered = useMemo(() => plots.filter((p) => matchesFilters(p, filters)), [filters])
  const matches = useMemo(() => new Set(filtered.map((p) => p.id)), [filtered])
  const comparePlots = compareIds.map((id) => plots.find((p) => p.id === id))

  // Is the plan on screen? (drives the phone bottom card)
  useEffect(() => {
    const el = planRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setPlanInView(e.intersectionRatio >= 0.3), { threshold: [0, 0.3, 0.6] })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const enquire = (plot) => {
    setCompareOpen(false)
    openLead('plot', { plot })
  }

  const select = (plot) => setSelected(plot)
  const showDetails = () => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  /** From the price list / compare: jump to the plan with that plot selected. */
  const viewOnPlan = (plot) => {
    setCompareOpen(false)
    setTab('plan')
    setSelected(plot)
    requestAnimationFrame(() => planRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const toggleCompare = (plot) =>
    setCompareIds((ids) => (ids.includes(plot.id) ? ids.filter((i) => i !== plot.id) : ids.length < MAX_COMPARE ? [...ids, plot.id] : ids))

  const dockOpen = !!selected && tab === 'plan' && planInView

  const tabs = [
    ['plan', plotsSection.tabs.plan, MapIcon],
    ['prices', plotsSection.tabs.prices, Table2],
    virtualTour.embedUrl && ['tour', plotsSection.tabs.tour, View], // tab appears once a tour exists
  ].filter(Boolean)

  return (
    <div>
      <Overview heading={heading} counts={counts} />

      {/* Tabs - a dark pill slides behind the active tab */}
      <TabBar tabs={tabs} tab={tab} onChange={setTab} />

      {/* Shared filters (plan + list) */}
      {tab !== 'tour' && (
        <div className="mt-8">
          <PlotFilters filters={filters} onChange={setFilters} counts={counts} matchCount={filtered.length} />
        </div>
      )}

      {/* Master plan tab */}
      <div id="panel-plan" role="tabpanel" aria-labelledby="tab-plan" hidden={tab !== 'plan'} className="mt-6">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,410px)] lg:gap-10">
          <div ref={planRef} className="scroll-mt-24">
            {/* the plan as an architect's drawing sheet: double gold frame + crop marks that draw in,
                a faint drafting grid, the legend in the sheet header and a title block in the corner */}
            <figure className="ds-sheet relative overflow-hidden rounded-[1.5rem] px-4 pt-5 pb-6 sm:px-8 sm:pt-7 sm:pb-8" data-rv="scale">
              <svg className="ds-frame pointer-events-none absolute inset-2.5 h-[calc(100%-1.25rem)] w-[calc(100%-1.25rem)] sm:inset-3.5 sm:h-[calc(100%-1.75rem)] sm:w-[calc(100%-1.75rem)]" aria-hidden="true" data-rv="up">
                <rect x="0.5" y="0.5" width="99.8%" height="99.8%" rx="16" pathLength="1" />
              </svg>
              <svg className="ds-frame ds-frame-2 pointer-events-none absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] sm:inset-5 sm:h-[calc(100%-2.5rem)] sm:w-[calc(100%-2.5rem)]" aria-hidden="true" data-rv="up">
                <rect x="0.5" y="0.5" width="99.8%" height="99.8%" rx="12" pathLength="1" className="ds-frame-inner" />
              </svg>
              {['tl', 'tr', 'bl', 'br'].map((c) => (
                <span key={c} className={`ds-crop ds-crop-${c}`} aria-hidden="true" />
              ))}

              {/* sheet header */}
              <div className="relative flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-forest/10 pb-4">
                <div>
                  <p className="font-display text-xl text-forest">The Phase 1 plan</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <PlotLegend counts={counts} />
                  <span className="flex items-center gap-2 text-sm text-charcoal">
                    <span className="size-3.5 rounded-[2px] border-2 border-charcoal bg-gold/50" aria-hidden="true" /> Selected
                  </span>
                </div>
              </div>

              {/* the plan */}
              <div className="plan-scroll relative mx-auto mt-6 max-w-[640px]">
                <MasterPlan
                  plots={plots}
                  selectedId={selected?.id}
                  onSelect={select}
                  matches={filtered.length === plots.length ? null : matches}
                  compareIds={compareIds}
                  focusMarker={marker}
                  onMarker={(id) => setMarker((cur) => (cur === id ? null : id))}
                />
              </div>

              {/* title block */}
              <dl className="ds-title relative mt-6 grid grid-cols-2 border border-forest/15 text-[0.7rem] sm:grid-cols-4">
                {[
                  ['Project', 'Mount Quintaa'],
                  ['Drawing', 'Phase 1 master plan'],
                  ['Area and plots', `${masterPlan.phaseAcres} acres, ${masterPlan.totalPlots} plots`],
                  ['Scale', 'Not to scale, N ↑'],
                ].map(([k, v], i) => (
                  <div key={k} className="ds-cell border-forest/15 px-3 py-2.5 [&:not(:first-child)]:border-l max-sm:[&:nth-child(3)]:border-l-0 max-sm:[&:nth-child(n+3)]:border-t" style={{ '--c': i }}>
                    <dt className="text-[0.56rem] font-semibold tracking-[0.2em] text-stone uppercase">{k}</dt>
                    <dd className="mt-0.5 font-semibold text-forest">{v}</dd>
                  </div>
                ))}
              </dl>
              <figcaption className="relative mt-3 text-[0.68rem] text-stone">Plot numbers and sizes (sq ft) as printed on the plan. {plotsSection.note}</figcaption>
            </figure>

            {/* key: the plan's lettered amenities - hover / tap to locate */}
            <div className="mt-5 rounded-[1.25rem] border border-forest/10 bg-ivory p-5" data-rv="up">
              <p className="text-[0.62rem] font-semibold tracking-[0.22em] text-gold-dark uppercase">Key - amenities on the plan</p>
              <ul className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
                {masterPlan.markers.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      aria-pressed={marker === m.id}
                      onClick={() => setMarker((cur) => (cur === m.id ? null : m.id))}
                      onMouseEnter={() => setMarker(m.id)}
                      onMouseLeave={() => setMarker(null)}
                      className={`flex h-9 w-full items-center gap-2 rounded-full border pr-3 pl-1 text-left text-xs font-semibold transition-colors ${marker === m.id ? 'border-gold bg-gold/15 text-forest' : 'border-transparent text-charcoal hover:border-gold/60'}`}
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-forest-deep text-[0.68rem] font-bold text-sand">{m.id}</span>
                      {m.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div ref={detailRef} className="scroll-mt-24 lg:sticky lg:top-28 lg:self-start">
            <PlotDetail
              plot={selected}
              onSelect={select}
              onEnquire={enquire}
              onClear={() => setSelected(null)}
              onCompare={toggleCompare}
              comparing={!!selected && compareIds.includes(selected.id)}
              compareFull={compareIds.length >= MAX_COMPARE}
              onPriceSheet={() => openLead('priceSheet')}
            />
          </div>
        </div>
      </div>

      {/* Price list tab - mounted only when opened (keeps 33 rows + cards out of the initial HTML / hydration) */}
      <div id="panel-prices" role="tabpanel" aria-labelledby="tab-prices" hidden={tab !== 'prices'} className="mt-6">
        {tab === 'prices' && (
          <PriceList
            plots={filtered}
            onView={viewOnPlan}
            onEnquire={enquire}
            compareIds={compareIds}
            onCompare={toggleCompare}
            compareFull={compareIds.length >= MAX_COMPARE}
          />
        )}
      </div>

      {/* 360° tour tab - iframe only mounts when this tab is opened */}
      <div id="panel-tour" role="tabpanel" aria-labelledby="tab-tour" hidden={tab !== 'tour'} className="mt-8">
        {tab === 'tour' && <VirtualTour />}
      </div>

      <div className="mt-12 flex justify-center">
        <Button size="lg" variant="outlineDark" icon={FileSpreadsheet} onClick={() => openLead('priceSheet')}>
          {plotsSection.priceCta}
        </Button>
      </div>

      {/* Compare shortlist bar (sits above the phone plot card when that is open) */}
      {compareIds.length > 0 && (
        <div
          className={`pointer-events-none sticky z-30 mt-6 flex justify-center lg:bottom-6 ${dockOpen ? 'bottom-[196px] md:bottom-[140px]' : 'bottom-[76px] md:bottom-6'}`}
        >
          <div className="pointer-events-auto flex animate-pop-in items-center gap-2 rounded-xl bg-forest py-2 pr-2 pl-4 text-sand shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)]">
            <GitCompareArrows className="size-4 shrink-0 text-gold" aria-hidden="true" />
            <span className="text-sm font-semibold whitespace-nowrap">
              {compareIds.length} / {MAX_COMPARE}
              <span className="hidden sm:inline"> plots</span>
            </span>
            <ul className="flex gap-1" aria-label="Plots in compare">
              {comparePlots.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => toggleCompare(p)}
                    aria-label={`Remove Plot ${p.id} from compare`}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-white/10 px-2.5 text-xs font-semibold hover:bg-white/20"
                  >
                    {p.id}
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              disabled={compareIds.length < 2}
              title={compareIds.length < 2 ? 'Add one more plot to compare' : undefined}
              className="h-9 rounded-xl bg-gold px-3.5 text-sm font-semibold whitespace-nowrap text-charcoal hover:bg-[#94b14a] disabled:opacity-60"
            >
              {compareIds.length < 2 ? 'Add 1 more' : 'Compare'}
            </button>
          </div>
        </div>
      )}

      {/* Phone / tablet: selected-plot card docked at the bottom while the plan is on screen */}
      {dockOpen && <PlotDock plot={selected} onDetails={showDetails} onEnquire={enquire} onClose={() => setSelected(null)} />}

      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        plots={comparePlots}
        onRemove={(p) => {
          toggleCompare(p)
          if (compareIds.length <= 1) setCompareOpen(false)
        }}
        onEnquire={enquire}
        onView={viewOnPlan}
      />
    </div>
  )
}

/**
 * Section overview: optional heading (home) beside a dark availability card with an animated ring,
 * then an open "facts ribbon" (sizes · value range · rate) between gold hairlines.
 */
function Overview({ heading, counts }) {
  const remaining = plotsRemaining()
  const total = masterPlan.totalPlots
  const sizes = plots.map((p) => p.size)
  // No prices here (given on request) - just sizes and how reserving works.
  const facts = [
    ['Plot sizes', `${fmt.format(Math.min(...sizes))}-${fmt.format(Math.max(...sizes))}`, 'sq ft each'],
    ['To reserve', formatINR(pricing.reservation.advance), 'advance'],
    ['Legal verification', '15 days', 'no payment'],
    ['Registration', `Day ${pricing.reservation.totalDays}`, 'in 4 instalments'],
  ]
  return (
    <div>
      <div className={`grid items-center gap-10 ${heading ? 'lg:grid-cols-[1.25fr_0.75fr] lg:gap-16' : 'lg:grid-cols-[1fr_auto]'}`}>
        {heading ? <div>{heading}</div> : <FactsRibbon facts={facts} vertical />}
        <Reveal variant="pop" delay={120} className="avail-card">
          <div className="relative overflow-hidden rounded-xl bg-forest p-6 text-sand shadow-[0_30px_60px_-30px_rgba(20,20,19,0.6)] sm:p-7">
            <div className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full border border-gold/20" aria-hidden="true" />
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-light">Phase 1 availability</p>
            <div className="mt-5 flex items-center gap-6 sm:gap-8">
              <Donut counts={counts} total={total} remaining={remaining} />
              <ul className="space-y-3 text-sm" aria-label="Plots by status">
                {[
                  ['available', 'Available', '#8fbf8f'],
                  ['reserved', 'Reserved', '#b5a285'],
                  ['sold', 'Sold', '#8a8a86'],
                ].map(([key, label, color]) => (
                  <li key={key} className="flex items-center gap-3">
                    <span className="w-20 font-semibold" style={{ color }}>
                      {label}
                    </span>
                    <span className="display text-2xl leading-none">{counts[key] || 0}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
      {heading && <FactsRibbon facts={facts} />}
    </div>
  )
}

function FactsRibbon({ facts, vertical = false }) {
  return (
    <Reveal delay={60}>
      <dl
        className={`grid border-y border-gold/40 ${vertical ? 'gap-y-0 divide-y divide-gold/25 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x' : 'mt-12 divide-y divide-gold/25 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:mt-16'}`}
      >
        {facts.map(([label, value, unit]) => (
          <div key={label} className="group flex flex-col px-1 py-5 sm:px-6 sm:py-6 sm:first:pl-0 lg:px-8">
            <dt className="order-2 mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-stone">
              {label} <span className="font-normal normal-case tracking-normal">({unit})</span>
            </dt>
            <dd
              className={`display order-1 leading-none whitespace-nowrap text-forest transition-colors duration-500 group-hover:text-gold-dark ${vertical ? 'text-[1.8rem] lg:text-[1.65rem] xl:text-[2.1rem]' : 'text-[2rem] sm:text-[2.4rem]'}`}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </Reveal>
  )
}

/** Availability ring: three arcs (available / reserved / sold) that sweep in when revealed. */
function Donut({ counts, total, remaining }) {
  const segs = [
    ['available', '#8fbf8f'],
    ['reserved', '#b5a285'],
    ['sold', '#8a8a86'],
  ]
  let offset = 0
  return (
    <div className="relative size-[132px] shrink-0 sm:size-[148px]">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(243,240,234,0.1)" strokeWidth="10" />
        {segs.map(([key, color], i) => {
          const pct = ((counts[key] || 0) / total) * 100
          const el = (
            <circle
              key={key}
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke={color}
              strokeWidth="10"
              pathLength="100"
              strokeDasharray={`${Math.max(pct - 0.8, 0)} ${100 - Math.max(pct - 0.8, 0)}`}
              strokeDashoffset={-offset}
              className="donut-seg"
              style={{ '--i': i }}
            />
          )
          offset += pct
          return el
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <span className="display block text-4xl leading-none">{remaining}</span>
          <span className="mt-1 block text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-sand/70">of {total} left</span>
        </div>
      </div>
    </div>
  )
}

/** Tab bar with a sliding indicator (falls back to a static active style before measuring). */
function TabBar({ tabs, tab, onChange }) {
  const listRef = useRef(null)
  const [pill, setPill] = useState(null) // { left, width }

  useEffect(() => {
    const measure = () => {
      const el = listRef.current?.querySelector(`[data-tab="${tab}"]`)
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => window.removeEventListener('resize', measure)
  }, [tab])

  return (
    <div className="-mx-4 mt-12 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:mt-14">
      <div
        ref={listRef}
        role="tablist"
        aria-label="Explore Phase 1"
        className="relative mx-auto flex w-fit rounded-full border border-forest/15 bg-white/70 p-1.5 shadow-[0_12px_30px_-20px_rgba(29,30,28,0.5)]"
      >
        {pill && (
          <span
            className="absolute top-1.5 bottom-1.5 rounded-full bg-forest shadow-md transition-[left,width] duration-500 ease-[var(--ease-luxe)]"
            style={{ left: pill.left, width: pill.width }}
            aria-hidden="true"
          />
        )}
        {tabs.map(([key, label, Ico]) => {
          const on = tab === key
          return (
            <button
              key={key}
              data-tab={key}
              id={`tab-${key}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`panel-${key}`}
              onClick={() => onChange(key)}
              className={`relative z-10 inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-300 sm:px-6 ${
                on ? `text-sand ${pill ? '' : 'bg-forest'}` : 'text-forest hover:text-gold-dark'
              }`}
            >
              <Ico
                className={`size-4 shrink-0 transition-transform duration-500 ${on ? 'scale-110 text-gold-light' : ''}`}
                aria-hidden="true"
              />
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Bottom card on phones/tablets for the tapped plot. */
function PlotDock({ plot, onDetails, onEnquire, onClose }) {
  const sold = plot.status === 'sold'
  return (
    <div
      className="fixed inset-x-3 bottom-[72px] z-40 animate-pop-in rounded-xl border border-forest/15 bg-[#faf8f4] p-3.5 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.55)] md:inset-x-auto md:right-6 md:bottom-6 md:left-6 lg:hidden"
      role="region"
      aria-label={`Plot ${plot.id} summary`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="display text-2xl leading-none text-forest">Plot {plot.id}</p>
            <StatusPill status={plot.status} className="!py-0.5" />
          </div>
          <p className="mt-1 truncate text-xs text-stone">{plot.features?.length ? plot.features.join(', ') : 'Phase 1'}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close plot summary"
          className="-mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-full text-stone"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <p className="mr-auto text-lg font-semibold tabular-nums lining-nums text-forest">{formatSqft(plot.size)}</p>
        <button
          type="button"
          onClick={onDetails}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-forest/30 px-3 text-xs font-semibold text-forest"
        >
          <ReceiptText className="size-4" aria-hidden="true" /> Details
        </button>
        {!sold && (
          <button
            type="button"
            onClick={() => onEnquire(plot)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gold px-3.5 text-xs font-semibold text-charcoal"
          >
            Reserve <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}
