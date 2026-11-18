import { MessageCircle, Phone } from 'lucide-react'
import { Accordion } from '../../ui/Accordion.jsx'
import { Button } from '../../ui/Button.jsx'
import { Reveal } from '../../ui/Reveal.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { faqs, site } from '../../../data/config.js'
import { telUrl, whatsappUrl } from '../../../lib/links.js'

/**
 * FAQ — "Got questions? — we've got you".
 *  Left (pinned on desktop): the title, a line and the call / WhatsApp buttons. Right: the
 *  accordion, its rows rising in one after another. Answers are in the static HTML; the FAQPage
 *  schema is built from the same data.
 */
export function Faq({ bg = 'bg-sand-mid', dark = false }) {
  return (
    <section aria-labelledby="faq-title" className={`section-pad ${dark ? 'faq-dark bg-forest-deep text-sand' : bg}`}>
      <div className="container-luxe grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <DuoTitle id="faq-title" title="Questions people usually ask" light={dark} />
          <Reveal delay={120}>
            <p className={`mt-6 max-w-sm leading-relaxed ${dark ? 'text-sand/65' : 'text-stone'}`}>
              {dark
                ? 'Clear answers to the most common questions about the plots, the price, documents and visiting.'
                : 'Still have a question? Talk to the people who built the place.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={telUrl} variant={dark ? 'light' : 'forest'} size="sm" iconLeft={Phone}>
                {site.contact.phoneDisplay}
              </Button>
              <Button href={whatsappUrl()} variant={dark ? 'outlineLight' : 'outlineDark'} size="sm" iconLeft={MessageCircle}>
                WhatsApp
              </Button>
            </div>
          </Reveal>
        </div>
        <div className="faq-list rv-faq" data-rv="up">
          <Accordion items={faqs.items} defaultOpen={0} tone={dark ? 'dark' : 'light'} />
        </div>
      </div>
    </section>
  )
}
