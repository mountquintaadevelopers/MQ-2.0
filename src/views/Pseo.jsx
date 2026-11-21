import Link from 'next/link'
import { DuoTitle } from '../components/ui/DuoTitle.jsx'
import { Landing } from './Home.jsx'

/**
 * The farmland pages (data/pseo/build.js → src/app/(site)/farmland, …/farmland-near): every one is the
 * landing page (views/Home.jsx → Landing) - the same hero, films, amenities, "six things", payment journey,
 * site walk and reviews - with the page's own headline ("Managed farm plots near Kodathi") and line, and its
 * own questions in the FAQ. Nothing else of its own.
 *
 * Server components: only the headline, the line and the questions go to the browser (Landing), not the
 * rest of the page's data. Styles: styles/pseo.css (sx-*).
 */
export function PseoPage({ page }) {
  return <Landing heroTitle={page.heroTitle || page.h1} heroSub={page.intro} heroSubShort={page.introShort} faqs={page.faqs} />
}

/** /farmland - the landing page with every farmland page listed under the hero (the footer's "View all"). */
export function FarmlandHub({ hub }) {
  return (
    <Landing heroTitle={hub.heroTitle || hub.h1} heroSub={hub.intro} heroSubShort={hub.introShort}>
      <section aria-labelledby="place-title" className="sx-place-sec section-pad bg-white">
        <div className="container-luxe">
          <DuoTitle id="place-title" title="Every place we cover" align="center" />
          <div className="sx-wide">
            {hub.groups.map((g) => (
              <div key={g.title} className="sx-rel-group">
                <h3 className="sx-rel-title">{g.title}</h3>
                <ul className="sx-links">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="sx-link">
                        <span className="sx-link-label">{l.label}</span>
                        {l.hint && <span className="sx-link-hint">{l.hint}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Landing>
  )
}
