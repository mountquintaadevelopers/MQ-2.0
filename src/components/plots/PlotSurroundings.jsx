import { Reveal } from '../ui/Reveal.jsx'
import { Button } from '../ui/Button.jsx'
import { SplitWords } from '../ui/Motion.jsx'
import { DuoTitle } from '../ui/DuoTitle.jsx'
import { Journey } from '../sections/home/Journey.jsx'
import { Faq } from '../sections/home/Faq.jsx'
import { Icon } from '../ui/icons.jsx'
import { PhoneText } from '../ui/PhoneText.jsx'
import { CENTRES, metres, walkMin } from './PlotPageGeo.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { faqs, masterPlan, pricing, site } from '../../data/config.js'

/**
 * Everything below the plot hero, each section an anchor for the sticky bar:
 *  #around    - a summary card (everything within N min) beside the places on the plan, nearest first
 *  #reserve   - the home page's booking journey (book your plot, legal check, instalments, registration)
 *  then six FAQs about reserving (the site's FAQ, with this page's questions)
 *  then a "see it in person" band.
 */
export function PlotSurroundings({ plot }) {
  const here = CENTRES[plot.id]
  const onPlan = masterPlan.markers.map((m) => ({ ...m, m: metres(here, m) })).sort((a, b) => a.m - b.m)
  // the places on the plan (not the entrance or the bridge), nearest first, with their walk
  const points = onPlan.filter((p) => !SKIP_POINTS.has(p.id)).map((p) => ({ ...p, min: walkMin(p.m) }))
  const farthest = Math.max(...points.map((p) => p.min))
  // six questions about reserving - every answer is the site's own wording (the FAQ and the payment notes)
  const answer = (start) => faqs.items.find((f) => f.q.startsWith(start))?.a
  const plotFaqs = [
    { q: `How do I reserve Plot ${plot.id}?`, a: answer('How do I book') },
    { q: 'What is the price and what other charges apply?', a: answer('What is the price') },
    { q: 'Is the project RERA/DTCP approved and are titles clear?', a: answer('Is the project') },
    { q: 'Can the instalment dates be changed?', a: pricing.reservation.flexible.replace(/^[^?]*\?\s*/, '') },
    { q: 'When is the corpus fund paid?', a: pricing.reservation.corpus },
    { q: 'Can Bangalore residents / NRIs buy farmland in Tamil Nadu?', a: answer('Can Bangalore') },
  ].filter((f) => f.a)

  return (
    <>
      {/* ── Around the plot: a summary card (everything within N min) beside the places on the plan ── */}
      <section id="around" aria-labelledby="around-title" className="ps-pad section-pad bg-white">
        <div className="container-luxe">
          <div className="mx-auto max-w-3xl text-center">
            <DuoTitle id="around-title" title={`Around Plot ${plot.id}`} align="center" />
            <p className="sec-sub mx-auto mt-2 max-w-[39.6rem] text-[0.95rem] leading-7 text-stone">
              <PhoneText short="Walking times to the places on the plan.">
                Walking times from this plot to the places marked on the master plan.
              </PhoneText>
            </p>
          </div>

          <div className="ap-wrap mx-auto mt-8 max-w-6xl lg:mt-10">
            {/* the insight first: how far the farthest of them is */}
            <div className="ap-sum" data-rv="up">
              <p className="ap-sum-eyebrow">Everything here is within</p>
              <p className="ap-sum-fig">
                <span className="ap-sum-num">{farthest}</span>
                <span className="ap-sum-unit">min walk</span>
              </p>
              <p className="ap-sum-text">Parks, the clubhouse, the pool, the turf and kayaking - all inside the estate.</p>
              <p className="ap-sum-near">
                Nearest: {points[0].label}, {points[0].min} min
              </p>
            </div>

            <ul className="ap-list">
              {points.map((p, k) => (
                <li key={p.id} data-rv="up" style={{ '--rv-i': k % 4 }}>
                  <article className={`ap-item${p.min === points[0].min ? ' is-near' : ''}`}>
                    <span className="ap-icon" aria-hidden="true">
                      <Icon name={POINT_ICONS[p.id] || 'mapPin'} className="size-[1.15rem]" strokeWidth={1.7} />
                    </span>
                    <span className="ap-body">
                      <h3 className="ap-name">{p.label}</h3>
                      <span className="ap-point">Point {p.id} on the plan</span>
                    </span>
                    <p className="ap-time">
                      <span className="ap-num">{p.min}</span>
                      <span className="ap-min">min</span>
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>


      {/* ── How to reserve: the home page's booking journey ── */}
      <Journey id="reserve" className="ps-pad" />

      {/* ── Questions before you reserve: six FAQs ── */}
      <Faq items={plotFaqs} title="Questions before you reserve" sub="Straight answers on the price, documents and payments." className="ps-pad" />
      <VisitBand plot={plot} />
    </>
  )
}

/** Points on the plan left out of "Around Plot N" (the entrance and the bridge are not places to walk to). */
const SKIP_POINTS = new Set(['A', 'I'])

/** An icon for each lettered point on the plan (the site's icon set). */
const POINT_ICONS = { A: 'landmark', B: 'trees', C: 'turf', D: 'trees', E: 'home', F: 'clubhouse', G: 'waves', H: 'trees', I: 'route', J: 'droplets' }

/** Dark band: see the plot in person (slow concentric rings breathe behind the text). */
function VisitBand({ plot }) {
  const { openLead } = useLeadModal()
  return (
    <section aria-labelledby="visit-title" className="ps-pad relative isolate overflow-hidden bg-forest-deep py-20 text-sand md:py-24">
      <span
        className="pp-ring pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[30rem] rounded-full border border-gold-light/20"
        aria-hidden="true"
      />
      <span
        className="pp-ring pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[30rem] rounded-full border border-gold-light/20 [animation-delay:2.4s]"
        aria-hidden="true"
      />
      <div className="container-luxe text-center">
        <SplitWords
          id="visit-title"
          text={`See Plot ${plot.id} in person`}
          className="mx-auto mt-4 max-w-3xl text-[2.6rem] leading-[1.05] sm:text-6xl"
        />
        <Reveal delay={200}>
          <p className="mx-auto mt-4 max-w-md text-sand/75">Walk the boundary, see the views and meet the team. Free pickup on request.</p>
          <div className="mt-9 flex justify-center">
            <Button size="lg" variant="light" onClick={() => openLead('visit')}>
              Book a site visit
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
