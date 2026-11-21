import { YouTubeBackdrop } from '../ui/YouTubeBackdrop.jsx'

const FILM = { id: 'vJnkWFTBwbc', title: 'Mount Quintaa - aerial view of the plots and the hills around them' }

/**
 * View Plots hero - just the film. It sits below the navbar (never under it): the aerial film of the
 * land playing silently on a loop - no YouTube UI (YouTubeBackdrop) - under a light vignette. No title
 * on screen; the page's <h1> is kept for search engines and screen readers.
 */
export function ViewPlotsHero() {
  return (
    <section aria-labelledby="vp-title" className="vq relative isolate flex flex-col overflow-hidden bg-forest-deep text-sand">
      <YouTubeBackdrop
        id={FILM.id}
        title={FILM.title}
        poster="/images/view-plots/aerial-film-1280.webp"
        posterSrcSet="/images/view-plots/aerial-film-960.webp 960w, /images/view-plots/aerial-film-1280.webp 1280w"
        className="-z-20"
      />
      <span className="vq-shade absolute inset-0 -z-10" aria-hidden="true" />
      <h1 id="vp-title" className="sr-only">
        Find your plot at Mount Quintaa
      </h1>
    </section>
  )
}
