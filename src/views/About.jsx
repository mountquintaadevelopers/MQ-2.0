'use client'

import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { Eye, Target } from 'lucide-react'
import { BackpackIcon, CarIcon, ClockIcon, HourglassIcon } from '../components/ui/AnimatedIcons.jsx'
import { Button } from '../components/ui/Button.jsx'
import { ContactCards } from '../components/ui/ContactCards.jsx'
import { Counter } from '../components/ui/Counter.jsx'
import { DuoTitle } from '../components/ui/DuoTitle.jsx'
import { PhoneText } from '../components/ui/PhoneText.jsx'
import { useLeadModal } from '../context/LeadModalContext.jsx'
import { aboutPage, amenities, masterPlan, plotCategories, plots, plotsRemaining, pricing, site } from '../data/config.js'
import { formatINR } from '../lib/format.js'
import { directionsUrl, telUrl, whatsappUrl } from '../lib/links.js'

/** A centred section header - heading + subheading, exactly as on the home page. */
function Head({ id, title, sub }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <DuoTitle id={id} title={title} align="center" />
      {sub && <p className="sec-sub mx-auto mt-2 max-w-[39.6rem] text-[0.95rem] leading-7 text-stone">{sub}</p>}
    </div>
  )
}

/** Labelled facts in hairline columns - small grey caps over Poppins values, the key one in olive
 *  (the home page's WHEN / YOU PAY row). items: [label, value, accent?]. */
