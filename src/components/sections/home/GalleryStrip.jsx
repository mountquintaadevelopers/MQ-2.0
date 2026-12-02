import { useEffect, useRef, useState } from 'react'
import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Button } from '../../ui/Button.jsx'
import { Reveal } from '../../ui/Reveal.jsx'
import { DuoTitle } from '../../ui/DuoTitle.jsx'
import { albumPath, galleryPage } from '../../../data/config.js'

const albums = Object.fromEntries(galleryPage.albums.map((a) => [a.slug, a]))
// a mix from every album, in the gallery's order
const PICKS = galleryPage.photos.slice(0, 12)

/**
 * Gallery - "See the land, through our lens".
 *  Left: title, a line of text, arrows with a progress line, and a link to the full gallery.
 *  Right: a row of tall photo cards that slides sideways (arrows, swipe, trackpad); hovering a card
 *  raises a sand panel with its caption, album and an "Open album" link.
 */
export function GalleryStrip() {
  const trackRef = useRef(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const onScroll = () => setProgress(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth))
    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const step = (d) => {
    const el = trackRef.current
    const card = el?.querySelector('li')
    if (!el || !card) return
    el.scrollBy({ left: d * (card.offsetWidth + 16), behavior: 'smooth' })
  }

  return (
    <section aria-labelledby="gallery-title" className="section-pad overflow-hidden bg-white">
      <div className="container-luxe">
        <div className="mx-auto max-w-2xl text-center">
          <DuoTitle id="gallery-title" title="A look around the land" align="center" />
          <Reveal delay={120}>
            <p className="mx-auto mt-4 max-w-lg text-[0.95rem] leading-7 text-stone">{galleryPage.intro}</p>
          </Reveal>
        </div>
        <ul
          ref={trackRef}
          className="gl-track no-scrollbar mt-10 -mr-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pr-4 sm:-mr-8 sm:pr-8 lg:mt-12"
          aria-label="Photos"
        >
          {PICKS.map((p, i) => {
            const album = albums[p.album]
            return (
              <li
                key={p.src}
                className="gl-portrait group relative w-[15.5rem] shrink-0 snap-start overflow-hidden rounded-[1.25rem] bg-sand-dark sm:w-[17rem]"
                data-rv="right"
                style={{ '--rv-i': Math.min(i, 5) }}
              >
                <img
                  src={p.thumb}
                  alt={p.alt}
                  loading="lazy"
                  decoding="async"
                  className="gl-portrait-img aspect-[3/4] size-full object-cover"
                />
                <span
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <span className="gl-portrait-name pointer-events-none absolute inset-x-0 bottom-0 p-4 text-sand">
                  <span className="block font-display text-lg leading-tight">{p.caption}</span>
                  <span className="mt-0.5 block text-[0.62rem] font-semibold tracking-[0.16em] text-sand/75 uppercase">{album?.title}</span>
                </span>
                {/* hover panel */}
                <Link
                  href={`${albumPath(album)}?photo=${galleryPage.photos.filter((x) => x.album === p.album).indexOf(p) + 1}`}
                  className="gl-portrait-panel absolute inset-x-3 bottom-3 rounded-[1rem] bg-[#ebe6dc] p-4 text-forest"
                >
                  <span className="block font-display text-xl leading-tight">{p.caption}</span>
                  <span className="mt-1 block text-[0.62rem] font-semibold tracking-[0.16em] text-gold-dark uppercase">{album?.title}</span>
                  <span className="mt-3 block text-xs leading-snug text-stone">{p.alt}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[0.66rem] font-semibold tracking-[0.16em] uppercase">
                    Open album <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photos"
              className="grid size-11 place-items-center rounded-full border border-forest/20 text-forest transition-colors hover:bg-forest hover:text-sand"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photos"
              className="grid size-11 place-items-center rounded-full border border-forest/20 text-forest transition-colors hover:bg-forest hover:text-sand"
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            <span className="relative ml-2 block h-px w-28 bg-forest/15" aria-hidden="true">
              <span
                className="absolute inset-y-0 left-0 bg-gold-dark transition-[width] duration-300"
                style={{ width: `${Math.max(12, progress * 100)}%` }}
              />
            </span>
          </div>
          <Button variant="outlineDark" to="/gallery" className="text-[0.7rem] tracking-[0.16em] uppercase">
            Open the gallery
          </Button>
        </div>
      </div>
      <p className="container-luxe mt-6 text-xs text-stone">{galleryPage.note}</p>
    </section>
  )
}
