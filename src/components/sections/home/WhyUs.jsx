import { Reveal } from '../../ui/Reveal.jsx'
import { useStackCards } from '../../../hooks/useStackCards.js'
import { Media } from '../../ui/Media.jsx'
import { Icon } from '../../ui/icons.jsx'
import { SplitWords } from '../../ui/Motion.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { PhoneText } from '../../ui/PhoneText.jsx'
import { Label } from './Label.jsx'
import { whyUs } from '../../../data/config.js'


/**
 * "Six things worth knowing" - stacking photo cards, centred on the page.
 *  Each reason is a full-bleed photo card that pins in the middle of the screen (CSS sticky).
 *  Scrolling down, the next card rises from below and lands on top of it, and the card it covers
 *  falls back - tips away, shrinks, dims and softens, its top edge still peeking out above
 *  (useStackCards { fallback } - scroll-linked, written straight to the DOM, no React re-render per
 *  frame). Scrolling up reverses it.
 *  On each card: the photo, full-bleed, and a crisp white panel that alternates left / right -
 *  a quiet index (06 / 06), the title, the description and, under a hairline, the topic
 *  (whyUs.items[].tag) with its icon.
 *  Reduced motion: the cards still stack (that's just scrolling) but without the shrink/dim.
 */
export function WhyUs({ duo } = {}) {
  const items = whyUs.items
  const { cardRef, innerRef } = useStackCards(undefined, { fallback: true }) // covered cards tip back

  return (
    <section aria-labelledby="why-title" className="wx-section section-pad relative bg-white">
      <div className="container-luxe">
        <div className="mx-auto max-w-3xl text-center">
          <div>
            {duo ? (
              <DuoTitle id="why-title" title={duo.title ?? duo.main} align="center" />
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
            <Reveal delay={160}>
              <p className="sec-sub mx-auto mt-2 max-w-lg text-[0.95rem] leading-7 text-stone">
                <PhoneText short={whyUs.introShort}>{whyUs.intro}</PhoneText>
              </p>
            </Reveal>
          )}
        </div>

        <ol className="why-stack mx-auto mt-8 mb-[calc(1rem-18vh)] max-w-5xl pb-px lg:mt-10">
          {items.map((item, i) => {
            const flip = i % 2 === 1 // the panel swaps sides on every other card
            return (
              <li key={item.title} ref={cardRef(i)} className="why-card wx-card sticky mb-[18vh]" style={{ '--i': i }}>
                <article ref={innerRef(i)} className={`why-card-inner wx-inner${flip ? ' is-flip' : ''}`}>
                  <Media
                    src={item.image}
                    srcSet={item.srcSet}
                    sizes="(min-width: 1024px) 1024px, 100vw"
                    alt={item.alt || ''}
                    label={item.title}
                    className="wx-media"
                  />
                  <span className="wx-shade" aria-hidden="true" />

                  {/* one hierarchy: title → body → a topic line under a hairline */}
                  <div className="wx-panel">
                    <h3 className="wx-title">{item.title}</h3>
                    <p className="wx-desc">{item.description}</p>
                    {item.tag && (
                      <p className="wx-tag">
                        <Icon name={item.icon} className="size-4" strokeWidth={1.8} />
                        {item.tag}
                      </p>
                    )}
                  </div>
                </article>
              </li>
            )
          })}
          {/* hold at the end: every card keeps the same margin, so the last card stays down on top of the
              stack (covering the one before it) and the whole stack leaves together - the list cancels
              the last margin (negative mb), so no empty band is left once the stack has gone */}
          <li aria-hidden="true" className="h-[17vh]" />
        </ol>
      </div>
    </section>
  )
}
