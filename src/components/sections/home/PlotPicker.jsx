import { useState } from 'react'
import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import { Button } from '../../ui/Button.jsx'
import { Reveal } from '../../ui/Reveal.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { useLeadModal } from '../../../context/LeadModalContext.jsx'
import { masterPlan, plotCategories, plotPath, plots, pricing } from '../../../data/config.js'
import { formatINR } from '../../../lib/format.js'

const available = plots.filter((p) => p.status === 'available')
const inCat = (k) => available.filter((p) => plotCategories[k].plots.includes(p.id))
const TABS = [
  { id: 'premium', label: 'Premium', list: inCat('premium') },
  { id: 'mountain', label: 'Mountain view', list: inCat('mountain') },
  { id: 'all', label: 'All', list: [...available].sort((a, b) => b.size - a.size) },
].filter((t) => t.list.length)
const sqft = (n) => n.toLocaleString('en-IN')

/**
 * "Which plot is right for you?" - three columns (bento):
 *  1 the title, two actions and two short paragraphs;
 *  2 a light card: pick a type (Premium / Mountain view / All) → live count + plot chips, each
 *    linking to its own page;
 *  3 a dark card: how reserving works - small floating widgets (the ₹50,000 booking, the 75-day
 *    timeline filling) above the headline.
 * All figures come from config (plots, plotCategories, pricing.reservation).
 */
