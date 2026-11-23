import { ChevronRight } from 'lucide-react'
import { pages } from '../../data/config.js'

/**
 * Dark title band for inner pages: visible breadcrumbs (matching the BreadcrumbList schema),
 * the page's single <h1> and an intro line.
 */
export function PageHero({ path, title, eyebrow, intro }) {
  const page = pages[path]
  const crumbs = [{ label: 'Home', to: '/' }]
  if (page?.parent && page.parent.path !== path) crumbs.push({ label: page.parent.label })
  if (page?.crumb) crumbs.push({ label: page.crumb })

  const word = page?.crumb || 'Mount Quintaa'

  return (
    // container-type: the big word below is sized against this band's own width (100cqi)
    <section className="grain relative isolate overflow-hidden bg-forest text-sand [container-type:inline-size]">
      {/* the big faded word, kept whole inside the band - sized by its letter count (index.css → .page-hero-word) */}
      <p className="giant-word page-hero-word absolute -z-10" style={{ '--page-hero-word-letters': word.length }} aria-hidden="true">
        {word}
      </p>
      <div className="container-luxe relative z-10 pb-16 pt-36 lg:pb-24 lg:pt-44">
        <h1 className="max-w-4xl text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-sand/80">{intro}</p>}
      </div>
    </section>
  )
}
