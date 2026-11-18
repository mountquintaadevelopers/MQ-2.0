import { ArrowUpRight, CalendarCheck, Car, Clock, MapPinned, MessageCircle, Phone, PhoneCall } from 'lucide-react'
import { Button } from '../../ui/Button.jsx'
import { useLeadModal } from '../../../context/LeadModalContext.jsx'
import { Media } from '../../ui/Media.jsx'
import { Reveal } from '../../ui/Reveal.jsx'
import { LeadForm, VISIT_FIELDS } from '../../forms/LeadForm.jsx'
import { cta, site } from '../../../data/config.js'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { telUrl, whatsappUrl } from '../../../lib/links.js'

const STEP_ICONS = [CalendarCheck, PhoneCall, MapPinned]

/**
 * Site-visit CTA.
 *  talk (home): a compact closing band. Default (inner pages): "the visit pass" — title, animated
 *  three-step line, booking pill + phone + WhatsApp, and a floating ticket-style pass that opens the
 *  lead form. full: the edge-to-edge split with the inline form (used on the Contact page).
 * Full version — an edge-to-edge split.
 *  Left: full-height golden-hour photo with the headline and three glass step cards.
 *  Right: the booking form on a clean cream panel, with hours / pickup / phone underneath.
 */
export function CtaSection({ full = false, talk = false }) {
  const [hours, pickup] = cta.note.split(' · ')
  const { openLead } = useLeadModal()
  // Home page closing band: compact and animated — a small drifting photo, a live "visits open" line
  // and the two-line title, then the booking pill (opens the lead form), phone and WhatsApp.
  if (talk) {
    const photo = cta.image
    return (
      <section
        id="site-visit"
        aria-labelledby="cta-title"
        className="cta-band screen relative isolate overflow-hidden bg-forest-deep text-sand"
      >
        {/* ambience: a glow drifting behind, a slow light sweep, a gold hairline drawing itself round the edge */}
        <span className="cta-band-glow pointer-events-none absolute -z-10 size-[28rem] rounded-full" aria-hidden="true" />
        <span className="cta-band-sweep pointer-events-none absolute inset-y-0 -left-1/3 -z-10 w-1/3" aria-hidden="true" />
        <svg
          className="cta-band-line pointer-events-none absolute inset-2.5 h-[calc(100%-1.25rem)] w-[calc(100%-1.25rem)]"
          aria-hidden="true"
          data-rv="up"
        >
          <rect x="0.5" y="0.5" width="99.8%" height="99.4%" rx="22" pathLength="1" />
        </svg>

        <div className="container-luxe grid items-center gap-7 py-9 sm:py-10 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-10 lg:py-11">
          {/* photo */}
          <div className="cta-band-photo relative hidden h-32 w-48 overflow-hidden rounded-2xl md:block" data-rv="left">
            <img src={photo} alt={cta.imageAlt} loading="lazy" decoding="async" className="size-full object-cover" />
          </div>

          {/* text */}
          <div data-rv="up" style={{ '--rv-i': 1 }}>
            <DuoTitle id="cta-title" title="Let’s talk about your plot" light className="cta-talk-title" />
          </div>

          {/* actions */}
          <div className="flex flex-col gap-4 md:items-end" data-rv="up" style={{ '--rv-i': 2 }}>
            <Button variant="light" className="cta-band-btn" onClick={() => openLead('visit')}>
              Book a site visit
            </Button>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <a href={telUrl} className="inline-flex items-center gap-2 text-sand/85 transition-colors hover:text-gold-light">
                <Phone className="size-4 text-gold-light" aria-hidden="true" />
                {site.contact.phoneDisplay}
              </a>
              <a href={whatsappUrl()} className="inline-flex items-center gap-2 text-sand/85 transition-colors hover:text-gold-light">
                <MessageCircle className="size-4 text-gold-light" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
            {pickup && <p className="text-xs text-sand/55">{pickup}</p>}
          </div>
        </div>
      </section>
    )
  }
  // Inner pages: "the visit pass" — a slim dark band (photo drifting behind) with the title, the three
  // steps on a line that draws itself, and the actions; beside it a floating ticket-style pass that
  // opens the booking form. Sheen, glow and draw-in animations; still under reduced motion.
  if (!full) {
    const time = hours.replace(/^Site visits daily,?\s*/i, '')
    return (
      <section
        id="site-visit"
        aria-labelledby="cta-title"
        className="vp-cta screen relative isolate overflow-hidden bg-forest-deep text-sand"
      >
        <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden="true">
          <img
            src={cta.image}
            srcSet={cta.srcSet}
            sizes="100vw"
            alt=""
            loading="lazy"
            decoding="async"
            className="vp-cta-photo h-full w-full object-cover"
          />
        </div>
        <div className="vp-cta-shade absolute inset-0 -z-10" aria-hidden="true" />
        <span className="vp-cta-glow pointer-events-none absolute -z-10" aria-hidden="true" />

        <div className="container-luxe grid items-center gap-12 py-14 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] lg:gap-20 lg:py-20">
          <div data-rv="up">
            <DuoTitle id="cta-title" title="Come and stand on your plot" light className="vp-cta-title" />

            {/* the three steps on a line that draws itself, dots lighting in turn */}
            <ol className="vp-steps relative mt-9 grid max-w-xl grid-cols-3 gap-4" data-rv="up" style={{ '--rv-i': 1 }}>
              <span className="vp-steps-line absolute top-[0.4375rem] right-[16%] left-[0.4375rem] h-px" aria-hidden="true" />
              {cta.steps.map((s, i) => (
                <li key={s.title} className="relative" style={{ '--s': i }}>
                  <span className="vp-step-dot relative block size-3.5 rounded-full" aria-hidden="true" />
                  <p className="mt-4 text-[0.62rem] font-semibold tracking-[0.18em] text-gold-light/80 uppercase">
                    Step {String(i + 1).padStart(2, '0')}
                  </p>
                  <p className="mt-1 font-sub text-sm text-sand sm:text-[0.95rem]">{s.title}</p>
                </li>
              ))}
            </ol>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4" data-rv="up" style={{ '--rv-i': 2 }}>
              <Button variant="light" className="cta-band-btn" onClick={() => openLead('visit')}>
                Book a site visit
              </Button>
              <a href={telUrl} className="inline-flex items-center gap-2 text-sm text-sand/85 transition-colors hover:text-gold-light">
                <Phone className="size-4 text-gold-light" aria-hidden="true" />
                {site.contact.phoneDisplay}
              </a>
              <a
                href={whatsappUrl()}
                className="inline-flex items-center gap-2 text-sm text-sand/85 transition-colors hover:text-gold-light"
              >
                <MessageCircle className="size-4 text-gold-light" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* the visit pass */}
          <div className="vp-pass-wrap mx-auto w-full max-w-[360px] lg:mx-0" data-rv="right" style={{ '--rv-i': 2 }}>
            <div className="vp-pass-float">
              <button
                type="button"
                onClick={() => openLead('visit')}
                className="vp-pass group block w-full text-left"
                aria-label="Book a site visit"
              >
                <span className="vp-pass-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
                <span className="flex items-start justify-between gap-4 p-6 pb-5">
                  <span>
                    <span className="block text-[0.6rem] font-semibold tracking-[0.24em] text-gold-dark uppercase">{cta.passLabel}</span>
                    <span className="mt-1.5 block font-display text-[0.95rem] leading-tight text-charcoal uppercase sm:text-lg">
                      {cta.passTitle}
                    </span>
                  </span>
                  <span className="about-arrow bg-forest-deep text-ivory" aria-hidden="true">
                    <ArrowUpRight className="size-4" />
                  </span>
                </span>
                {/* perforation */}
                <span className="vp-pass-tear relative block h-px" aria-hidden="true" />
                <span className="grid grid-cols-2 gap-x-4 gap-y-4 p-6 pt-5 text-charcoal">
                  <span>
                    <span className="block text-[0.58rem] tracking-[0.18em] text-stone uppercase">Days</span>
                    <span className="mt-0.5 block text-sm font-semibold">Mon – Sun</span>
                  </span>
                  <span>
                    <span className="block text-[0.58rem] tracking-[0.18em] text-stone uppercase">Hours</span>
                    <span className="mt-0.5 block text-sm font-semibold">{time}</span>
                  </span>
                  <span className="col-span-2">
                    <span className="block text-[0.58rem] tracking-[0.18em] text-stone uppercase">Getting there</span>
                    <span className="mt-0.5 block text-sm font-semibold">{pickup || 'We share directions on WhatsApp'}</span>
                  </span>
                  <span className="vp-pass-code col-span-2 mt-1 block h-9" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }
  return (
    <section id="site-visit" aria-labelledby="cta-title" className="relative grid bg-sand lg:grid-cols-2">
      {/* Photo side */}
      <div className="screen relative isolate flex min-h-[560px] items-end overflow-hidden text-sand lg:min-h-[860px]">
        <div className="absolute inset-0 -z-20">
          <Media
            src={cta.image}
            srcSet={cta.srcSet}
            sizes="(min-width: 1024px) 50vw, 100vw"
            alt={cta.imageAlt}
            label="Golden-hour photo across the plots"
            tone="dusk"
            className="h-full w-full"
            imgClassName="cta-photo"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep via-forest-deep/65 to-forest-deep/10" aria-hidden="true" />

        <div className="w-full px-4 py-16 sm:px-10 lg:py-20 lg:pr-14 lg:pl-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))]">
          <Reveal>
            <h2 id="cta-title" className="max-w-xl text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-[3.9rem]">
              {cta.title}
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-sand/80">{cta.subtext}</p>
          </Reveal>

          <ol className="mt-10 grid gap-3 sm:grid-cols-3">
            {cta.steps.map((s, i) => {
              const Ico = STEP_ICONS[i] || CalendarCheck
              return (
                <Reveal
                  as="li"
                  key={s.title}
                  delay={150 + i * 140}
                  variant="pop"
                  className="cta-card relative rounded-xl border border-sand/20 bg-forest-deep/45 p-4 backdrop-blur-md transition-colors duration-500 hover:border-gold/60 hover:bg-forest-deep/65"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-9 place-items-center rounded-full bg-gold text-charcoal">
                      <Ico className="size-4" aria-hidden="true" />
                    </span>
                    <span className="display text-3xl leading-none text-sand/30">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <p className="display mt-4 text-xl leading-tight">{s.title}</p>
                  <p className="mt-1.5 text-[0.85rem] leading-relaxed text-sand/70">{s.text}</p>
                </Reveal>
              )
            })}
          </ol>
        </div>
      </div>

      {/* Form side */}
      <div className="lux-glow relative flex items-center bg-sand">
        <div className="w-full px-4 py-14 sm:px-10 lg:py-20 lg:pr-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] lg:pl-14">
          <Reveal delay={120} className="glass mx-auto max-w-[600px] rounded-2xl p-6 sm:p-9 lg:mx-0">
            <p className="display text-4xl text-forest sm:text-[2.6rem]">{cta.formTitle}</p>
            <p className="mt-2 text-sm text-stone">Free, with no obligation. It takes under a minute, and we’ll call to confirm your slot.</p>
            <div className="mt-8">
              <LeadForm formType="siteVisit" fields={VISIT_FIELDS} layout="grid" submitLabel={cta.submitLabel} />
            </div>

            <ul className="mt-8 grid gap-3 border-t border-forest/10 pt-6 text-sm text-charcoal sm:grid-cols-2">
              {hours && (
                <li className="flex items-center gap-2.5">
                  <Clock className="size-4 shrink-0 text-gold-dark" aria-hidden="true" />
                  {hours}
                </li>
              )}
              {pickup && (
                <li className="flex items-center gap-2.5">
                  <Car className="size-4 shrink-0 text-gold-dark" aria-hidden="true" />
                  {pickup}
                </li>
              )}
              <li className="flex items-center gap-2.5 sm:col-span-2">
                <Phone className="size-4 shrink-0 text-gold-dark" aria-hidden="true" />
                Prefer to talk?{' '}
                <a href={telUrl} className="font-semibold text-forest underline decoration-gold underline-offset-4 hover:decoration-2">
                  {site.contact.phoneDisplay}
                </a>
              </li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
