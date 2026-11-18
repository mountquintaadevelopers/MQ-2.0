import { Counter } from '../../ui/Counter.jsx'
import { Reveal } from '../../ui/Reveal.jsx'
import { stats } from '../../../data/config.js'

/**
 * Key figures — kept simple: a small heading and one row of numbers divided by thin gold lines.
 * Numbers count up when scrolled into view (final values are in the static HTML — see Counter).
 */
export function KeyNumbers() {
  return (
    <section aria-labelledby="numbers-title" className="border-b border-forest/10 bg-sand-mid">
      <div className="container-luxe py-16 md:py-20">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">{stats.eyebrow}</p>
          <h2 id="numbers-title" className="mt-3 text-3xl text-forest sm:text-4xl">
            {stats.heading}
          </h2>
        </Reveal>

        <dl className="glass mt-12 grid grid-cols-2 gap-y-10 rounded-2xl px-2 py-10 lg:grid-cols-4 lg:py-12">
          {stats.items.map((s, i) => (
            <Reveal
              key={s.label}
              delay={i * 90}
              className="flex flex-col items-center px-3 text-center lg:border-l lg:border-gold/35 lg:first:border-l-0"
            >
              <dt className="order-2 mt-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-stone">{s.label}</dt>
              <dd className="display text-gold-sheen order-1 text-[2.6rem] leading-none whitespace-nowrap sm:text-[3.4rem]">
                <Counter value={s.value} placeholder={s.placeholder} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}
