import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { pricing } from '../../../data/config.js'
import { JourneyArt } from './JourneyArt.jsx'

const R = pricing.reservation
const S = R.steps
const pct = (s) => s.pay.match(/\d+%/)?.[0] ?? s.pay // "22% of plot value" → "22%"
const advance = S[0].pay.split(' ')[0] // "₹50,000"

/* The six-stage payment schedule (config: pricing.reservation), told as four moments: the booking,
   then the legal check, the two instalments and the registration. Every figure comes from config. */
const LEAD = {
  art: 'plot',
  title: S[0].title,
  text: `The ${advance} booking amount blocks your chosen plot in your name. From here, it's ${R.totalDays} days to registration.`,
  when: S[0].when,
  pay: [advance],
}
const STAGES = [
  {
    art: 'legal',
    title: 'Legal check',
    text: `Your lawyer checks every document. Once cleared, ${pct(S[2])} of the plot value is paid, less the advance.`,
    when: S[1].when,
    pay: [pct(S[2])],
  },
  {
    art: 'instalments',
    parts: [S[2], S[3], S[4]].map((s) => parseInt(pct(s), 10)), // paid by then: 22% → +30% → +20%
    title: 'Two instalments',
    text: `${pct(S[3])} of the plot value around ${S[3].when.toLowerCase()}, then ${pct(S[4])} around ${S[4].when.toLowerCase()}.`,
    when: `${S[3].when.split('-')[0]}-${S[4].when.split('-').pop()}`,
    pay: [pct(S[3]), pct(S[4])],
  },
  {
    art: 'registration',
    title: S[5].title,
    text: `The ${pct(S[5])} balance is paid and the plot is registered in your name.`,
    when: S[5].when,
    pay: [pct(S[5])],
  },
]

/** The card's facts: when it happens and what is paid, as two labelled columns under a hairline.
 *  pay is a list - two instalments read "30% + 20%" (the plus kept light, so it isn't a sum). */
function Meta({ when, pay }) {
  return (
    <dl className="jx-meta">
      <div>
        <dt>When</dt>
        <dd>{when}</dd>
      </div>
      <div>
        <dt>You pay</dt>
        <dd className="jx-pay">
          {pay.map((p, k) => (
            <span key={p}>
              {k > 0 && <span className="jx-plus">+</span>}
              {p}
            </span>
          ))}
        </dd>
      </div>
    </dl>
  )
}

/**
 * "From booking to registration in 75 days" - an editorial layout: one lead card (the booking: its
 * artwork on the left fading into the words on the right), then three cards for what follows (picture
 * on top fading into the card). Each card ends with two labelled facts: when it
 * happens and what you pay.
 * Static - no autoplay, nothing moving but the one-time scroll reveal. Phones: the lead card stacks,
 * the three stages become compact rows (picture left, words right).
 * Also used on each plot's page (as #reserve): `id` and `className` are passed to the section.
 */
export function Journey({ id, className = '' }) {
  return (
    <section id={id} aria-labelledby="journey-title" className={`section-pad bg-white ${className}`}>
      <div className="container-luxe">
        <div className="mx-auto max-w-3xl text-center">
          <DuoTitle id="journey-title" title={`From booking to registration in ${R.totalDays} days`} align="center" />
          <p className="sec-sub mx-auto mt-2 max-w-lg text-[0.95rem] leading-7 text-stone">
            Pay in stages, with every document checked by your lawyer first.
          </p>
        </div>

        <ol className="jx-list">
          <li data-rv="up" style={{ '--rv-i': 0 }}>
            <article className="jx-card jx-lead">
              <div className="jx-media">
                <JourneyArt scene={LEAD.art} className="jx-art" />
              </div>
              <div className="jx-body">
                <h3 className="jx-title">{LEAD.title}</h3>
                <p className="jx-desc">{LEAD.text}</p>
                <Meta when={LEAD.when} pay={LEAD.pay} />
              </div>
            </article>
          </li>
          {STAGES.map((s, k) => (
            <li key={s.title} data-rv="up" style={{ '--rv-i': k + 1 }}>
              <article className="jx-card jx-item">
                <div className="jx-media">
                  <JourneyArt scene={s.art} parts={s.parts} className="jx-art" />
                </div>
                <div className="jx-body">
                  <h3 className="jx-title">{s.title}</h3>
                  <p className="jx-desc">{s.text}</p>
                  <Meta when={s.when} pay={s.pay} />
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
