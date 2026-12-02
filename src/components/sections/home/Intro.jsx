import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { ArrowDownRight } from 'lucide-react'
import { Counter } from '../../ui/Counter.jsx'
import { Reveal } from '../../ui/Reveal.jsx'
import { Icon } from '../../ui/icons.jsx'
import { ScrollWords } from '../../ui/Motion.jsx'
import { Label } from './Label.jsx'
import { hero, stats, trustBar } from '../../../data/config.js'

/**
 * Intro - the editorial opening under the hero (replaces the old numbers row + trust ribbon).
 *  • A slowly spinning circular badge with the catalogue line; its centre jumps to the plan.
 *  • The estate statement as the section's <h2>, lighting up word by word as it scrolls.
 *  • Four figures on hairlines that draw in, numbers counting up.
 *  • The assurances as quiet chips.
 */
const ring = [hero.taglineLead, ...hero.rotatingWords].map((t) => t.replace(/\.$/, '')).join(' - ') + ' - '

export function Intro() {
  return (
    <section aria-labelledby="intro-title" className="intro section-pad bg-white">
      <div className="container-luxe">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex items-start justify-between gap-6 lg:col-span-3 lg:flex-col">
            <Label index={1}>{stats.eyebrow}</Label>
            <Link
              href="/view-plots"
              className="intro-badge group relative grid size-28 shrink-0 place-items-center overflow-hidden rounded-full sm:size-36"
              aria-label={stats.ctaLabel}
            >
              <svg viewBox="0 0 200 200" className="intro-badge-ring absolute inset-0 size-full text-forest" aria-hidden="true">
                <defs>
                  <path id="intro-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
                </defs>
                <text className="fill-current text-[11.5px] font-semibold uppercase">
                  <textPath href="#intro-ring" textLength="482" lengthAdjust="spacing">
                    {ring}
                  </textPath>
                </text>
              </svg>
              <span className="grid size-12 place-items-center rounded-full bg-forest-deep text-ivory transition-transform duration-500 group-hover:rotate-45 sm:size-14">
                <ArrowDownRight className="size-5" aria-hidden="true" />
              </span>
            </Link>
          </div>

          <div className="lg:col-span-9">
            <ScrollWords
              as="h2"
              id="intro-title"
              text={stats.intro}
              className="font-display text-[1.9rem] leading-[1.18] font-light tracking-[-0.02em] text-forest sm:text-[2.6rem] lg:text-[3.3rem]"
            />
          </div>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 lg:mt-24 lg:grid-cols-4 lg:gap-x-10">
          {stats.items.map((s, i) => (
            <Reveal key={s.label} delay={i * 110} className="intro-stat flex flex-col" data-index={`(${String(i + 1).padStart(2, '0')})`}>
              <dt className="order-2 mt-2 text-[0.7rem] font-semibold tracking-[0.16em] text-stone uppercase">{s.label}</dt>
              <dd className="display order-1 text-[2.7rem] leading-none text-forest sm:text-6xl">
                <Counter value={s.value} />
              </dd>
            </Reveal>
          ))}
        </dl>

        <Reveal as="ul" delay={200} className="mt-16 flex flex-wrap gap-2.5 lg:mt-20" aria-label="Assurances">
          {trustBar.map((t) => (
            <li
              key={t.label}
              className="flex items-center gap-2 rounded-full border border-forest/15 bg-ivory/70 px-4 py-2 text-[0.7rem] font-semibold tracking-[0.14em] text-forest uppercase"
            >
              <Icon name={t.icon} className="size-3.5 text-gold-dark" />
              {t.label}
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