export function PlotPicker() {
  const { openLead } = useLeadModal()
  const [tab, setTab] = useState(TABS[0].id)
  const list = TABS.find((t) => t.id === tab).list
  const { reservation } = pricing

  return (
    <section aria-labelledby="pick-title" className="section-pad bg-white">
      {/* centred header */}
      <div className="container-luxe">
        <div className="mx-auto max-w-2xl text-center">
          <DuoTitle id="pick-title" title="Which plot is right for you?" align="center" />
          <p className="mx-auto mt-4 max-w-lg text-[0.95rem] leading-relaxed text-stone" data-rv="up" style={{ '--rv-i': 1 }}>
            {plots.length} plots, each close to 10,000 sq ft - north-facing, east-facing or in a premium location, all on the real Phase 1
            plan.
          </p>
        </div>
      </div>
      <div className="container-luxe mt-10 grid gap-5 lg:mt-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_minmax(0,1fr)] lg:items-stretch">
        {/* 1 · availability + actions */}
        <div className="flex flex-col gap-7 py-2 lg:pr-6 lg:pt-8">
          <Reveal delay={120} className="max-w-md text-sm leading-relaxed text-stone">
            <p>
              <strong className="font-semibold text-forest">Live availability.</strong> {available.length} plots are open today. Start with
              what matters most to you - we’ll walk you through the rest.
            </p>
          </Reveal>
          <Reveal delay={200} className="flex flex-wrap gap-3">
            <Button size="sm" to="/view-plots">
              View all plots
            </Button>
            <Button size="sm" variant="outlineDark" onClick={() => openLead('visit')}>
              Book a visit
            </Button>
          </Reveal>
        </div>

        {/* 2 · light card: pick a type */}
        <Reveal
          delay={120}
          className="pk-card-light flex flex-col rounded-[1.75rem] border border-forest/10 bg-ivory p-6 shadow-[0_24px_60px_-40px_rgba(29,30,28,0.45)] sm:p-7"
        >
          <h3 className="font-display text-[1.7rem] leading-[1.15] font-light text-forest">Pick by what matters most</h3>
          <ul className="mt-4 space-y-1.5 text-sm text-stone">
            {[
              `${inCat('premium').length} premium plots open`,
              `${inCat('mountain').length} with a mountain view`,
              `${available.length} of ${masterPlan.totalPlots} available today`,
            ].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="size-3.5 text-gold-dark" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>

          <div role="tablist" aria-label="Plot type" className="mt-6 flex rounded-full border border-forest/10 bg-white p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                aria-controls="pick-panel"
                onClick={() => setTab(t.id)}
                className={`pk-seg relative flex-1 rounded-full px-1.5 py-2 text-[0.66rem] font-semibold tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-300 ${
                  tab === t.id ? 'bg-forest text-sand shadow-sm' : 'text-forest/70 hover:text-forest'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div id="pick-panel" role="tabpanel" aria-label={`${TABS.find((t) => t.id === tab).label} plots`} className="mt-5 flex-1">
            <p key={`n-${tab}`} className="pk-count text-sm text-stone">
              <span className="font-display text-4xl leading-none font-light text-forest">{list.length}</span> plots open
            </p>
            <ul key={tab} className="mt-4 grid grid-cols-2 gap-2">
              {list.slice(0, 6).map((p, n) => (
                <li key={p.id} className="pk-chip" style={{ '--n': n }}>
                  <Link
                    href={plotPath(p)}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-forest/10 bg-white/70 px-3 py-2.5 transition-colors hover:border-forest/40"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-forest">Plot {p.id}</span>
                      <span className="block text-[0.7rem] text-stone">{sqft(p.size)} sq ft</span>
                    </span>
                    <ArrowUpRight className="size-3.5 text-forest/40 transition-colors group-hover:text-forest" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/view-plots"
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[0.7rem] font-semibold tracking-[0.14em] text-sand uppercase transition-colors hover:bg-forest-deep"
          >
            {list.length > 6 ? `See all ${list.length}` : 'See them on the plan'}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </Reveal>

        {/* 3 · dark card: reserving */}
        <Reveal
          delay={220}
          className="pk-card-dark relative flex min-h-[26rem] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-forest-deep p-6 text-sand sm:p-7"
        >
          <span className="pk-glow" aria-hidden="true" />
          {/* floating widgets */}
          <div className="relative h-48" aria-hidden="true">
            <div className="pk-widget pk-widget-a absolute top-1 left-0 w-[13.5rem] rounded-2xl bg-ivory p-3 text-charcoal shadow-[0_20px_40px_-20px_rgba(0,0,0,0.7)]">
              <p className="inline-flex rounded-full bg-white px-2.5 py-1 text-[0.62rem] font-semibold">Booking amount</p>
              <div className="mt-2.5 flex items-center gap-2">
                {available.slice(0, 3).map(({ id }, n) => (
                  <span
                    key={id}
                    className="pk-avatar grid size-8 place-items-center rounded-full border-2 border-ivory bg-forest text-[0.62rem] font-semibold text-sand"
                    style={{ marginLeft: n ? '-0.6rem' : 0, '--n': n }}
                  >
                    {id}
                  </span>
                ))}
                <span className="ml-1 font-display text-lg leading-none">{formatINR(reservation.advance)}</span>
              </div>
            </div>
            <div className="pk-widget pk-widget-b absolute top-20 right-0 w-[12.5rem] rounded-2xl bg-forest p-3 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)] ring-1 ring-sand/10">
              <p className="inline-flex rounded-full bg-gold-light px-2.5 py-1 text-[0.62rem] font-semibold text-forest-deep">
                To registration
              </p>
              <p className="mt-2 font-display text-2xl leading-none font-light">{reservation.totalDays} days</p>
              <div className="mt-3 flex gap-1">
                {reservation.steps.map((s, n) => (
                  <span key={s.title} className="pk-step h-1.5 flex-1 rounded-full bg-white/15" style={{ '--n': n }}>
                    <span className="block h-full rounded-full bg-gold-light" />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="relative">
            <h3 className="font-display text-[1.9rem] leading-[1.12] font-light">
              Reserve yours with <span className="text-gold-light">{formatINR(reservation.advance)}</span>
            </h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-sand/70">
              Documents to your lawyer first, then instalments - registered in {reservation.totalDays} days.
            </p>
            <Link
              href="/about#buying"
              className="mt-5 inline-flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.14em] text-gold-light uppercase underline-offset-4 hover:underline"
            >
              How buying works <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
