import { ArrowDown } from 'lucide-react'
import { masterPlan, plotStatuses, plots } from '../../data/config.js'

const TITLE = 'Find your plot'

/**
 * View Plots hero — minimal. The catalogue's aerial render (an artist's impression) with a warm
 * grade, vignette, fine grain and a slow drift. One huge light title that rises in letter by letter;
 * beneath it one hairline that draws in and doubles as the availability bar (status colours, to
 * scale); under the line, one quiet facts line and one action (See the map → #plan).
 */
export function ViewPlotsHero() {
  const statuses = ['available', 'reserved', 'sold']
    .map((st) => ({ st, n: plots.filter((p) => p.status === st).length, ...plotStatuses[st] }))
    .filter((s) => s.n)
  const open = statuses.find((s) => s.st === 'available')?.n || 0
  let k = 0

  return (
    <section
      aria-labelledby="vp-title"
      className="vq relative isolate flex min-h-[max(38rem,90svh)] flex-col overflow-hidden bg-forest-deep text-sand"
    >
      <div className="vq-media absolute inset-0 -z-20" aria-hidden="true">
        <img
          src="/images/catalogue/aerial-lake-1600.webp"
          srcSet="/images/catalogue/aerial-lake-960.webp 960w, /images/catalogue/aerial-lake-1600.webp 1600w"
          sizes="100vw"
          alt=""
          width="1600"
          height="901"
          fetchPriority="low"
          decoding="async"
          className="vq-img h-full w-full object-cover"
        />
      </div>
      <span className="vq-shade absolute inset-0 -z-10" aria-hidden="true" />
      <span className="vq-grain absolute inset-0 -z-10" aria-hidden="true" />
      <span className="vq-tag absolute top-28 right-5 text-[0.58rem] tracking-[0.22em] text-sand/45 uppercase sm:right-8 lg:top-32">
        Artist’s impression
      </span>

      <div className="flex-1" />

      <div className="container-luxe relative pb-10 sm:pb-14">
        <h1 id="vp-title" className="vq-title" aria-label={TITLE}>
          {TITLE.split(' ').map((word, w) => (
            <span key={w} className="vq-word" aria-hidden="true">
              {[...word].map((ch) => (
                <span key={k} className="vq-char" style={{ '--c': k++ }}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h1>

        {/* one hairline — also the availability bar */}
        <div
          className="vq-bar mt-8 flex h-px gap-[3px] sm:mt-10"
          role="img"
          aria-label={`${open} of ${plots.length} plots still open: ${statuses.map((s) => `${s.n} ${s.label.toLowerCase()}`).join(', ')}`}
        >
          {statuses.map((s, i) => (
            <span key={s.st} className="vq-seg h-full" style={{ flexGrow: s.n, background: s.color, '--i': i }} />
          ))}
        </div>

        <div className="vq-foot mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <p className="text-[0.7rem] tracking-[0.22em] text-sand/65 uppercase">
            {plots.length} plots <span className="mx-2 text-sand/30">·</span> {masterPlan.phaseAcres} acres{' '}
            <span className="mx-2 text-sand/30">·</span> <span className="text-sand">{open} still open</span>
          </p>
          <a href="#plan" className="vq-cta group inline-flex items-center gap-4 text-sm tracking-[0.04em] text-sand">
            See the map
            <span className="vq-cta-ring grid size-12 place-items-center rounded-full border border-sand/35 transition-colors duration-500 group-hover:border-sand group-hover:bg-sand group-hover:text-forest-deep">
              <ArrowDown className="size-4 transition-transform duration-500 group-hover:translate-y-0.5" aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
