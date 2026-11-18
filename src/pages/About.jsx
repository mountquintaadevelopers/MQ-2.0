import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronRight, FileText, MessageCircle, Phone } from 'lucide-react'
import { Seo } from '../components/seo/Seo.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Counter } from '../components/ui/Counter.jsx'
import { Icon } from '../components/ui/icons.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'
import { Split as SplitWords } from '../components/about/Split.jsx'
import { useLeadModal } from '../context/LeadModalContext.jsx'
import {
  aboutPage,
  amenities,
  fullAddress,
  known,
  location,
  masterPlan,
  nearby,
  plotCategories,
  plotFacings,
  plots,
  plotsRemaining,
  pricing,
  progress,
  site,
} from '../data/config.js'
import { formatINR } from '../lib/format.js'
import { directionsUrl, telUrl, whatsappBotUrl, whatsappUrl } from '../lib/links.js'

const inr = (n) => n.toLocaleString('en-IN')
const pad = (n) => String(n).padStart(2, '0')

/** Small uppercase label. */
/** Eyebrow labels were removed site-wide on request. */
function Eyebrow() {
  return null
}

/** Checklist row used by the feature rows. */
function Checks({ items }) {
  return (
    <ul className="mt-6 space-y-2.5">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3 text-sm leading-relaxed text-sand/75">
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-sand/20 bg-sand/5">
            <Check className="size-3 text-gold-light" aria-hidden="true" />
          </span>
          {t}
        </li>
      ))}
    </ul>
  )
}

/** "Artist's impression" tag. */
function RenderTag({ className = '' }) {
  return (
    <span
      className={`pointer-events-none absolute rounded-full bg-black/45 px-2.5 py-1 text-[0.56rem] tracking-[0.14em] text-sand/80 uppercase backdrop-blur-sm ${className}`}
    >
      Artist’s impression
    </span>
  )
}

/**
 * One alternating feature row: copy on one side, a glowing card on the other.
 * `glow`: 'gold' | 'sage'. `reverse`: card on the left.
 */
function FeatureRow({ id, eyebrow, lead, tail, children, card, glow = 'gold', reverse = false }) {
  return (
    <section aria-labelledby={id} className="ax-row bg-forest-deep py-14 text-sand sm:py-20">
      <div className={`container-luxe grid items-center gap-10 lg:grid-cols-2 lg:gap-20 ${reverse ? 'lg:[&>*:first-child]:order-2' : ''}`}>
        <div className="max-w-xl">
          <Reveal>
            <span className="grid size-9 place-items-center rounded-xl border border-sand/15 bg-sand/5 text-gold-light" aria-hidden="true">
              <Icon name="leaf" className="size-4" />
            </span>
            <Eyebrow className="mt-5">{eyebrow}</Eyebrow>
          </Reveal>
          <h2 id={id} className="ax-h2 mt-3">
            <SplitWords as="span" className="block" text={lead} />
            {tail && <SplitWords as="span" className="block text-gold-light" delay={200} text={tail} />}
          </h2>
          <Reveal delay={150}>{children}</Reveal>
        </div>
        <Reveal delay={120} variant="pop" className={`ax-glowcard ax-glow-${glow}`}>
          {card}
        </Reveal>
      </div>
    </section>
  )
}

/**
 * ABOUT — dark, minimal "app landing" layout (after the ToDo template): light beams over a centred
 * title and a framed estate render that tilts up as you scroll; a muted facts row; alternating
 * feature rows with glowing cards; an amenities grid; buying steps and construction updates;
 * a carousel of places around the estate; documents & management; a closing visit card.
 * Every fact comes from config (the catalogue and the payment schedule). One <h1>, one <h2> per section.
 */