function Meta({ items }) {
  return (
    <dl className="ab-meta">
      {items.map(([label, value, accent]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className={accent ? 'is-accent' : undefined}>{typeof value === 'number' ? <Counter value={value} /> : value}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * ABOUT - in the home page's language: white, centred headings and subheadings, white cards with a
 * hairline frame and soft shadow, pictures fading into their cards, green only as an accent.
 *  1 Hero: the statement, View plots, a drone photo of the land framed, four headline numbers.
 *  2 The story: our vision and our mission - two text cards, no pictures.
 *  3 The plots: the master plan beside a short fact sheet, and Pick a plot.
 *  4 Pricing: the same card - the rate on the left; the facts that matter and the price sheet on the right.
 *  5 Visiting: in the Contact page's style - the mark, the heading over a faint grid, four small
 *    cards (when, getting here, how long, what to bring - each with its own button).
 * Every figure comes from config (the catalogue and the payment schedule). One <h1>, one <h2> per section.
 */
export function About() {
  const { openLead } = useLeadModal()
  const sizes = plots.map((p) => p.size)
  const inCat = (k) => plots.filter((p) => plotCategories[k].plots.includes(p.id)).length
  const { reservation, offer } = pricing
  const n = amenities.items.length

  const stats = [
    [masterPlan.totalPlots, 'plots in Phase 1'],
    [masterPlan.phaseAcres, 'acres of land'],
    [n, 'lifestyle amenities'],
    [reservation.totalDays, 'days to registration'],
  ]
  // the story, told as a vision and a mission (text only)
  const purpose = [
    { Ico: Eye, title: 'Our vision', text: aboutPage.vision },
    { Ico: Target, title: 'Our mission', text: aboutPage.mission },
  ]
  // the plots, as labelled facts beside the plan ([label, value, accent?])
  const planFacts = [
    ['Available now', plotsRemaining(), true],
    ['Plot size', `${Math.min(...sizes).toLocaleString('en-IN')} - ${Math.max(...sizes).toLocaleString('en-IN')} sq ft`],
    ['Premium location', `${inCat('premium')} plots`],
    ['Mountain view', `${inCat('mountain')} plots`],
  ]
  // the visit, as four small cards - each with the one link that helps with it
  const hoursRange = site.contact.hours.display.replace(/^Visits daily /, '').replace('AM-', 'AM - ')
  const visitCards = [
    { Ico: ClockIcon, title: 'Open every day', text: `${hoursRange}.`, action: site.contact.phoneDisplay, href: telUrl, aria: `Call ${site.contact.phoneDisplay}` },
    { Ico: CarIcon, title: 'Free pickup', text: 'Drive in, or we’ll pick you up.', action: 'Get directions', href: directionsUrl, external: true },
    { Ico: HourglassIcon, title: 'About an hour', text: 'Longer if you walk down to the lake.', action: 'See the plots', href: '/view-plots' },
    { Ico: BackpackIcon, title: 'What to bring', text: 'Comfortable shoes and your questions.', action: 'Ask on WhatsApp', href: whatsappUrl(), external: true },
  ]
  const priceFacts = [
    ['Booking amount', formatINR(reservation.advance), true],
    ['Booking to registration', `${reservation.totalDays} days`],
    ['Instalments', 'After legal clearance'],
    ['Corpus fund', 'At final handover'],
  ]

  return (
    <div className="ab bg-white">
      {/* 1 ── Hero (the line under the title runs 44rem, the section lines 39.6rem) ─────────── */}
      <section aria-labelledby="about-title" className="relative bg-white pt-28 pb-10 sm:pt-32 sm:pb-14 lg:pb-16">
        <div className="container-luxe text-center">
          <h1 id="about-title" className="duo hq-title mx-auto max-w-4xl">
            <span className="duo-main block text-forest">{aboutPage.h1}</span>
          </h1>
          <p className="hq-sub mx-auto mt-5 max-w-[44rem] font-sans text-[0.95rem] leading-7 text-stone">
            <PhoneText short={aboutPage.statementShort}>{aboutPage.statement}</PhoneText>
          </p>
          <div className="hq-ctas mt-7 flex justify-center">
            <Link
              href="/view-plots"
              className="btn glass-btn glass-light inline-flex h-11 items-center rounded-full border border-transparent px-6 text-sm font-semibold active:scale-[0.98]"
            >
              View plots
            </Link>
          </div>

          {/* the estate, framed */}
          <figure className="ab-frame mx-auto mt-10 max-w-6xl sm:mt-12" data-rv="up">
            <img
              src={aboutPage.heroImage}
              srcSet={aboutPage.heroSrcSet}
              sizes="(min-width: 1152px) 1152px, 100vw"
              alt={aboutPage.heroAlt}
              width="1600"
              height="900"
              fetchPriority="high"
              decoding="async"
            />
          </figure>

          {/* the four numbers */}
          <dl className="ab-stats mx-auto mt-10 max-w-4xl sm:mt-12" data-rv="up">
            {stats.map(([v, label]) => (
              <div key={label} className="ab-stat">
                <dt>{label}</dt>
                <dd>
                  <Counter value={v} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 2 ── The story ─────────────────────────────────────────────────────────────── */}
      <section aria-labelledby="about-story" className="section-pad">
        <div className="container-luxe">
          <Head
            id="about-story"
            title={`${aboutPage.noteLead} ${aboutPage.noteTail}`}
            sub={`A planned farm plot community on ${masterPlan.phaseAcres} acres - for weekends, family time and nature.`}
          />
          <ul className="ab-grid ab-grid-2 mx-auto mt-6 max-w-5xl lg:mt-8">
            {purpose.map(({ Ico, title, text }, k) => (
              <li key={title} data-rv="up" style={{ '--rv-i': k }}>
                <article className="ab-card ab-purpose">
                  <span className="ab-purpose-icon" aria-hidden="true">
                    <Ico className="size-5" strokeWidth={1.8} />
                  </span>
                  <h3 className="ab-title">{title}</h3>
                  <p className="ab-text">{text}</p>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3 ── The plots ─────────────────────────────────────────────────────────────── */}
      <section aria-labelledby="about-plots" className="section-pad">
        <div className="container-luxe">
          <Head
            id="about-plots"
            title="Every plot measured and on the plan"
            sub="About 10,000 sq ft each - north-facing, east-facing or in a premium location."
          />
          <article className="ab-card ab-plan mx-auto mt-6 max-w-5xl lg:mt-8" data-rv="up">
            <div className="ab-plan-media">
              <img
                src={masterPlan.imageWide}
                srcSet={masterPlan.imageWideSrcSet}
                sizes="(min-width: 1024px) 560px, 100vw"
                alt="Phase 1 master plan - 33 numbered plots along the internal roads, between the stream and the reserve forest"
                width="1600"
                height="946"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="ab-plan-body">
              <h3 className="ab-plan-title">
                {masterPlan.totalPlots} plots on {masterPlan.phaseAcres} acres
              </h3>
              <p className="ab-plan-desc">Each one numbered, with its exact area printed on the master plan.</p>
              <Meta items={planFacts} />
              <Button to="/view-plots" variant="olive" size="sm" arrow={false} className="ab-plan-cta">
                Pick a plot
              </Button>
            </div>
          </article>
        </div>
      </section>

      {/* 4 ── Pricing ───────────────────────────────────────────────────────────────── */}
      <section aria-labelledby="about-pricing" className="section-pad">
        <div className="container-luxe">
          <Head id="about-pricing" title="Clear pricing, from booking to handover" sub={offer.note} />
          {/* the same card as the plots: a panel on the left (the rate), the words and facts on the right */}
          <article className="ab-card ab-plan ab-price mx-auto mt-6 max-w-5xl lg:mt-8" data-rv="up">
            <div className="ab-price-panel">
              <p className="ab-price-label">{offer.eyebrow}</p>
              <p className="ab-price-figure">
                ₹<Counter value={pricing.pricePerSqft} />
              </p>
              <p className="ab-price-unit">per sq ft</p>
            </div>
            <div className="ab-plan-body">
              <h3 className="ab-plan-title">Every charge on one sheet</h3>
              <p className="ab-plan-desc">Stamp duty and registration fees as per Tamil Nadu rules are included.</p>
              <Meta items={priceFacts} />
              <Button variant="olive" size="sm" arrow={false} onClick={() => openLead('priceSheet')} className="ab-plan-cta">
                Get the price sheet
              </Button>
            </div>
          </article>
        </div>
      </section>

      {/* 5 ── Visiting: the mark and a centred heading over a faint grid, four small cards ── */}
      <section aria-labelledby="about-visit" className="ct-grid section-pad relative isolate overflow-hidden">
        <span className="ct-glow ct-glow-a" aria-hidden="true" />
        <span className="ct-glow ct-glow-b" aria-hidden="true" />
        <div className="container-luxe">
          <div className="text-center" data-rv="up">
            <span className="ct-mark" aria-hidden="true">
              <img src={site.logo.mark} alt="" width="56" height="48" loading="lazy" />
            </span>
          </div>
          <div className="mt-6">
            <Head id="about-visit" title="Come and walk it first" sub="Spend an hour on the land before you decide." />
          </div>
          <ContactCards items={visitCards} className="mt-7 lg:mt-8" />
        </div>
      </section>
    </div>
  )
}
