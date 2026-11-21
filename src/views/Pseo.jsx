'use client'

import Link from 'next/link'
import { DuoTitle } from '../components/ui/DuoTitle.jsx'
import { Landing } from './Home.jsx'

/**
 * The farmland pages (data/pseo/build.js → src/app/farmland, src/app/farmland-near): every one is the
 * landing page (views/Home.jsx → Landing) - the same hero, films, amenities, "six things", payment
 * journey, site walk and reviews - with the page's own headline ("Managed farm plots near Kodathi") and
 * line, its own questions in the FAQ, and one section of its own under the hero (`page.block`): the drive
 * from the place and what's around it, a home's facts, the numbers behind a search. That section is what
 * makes each page worth indexing on its own rather than a copy of the home page.
 * Styles: styles/pseo.css (sx-*).
 */
export function PseoPage({ page }) {
  return (
    <Landing heroTitle={page.heroTitle || page.h1} heroSub={page.intro} heroSubShort={page.introShort} faqs={page.faqs}>
      <PlaceBlock block={page.block} />
    </Landing>
  )
}

/** /farmland - the landing page with every farmland page listed under the hero. */
export function FarmlandHub({ hub }) {
  return (
    <Landing heroTitle={hub.heroTitle || hub.h1} heroSub={hub.intro} heroSubShort={hub.introShort}>
      <PlaceBlock block={hub.block} />
    </Landing>
  )
}

/** The page's own section: a centred title, then its facts side by side (two on laptops), then a wide list. */
function PlaceBlock({ block }) {
  if (!block || (!block.parts?.length && !block.wide)) return null
  return (
    <section aria-labelledby="place-title" className="sx-place-sec section-pad bg-white">
      <div className="container-luxe">
        <DuoTitle id="place-title" title={block.title} align="center" />
        {block.parts?.length > 0 && (
          <div className={`sx-place${block.parts.length > 1 ? ' is-two' : ''}`} data-rv="up">
            {block.parts.map((s) => (
              <div key={s.title} className="sx-part">
                <h3 className="sx-part-title">{s.title}</h3>
                <SectionBody s={s} />
                {s.note && <p className="sx-note">{s.note}</p>}
              </div>
            ))}
          </div>
        )}
        {block.wide && (
          <div className="sx-wide">
            {block.wide.title && <h3 className="sx-part-title">{block.wide.title}</h3>}
            <SectionBody s={block.wide} />
          </div>
        )}
      </div>
    </section>
  )
}

function SectionBody({ s }) {
  switch (s.type) {
    case 'rows':
    case 'compare':
      return (
        <dl className={`sx-rows${s.long ? ' is-long' : ''}`}>
          {s.rows.map((r) => (
            <div key={r.label} className={r.main ? 'is-main' : undefined}>
              <dt>
                {r.label}
                {r.hint && <span>{r.hint}</span>}
              </dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      )
    case 'list':
      return (
        <div className="sx-groups">
          {s.groups.map((g, i) => (
            <div key={g.title || i} className="sx-group">
              {g.title && <h4>{g.title}</h4>}
              <ul>
                {g.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )
    case 'text':
      return (
        <div className="sx-text">
          {s.paras.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )
    case 'steps':
      return (
        <ol className="sx-steps">
          {s.steps.map((st, i) => (
            <li key={st.title}>
              <span className="sx-step-n" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                {st.when && <p className="sx-step-when">{st.when}</p>}
                <p className="sx-step-title">{st.title}</p>
                {st.pay && <p className="sx-step-pay">{st.pay}</p>}
                {st.text && <p className="sx-step-text">{st.text}</p>}
              </div>
            </li>
          ))}
        </ol>
      )
    case 'links':
      return <LinkGrid links={s.links} />
    case 'linkgroups':
      return s.groups.map((g) => (
        <div key={g.title} className="sx-rel-group">
          <h4 className="sx-rel-title">{g.title}</h4>
          <LinkGrid links={g.links} />
        </div>
      ))
    default:
      return null
  }
}

function LinkGrid({ links }) {
  return (
    <ul className="sx-links">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className="sx-link">
            <span className="sx-link-label">{l.label}</span>
            {l.hint && <span className="sx-link-hint">{l.hint}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}