export function About() {
  const { openLead } = useLeadModal()
  const sizes = plots.map((p) => p.size)
  const inCat = (k) => plots.filter((p) => plotCategories[k].plots.includes(p.id)).length
  const { reservation, offer } = pricing
  const h1Parts = aboutPage.h1.match(/[^.]+\.?/g).map((t) => t.trim())
  const heroTail = h1Parts.length > 1 ? h1Parts.pop() : ''
  const heroLead = h1Parts.join(' ')

  const facts = [
    ['mapPin', `${masterPlan.totalPlots} plots`],
    ['trees', `${masterPlan.phaseAcres} acres`],
    ['clubhouse', `${amenities.items.length} amenities`],
    ['wallet', `${formatINR(reservation.advance)} to book`],
    ['calendar', `${reservation.totalDays} days to registration`],
  ]
  const phaseFacts = [
    [masterPlan.totalPlots, 'Plots in Phase 1'],
    [plotsRemaining(), 'Available now'],
    [inCat('premium'), 'Premium plots'],
    [inCat('mountain'), 'Mountain-view plots'],
    [Math.min(...sizes), 'Smallest, sq ft'],
    [Math.max(...sizes), 'Largest, sq ft'],
  ]
  const glance = [
    ['Where', fullAddress()],
    ['Region', 'Shoolagiri–Krishnagiri, off NH-44'],
    ['Phase 1', `${masterPlan.totalPlots} plots on ${masterPlan.phaseAcres} acres`],
    ['Plot size', `Approx. 10,000 sq ft (${inr(Math.min(...sizes))}–${inr(Math.max(...sizes))})`],
    ['Facings', 'North · East · Premium location'],
    ['Clubhouse', `${inr(masterPlan.clubhouseSqft)} sq ft with stay`],
    ['Amenities', `${amenities.items.length} lifestyle amenities`],
    ['Booking amount', formatINR(reservation.advance)],
    ['Booking to registration', `${reservation.totalDays} days`],
    ['Site office', 'Mon–Sun · 9:30 AM–6:30 PM'],
  ]
  const docs = [
    'Parent title deed & link documents',
    'Latest encumbrance certificate (EC)',
    'Approved layout plan',
    known(site.legal.reraNumber) ? `RERA registration — No. ${site.legal.reraNumber}` : 'RERA registration details',
    'Draft sale agreement',
    'Itemised price sheet',
  ]
  // carousel of places: road distances + the catalogue's connectivity notes
  const note = (place) => location.keyConnectivity.find(([k]) => place.toLowerCase().includes(k.split(' ')[0].toLowerCase()))?.[1]
  const places = location.driveTimes.map((d) => ({ ...d, note: note(d.place) }))
  const nearbyPicks = ['hospitals', 'schools', 'weekend'].map((id) => {
    const g = nearby.groups.find((x) => x.id === id)
    return { ...g, items: g.items.filter((it) => !/^Nearest /.test(it.name)).slice(0, 4) }
  })
  const [pi, setPi] = useState(0)
  const goPlace = (d) => setPi((n) => (n + d + places.length) % places.length)

  return (
    <div className="ax bg-forest-deep text-sand">
      <Seo path="/about" />

      {/* 1 ── Hero: beams, centred title, framed estate render ─────────────────────── */}
      <section aria-labelledby="about-title" className="ax-hero relative isolate overflow-hidden">
        <span className="ax-beam ax-beam-1" aria-hidden="true" />
        <span className="ax-beam ax-beam-2" aria-hidden="true" />
        <span className="ax-beam ax-beam-3" aria-hidden="true" />
        <div className="container-luxe relative pt-32 text-center sm:pt-36 lg:pt-40">
          <h1 id="about-title" className="ax-title mx-auto mt-6 max-w-4xl">
            {heroLead}
            {heroTail && <span className="block text-gold-light">{heroTail}</span>}
          </h1>
          <p className="ax-in mx-auto mt-6 max-w-2xl leading-relaxed text-sand/65" style={{ '--d': '0.15s' }}>
            {aboutPage.statement}
          </p>
          <div className="ax-in mt-8 flex flex-wrap justify-center gap-3" style={{ '--d': '0.25s' }}>
            <Button variant="light" size="sm" onClick={() => openLead('visit')}>
              Book a site visit
            </Button>
            <Button variant="outlineLight" size="sm" to="/view-plots">
              View plots
            </Button>
          </div>

          {/* framed render, tilting up on scroll */}
          <div className="ax-stage mt-14 sm:mt-16">
            <figure className="ax-window mx-auto max-w-5xl">
              <div className="flex items-center gap-2 px-3 py-2.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-sand/20" />
                <span className="size-2.5 rounded-full bg-sand/20" />
                <span className="size-2.5 rounded-full bg-sand/20" />
                <span className="mx-auto rounded-full bg-sand/5 px-4 py-1 text-[0.62rem] tracking-[0.1em] text-sand/45">
                  Phase 1 · Nirmalvadi, Tamil Nadu
                </span>
              </div>
              <div className="relative overflow-hidden rounded-xl">
                <img
                  src={aboutPage.heroImage}
                  srcSet={aboutPage.heroSrcSet}
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  alt={aboutPage.heroAlt}
                  width="1600"
                  height="901"
                  fetchPriority="low"
                  decoding="async"
                  className="aspect-[16/9] w-full object-cover"
                />
                <RenderTag className="top-3 left-3" />
              </div>
              <figcaption className="sr-only">{aboutPage.heroAlt}</figcaption>
            </figure>
            <span className="ax-window-glow" aria-hidden="true" />
          </div>

          {/* facts row (in place of a logo row) */}
          <p className="mt-14 text-xs text-sand/45">Phase 1 at a glance</p>
          <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 pb-16 sm:pb-20">
            {facts.map(([ic, t]) => (
              <li key={t} className="flex items-center gap-2 text-sm font-semibold text-sand/45">
                <Icon name={ic} className="size-4" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2 ── Feature rows ──────────────────────────────────────────────────────────── */}
      <FeatureRow
        id="about-note"
        eyebrow={aboutPage.noteEyebrow}
        lead={aboutPage.noteLead}
        tail={aboutPage.noteTail}
        glow="gold"
        card={
          <div className="relative">
            <img
              src={aboutPage.bandImage}
              alt={aboutPage.bandAlt}
              width="1600"
              height="753"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
            <RenderTag className="bottom-3 left-3" />
            <div className="ax-chip ax-float absolute -right-3 bottom-8 sm:-right-6">
              <p className="text-[0.62rem] tracking-[0.14em] text-sand/55 uppercase">Phase 1</p>
              <p className="mt-1 font-display text-lg">
                {masterPlan.totalPlots} plots · {masterPlan.phaseAcres} acres
              </p>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-sand/10">
                <span
                  className="ax-fill block h-full rounded-full bg-gold-light"
                  style={{ width: `${(plotsRemaining() / masterPlan.totalPlots) * 100}%` }}
                />
              </span>
              <p className="mt-1.5 text-[0.62rem] text-sand/55">{plotsRemaining()} still available</p>
            </div>
          </div>
        }
      >
        <p className="mt-5 leading-relaxed text-sand/65">{aboutPage.overview[0]}</p>
        <Checks
          items={[
            `${masterPlan.phaseAcres} acres in Phase 1, ${masterPlan.totalPlots} plots of about 10,000 sq ft`,
            'Beside a reserve forest, with water running through the layout',
            'Parks and open land fixed in the plan — not held back to sell later',
          ]}
        />
      </FeatureRow>

      <FeatureRow
        id="about-why"
        eyebrow={aboutPage.whyEyebrow}
        lead={aboutPage.whyLead}
        tail={aboutPage.whyTail}
        glow="sage"
        reverse
        card={
          <div className="relative">
            <img
              src={aboutPage.whyImage}
              srcSet={aboutPage.whySrcSet}
              sizes="(min-width: 1024px) 560px, 100vw"
              alt={aboutPage.whyAlt}
              width="1600"
              height="831"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
            <RenderTag className="bottom-3 left-3" />
            <div className="ax-chip ax-float absolute -top-4 -left-3 sm:-left-6" style={{ '--fd': '-2s' }}>
              <p className="text-[0.62rem] tracking-[0.14em] text-sand/55 uppercase">Clubhouse + stay</p>
              <p className="mt-1 font-display text-lg">{inr(masterPlan.clubhouseSqft)} sq ft</p>
            </div>
          </div>
        }
      >
        <p className="mt-5 leading-relaxed text-sand/65">{aboutPage.whyText}</p>
        <Checks items={aboutPage.marquee.map((l) => `${l}.`)} />
      </FeatureRow>

      <FeatureRow
        id="about-numbers"
        eyebrow="Phase 1, plot by plot"
        lead="Every plot measured,"
        tail="numbered and on the plan."
        glow="gold"
        card={
          <div className="ax-panel p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Phase 1 · {masterPlan.totalPlots} plots</p>
              <Link to="/view-plots" className="rounded-full bg-sand px-3 py-1 text-[0.66rem] font-semibold text-forest-deep">
                Pick a plot
              </Link>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {phaseFacts.map(([v, k]) => (
                <div key={k} className="flex flex-col-reverse rounded-xl border border-sand/10 bg-sand/[0.04] p-3.5">
                  <dt className="mt-1 text-[0.62rem] tracking-[0.12em] text-sand/50 uppercase">{k}</dt>
                  <dd className="font-display text-2xl font-light sm:text-3xl">
                    <Counter value={v} />
                  </dd>
                </div>
              ))}
            </dl>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              {plotFacings.map((f) => (
                <li key={f.code} className="rounded-xl border border-sand/10 bg-sand/[0.04] p-3">
                  <p className="text-[0.6rem] tracking-[0.14em] text-gold-light uppercase">Category {f.code}</p>
                  <p className="mt-1 text-sm font-semibold">{f.title}</p>
                </li>
              ))}
            </ul>
          </div>
        }
      >
        <p className="mt-5 leading-relaxed text-sand/65">
          Every plot is approximately 10,000 sq ft, offered as north-facing, east-facing or premium-location plots. The exact area of each
          one is printed on the master plan.
        </p>
        <Checks items={plotFacings.map((f) => `${f.title} — ${f.text}`)} />
      </FeatureRow>

      <FeatureRow
        id="about-pricing"
        eyebrow="Pricing & offers"
        lead="Clear pricing,"
        tail="from booking to handover."
        glow="sage"
        reverse
        card={
          <div className="ax-panel p-5 sm:p-6">
            <p className="text-[0.62rem] tracking-[0.18em] text-gold-light uppercase">{offer.eyebrow}</p>
            <p className="mt-2 flex items-start gap-1.5 leading-none">
              <span className="mt-2 font-display text-xl text-gold-light">₹</span>
              <span className="font-display text-[4.5rem] font-light text-gold-light sm:text-[5.5rem]">
                <Counter value={pricing.pricePerSqft} />
              </span>
              <span className="mt-auto mb-3 ml-1 text-xs tracking-[0.2em] text-sand/55 uppercase">per sq ft</span>
            </p>
            <p className="mt-5 text-sm font-semibold">{offer.whyTitle}</p>
            <ol className="mt-3 grid gap-x-5 gap-y-2 sm:grid-cols-2">
              {offer.why.map((w, i) => (
                <li key={w} className="flex gap-2.5 text-[0.8rem] leading-snug text-sand/70">
                  <span className="text-[0.62rem] font-semibold text-gold-light">{pad(i + 1)}</span>
                  {w}
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => openLead('priceSheet')}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-sand px-4 py-2.5 text-[0.7rem] font-semibold tracking-[0.12em] text-forest-deep uppercase transition-colors hover:bg-gold-light"
            >
              {offer.cta} <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        }
      >
        <p className="mt-5 leading-relaxed text-sand/65">{offer.note}</p>
        <Checks
          items={[
            `Pre-launch price — ${formatINR(pricing.pricePerSqft)} / sq ft, before the next price revision`,
            `Booking amount — ${formatINR(reservation.advance)}, adjusted against the total at final settlement`,
            `Payment schedule — ${reservation.totalDays} days from booking to registration, in instalments`,
            `Corpus fund — ${reservation.corpus.replace(/^The corpus fund is /, '').replace(/\.$/, '')}`,
          ]}
        />
      </FeatureRow>

      {/* 3 ── Amenities grid ("Our features") ─────────────────────────────────────── */}
      <section aria-labelledby="about-amenities" className="section-pad">
        <div className="container-luxe">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>{aboutPage.highlightsEyebrow}</Eyebrow>
            <SplitWords id="about-amenities" className="ax-h2 mt-3" text={aboutPage.highlightsTitle} />
            <Reveal as="p" delay={150} className="mt-4 leading-relaxed text-sand/60">
              The essentials for a weekend farm lifestyle — a clubhouse and stay, recreation, greenery, water features and everyday
              convenience.
            </Reveal>
          </div>
          <Reveal as="ul" delay={200} className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-2">
            {aboutPage.highlights.map((h, i) => (
              <li key={h} className="rounded-full border border-sand/12 bg-sand/[0.04] px-3 py-1.5 text-xs text-sand/70">
                <span className="mr-1.5 text-gold-light">{pad(i + 1)}</span>
                {h}
              </li>
            ))}
          </Reveal>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {amenities.items.map((am, i) => (
              <Reveal as="li" key={am.title} delay={(i % 3) * 90} className="ax-feature">
                <span className="ax-feature-icon grid size-11 place-items-center rounded-xl border border-sand/15 bg-sand/5 text-gold-light">
                  <Icon name={am.icon} className="size-5" />
                </span>
                <h3 className="mt-5 font-display text-xl">{am.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-sand/60">{am.description}</p>
              </Reveal>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <Button variant="outlineLight" size="sm" to="/amenities">
              See the amenities
            </Button>
          </div>
        </div>
      </section>

      {/* 4 ── How buying works ──────────────────────────────────────────────────────── */}
      <section id="buying" aria-labelledby="about-buying" className="section-pad scroll-mt-24 border-t border-sand/10">
        <div className="container-luxe">
          <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-16">
            <div>
              <Eyebrow>From booking to registration · {reservation.totalDays} days</Eyebrow>
              <SplitWords id="about-buying" className="ax-h2 mt-3" text="How buying a plot works" />
            </div>
            <Reveal as="p" delay={150} className="leading-relaxed text-sand/60">
              Choose your plot and facing, book it with {formatINR(reservation.advance)}, and your lawyer gets the documents before any
              instalment is due.
            </Reveal>
          </div>
          <ol className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {reservation.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 90} className="ax-step">
                <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-gold-light uppercase">{s.when}</p>
                <h3 className="mt-3 font-display text-lg leading-snug">{s.title}</h3>
                <p className="mt-3 inline-block rounded-full bg-sand/10 px-2.5 py-1 text-[0.7rem] font-semibold">{s.pay}</p>
                <p className="mt-3 text-[0.8rem] leading-relaxed text-sand/55">{s.text}</p>
              </Reveal>
            ))}
          </ol>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Reveal className="ax-panel p-5 text-sm leading-relaxed text-sand/70">
              <p className="mb-1.5 text-[0.62rem] font-semibold tracking-[0.16em] text-gold-light uppercase">Flexible dates</p>
              {reservation.flexible}
            </Reveal>
            <Reveal delay={100} className="ax-panel p-5 text-sm leading-relaxed text-sand/70">
              <p className="mb-1.5 text-[0.62rem] font-semibold tracking-[0.16em] text-gold-light uppercase">Corpus fund</p>
              {reservation.corpus}
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5 ── Construction updates ──────────────────────────────────────────────────── */}
      <section aria-labelledby="about-progress" className="section-pad border-t border-sand/10">
        <div className="container-luxe">
          <Eyebrow>Construction updates</Eyebrow>
          <SplitWords id="about-progress" className="ax-h2 mt-3" text={`${progress.title}.`} />
          <ol className="mt-10 grid gap-3 md:grid-cols-3">
            {progress.stages.map((st, i) => {
              const latest = i === progress.stages.length - 1
              return (
                <Reveal as="li" key={st.title} delay={i * 110} className={`ax-step ${latest ? 'is-latest' : ''}`}>
                  <p className="flex items-center gap-2 text-[0.62rem] font-semibold tracking-[0.16em] text-gold-light uppercase">
                    <span className={`ax-stage-dot ${latest ? 'is-latest' : ''}`} aria-hidden="true" />
                    Stage {pad(i + 1)}
                    {latest && ' · Latest'}
                  </p>
                  <h3 className="mt-3 font-display text-xl">{st.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-sand/60">{st.text}</p>
                </Reveal>
              )
            })}
          </ol>
        </div>
      </section>

      {/* 6 ── Around the estate (carousel, like the testimonials row) ────────────────── */}
      <section aria-labelledby="about-where" className="section-pad overflow-hidden border-t border-sand/10">
        <div className="container-luxe text-center">
          <Eyebrow>Location</Eyebrow>
          <SplitWords id="about-where" className="ax-h2 mt-3" text="Getting there, and what’s around" />
          <Reveal as="p" delay={150} className="mx-auto mt-4 max-w-xl leading-relaxed text-sand/60">
            From Bangalore it’s a straight run down NH-44 through Hosur — the estate is about a kilometre off the highway.
          </Reveal>
        </div>
        <div className="ax-carousel mt-12" style={{ '--i': pi }}>
          <ul className="ax-track" aria-live="polite">
            {places.map((d, n) => (
              <li key={d.place} className="ax-place" data-on={n === pi || undefined} aria-hidden={n !== pi || undefined}>
                <span className="grid size-10 place-items-center rounded-full border border-sand/15 bg-sand/5 text-gold-light">
                  <Icon name={d.icon} className="size-4" />
                </span>
                <p className="mt-5 font-display text-[2.4rem] leading-none font-light">{d.time}</p>
                <p className="mt-3 font-semibold">{d.place}</p>
                {d.note && <p className="mt-1 text-xs text-sand/55">{d.note}</p>}
              </li>
            ))}
          </ul>
        </div>
        <div className="container-luxe mt-8 flex items-center justify-between gap-4">
          <div className="flex gap-2">
            <button type="button" onClick={() => goPlace(-1)} aria-label="Previous place" className="ax-arrow">
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => goPlace(1)} aria-label="Next place" className="ax-arrow">
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
          <Button href={directionsUrl} variant="outlineLight" size="sm" icon={ArrowUpRight}>
            Directions
          </Button>
        </div>
        <div className="container-luxe mt-12 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)]">
          {nearbyPicks.map((g, i) => (
            <Reveal key={g.id} delay={i * 90} className="ax-panel p-5">
              <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-gold-light uppercase">{g.title}</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {g.items.map((it) => (
                  <li key={it.name} className="leading-snug text-sand/75">
                    {it.name}
                    {it.distance && <span className="text-sand/45"> · {it.distance}</span>}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
          <Reveal delay={280} className="ax-panel flex flex-col justify-end p-5">
            <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-gold-light uppercase">Location advantage</p>
            <p className="mt-3 font-display text-xl leading-snug font-light">{location.advantage}</p>
          </Reveal>
        </div>
      </section>

      {/* 7 ── Documents + managed ───────────────────────────────────────────────────── */}
      <section aria-labelledby="about-docs" className="section-pad border-t border-sand/10">
        <div className="container-luxe grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <Reveal className="ax-panel p-6 sm:p-9">
            <Eyebrow>Before you pay</Eyebrow>
            <SplitWords
              id="about-docs"
              className="mt-3 font-display text-3xl leading-[1.1] font-light sm:text-4xl"
              text="Documents you see before paying"
            />
            <p className="mt-4 max-w-xl leading-relaxed text-sand/60">
              Your lawyer gets the full set to verify. Nothing has to be taken on trust, and the price sheet lists every charge — stamp duty
              and registration fees as per Tamil Nadu rules included.
            </p>
            <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
              {docs.map((d) => (
                <li key={d} className="flex items-start gap-3 rounded-xl border border-sand/10 bg-sand/[0.04] p-3.5 text-sm text-sand/80">
                  <FileText className="mt-0.5 size-4 shrink-0 text-gold-light" strokeWidth={1.6} aria-hidden="true" />
                  {d}
                </li>
              ))}
            </ul>
            <Link
              to="/legal-documents"
              className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-light underline-offset-4 hover:underline"
            >
              More on documents & approvals <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={120} className="ax-panel ax-glow-sage-soft flex flex-col justify-between p-6 sm:p-9">
            <div>
              <Eyebrow>MQ Hospitality</Eyebrow>
              <h3 className="mt-3 font-display text-3xl leading-[1.1] font-light">Managed, if you want it to be</h3>
              <p className="mt-4 leading-relaxed text-sand/65">
                The estate team runs the gate, roads, common gardens and utilities all year. Once your house is built you can also hand it
                to MQ Hospitality, who list it, host guests and clean up afterwards — you block your own dates whenever you like. Or don’t:
                it’s your land either way.
              </p>
            </div>
            <p className="ax-giant mt-8" aria-hidden="true">
              Yours.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 8 ── Visit card + at a glance (the closing card) ───────────────────────────── */}
      <section aria-labelledby="about-visit" className="section-pad pb-24">
        <div className="container-luxe">
          <Reveal className="ax-cta mx-auto max-w-5xl p-6 text-center sm:p-12">
            <span className="ax-cta-check mx-auto grid size-12 place-items-center rounded-full bg-sand text-forest-deep">
              <Check className="size-5" aria-hidden="true" />
            </span>
            <Eyebrow className="mt-6">Visiting the land</Eyebrow>
            <h2 id="about-visit" className="ax-h2 mt-3">
              Come and walk it first
            </h2>
            <ul className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2">
              {aboutPage.visiting.map(([k, v]) => (
                <li key={k} className="rounded-full border border-sand/12 bg-sand/[0.04] px-3.5 py-2 text-xs text-sand/75">
                  <span className="font-semibold text-gold-light">{k}:</span> {v}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button variant="light" size="sm" onClick={() => openLead('visit')}>
                Book a site visit
              </Button>
              <Button href={whatsappUrl()} variant="outlineLight" size="sm" iconLeft={MessageCircle}>
                WhatsApp us
              </Button>
            </div>

            <div className="mt-10 grid gap-x-10 border-t border-sand/10 pt-8 text-left sm:grid-cols-2">
              <p className="mb-3 text-[0.62rem] font-semibold tracking-[0.16em] text-gold-light uppercase sm:col-span-2">At a glance</p>
              {glance.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-4 border-b border-sand/10 py-2.5 text-sm">
                  <span className="text-sand/50">{k}</span>
                  <span className="font-semibold text-sand/90">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-sand/60">
              <a href={telUrl} className="inline-flex items-center gap-2 hover:text-sand">
                <Phone className="size-3.5" aria-hidden="true" /> {site.contact.phoneDisplay}
              </a>
              {whatsappBotUrl && (
                <a
                  href={whatsappBotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-sand"
                >
                  <MessageCircle className="size-3.5" aria-hidden="true" /> {site.contact.whatsappBot.label} ·{' '}
                  {site.contact.whatsappBot.display}
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
