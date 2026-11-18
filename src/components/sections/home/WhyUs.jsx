import { Reveal } from '../../ui/Reveal.jsx'
import { useStackCards } from '../../../hooks/useStackCards.js'
import { Media } from '../../ui/Media.jsx'
import { Icon } from '../../ui/icons.jsx'
import { SplitWords } from '../../ui/Motion.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { Label } from './Label.jsx'
import { whyUs } from '../../../data/config.js'

/**
 * "Why Mount Quintaa" — stacking cards, centred on the page.
 *  Each reason is a card that pins in the middle of the screen (CSS sticky). Scrolling down, the
 *  next card rises from below and lands on top of it; a sliver of each earlier card stays visible
 *  above, and covered cards shrink slightly and dim (scroll-linked, written straight to the DOM in
 *  a rAF loop — no React re-render per frame). Scrolling up reverses it.
 *  Reduced motion: the cards still stack (that's just scrolling) but without the shrink/dim.
 */
export function WhyUs({ duo } = {}) {
  const items = whyUs.items
  const { cardRef, innerRef } = useStackCards()

  return (
    <section aria-labelledby="why-title" className="section-pad relative bg-sand">
      <div className="container-luxe">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            {duo ? (
              <DuoTitle id="why-title" title={duo.title ?? duo.main} />
            ) : (
              <>
                <Label index={3}>{whyUs.eyebrow}</Label>
                <SplitWords
                  as="h2"
                  id="why-title"
                  text={whyUs.title}
                  className="mt-5 text-[2.6rem] leading-[1.04] text-forest sm:text-6xl lg:text-[4.2rem]"
                />
              </>
            )}
          </div>
          {whyUs.intro && (
            <Reveal delay={160} className="lg:col-span-5">
              <p className="max-w-md leading-relaxed text-stone lg:ml-auto">{whyUs.intro}</p>
            </Reveal>
          )}
        </div>

        <ol className="why-stack mx-auto mt-14 max-w-5xl pb-px lg:mt-20">
          {items.map((item, i) => {
            const dark = i % 2 === 0
            return (
              <li key={item.title} ref={cardRef(i)} className="why-card sticky mb-[18vh]" style={{ '--i': i }}>
                <div
                  ref={innerRef(i)}
                  className={`why-card-inner grid h-full origin-top grid-rows-[42%_minmax(0,1fr)] overflow-hidden rounded-[1.75rem] md:grid-rows-1 shadow-[0_-24px_60px_-30px_rgba(20,20,19,0.55)] md:grid-cols-[1.05fr_1fr] ${
                    dark ? 'bg-forest-deep text-sand' : 'border border-forest/10 bg-ivory text-charcoal'
                  }`}
                >
                  {item.image && (
                    <div className="relative min-h-0 overflow-hidden">
                      <Media
                        src={item.image}
                        srcSet={item.srcSet}
                        sizes="(min-width: 1024px) 540px, (min-width: 768px) 50vw, 100vw"
                        alt={item.alt || ''}
                        label={item.title}
                        className="h-full w-full"
                      />
                      <span className="absolute top-4 left-4 rounded-full bg-forest-deep/60 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.2em] text-sand backdrop-blur">
                        {String(i + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
                    <div className="flex items-center gap-4">
                      <span
                        className={`display text-[3.4rem] leading-none sm:text-[5rem] ${dark ? 'text-gold-light' : 'text-gold-dark'}`}
                        aria-hidden="true"
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`grid size-11 place-items-center rounded-full border ${dark ? 'border-gold/50 text-gold-light' : 'border-forest/20 text-gold-dark'}`}
                      >
                        <Icon name={item.icon} className="size-5" />
                      </span>
                    </div>
                    <h3 className={`mt-4 text-[1.8rem] leading-tight sm:text-[2.3rem] ${dark ? 'text-sand' : 'text-forest'}`}>
                      {item.title}
                    </h3>
                    <p className={`mt-3 leading-relaxed sm:text-lg ${dark ? 'text-sand/80' : 'text-stone'}`}>{item.description}</p>
                  </div>
                </div>
              </li>
            )
          })}
          {/* hold at the end: every card keeps the same margin, so the last card stays down on top of the
              stack (covering the one before it) and the whole stack leaves together */}
          <li aria-hidden="true" className="h-[17vh]" />
        </ol>
      </div>
    </section>
  )
}
