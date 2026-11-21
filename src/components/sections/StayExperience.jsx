import { Reveal } from '../ui/Reveal.jsx'
import { ClipImage, SplitWords } from '../ui/Motion.jsx'
import { stay } from '../../data/config.js'

/*
 * "The stay experience" (catalogue pp. 19-20) - the clubhouse cottages, then the interiors.
 * Two sections (one H2 each). Every image is a catalogue render, tagged "Artist's impression".
 */

function Tag() {
  return (
    <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/40 px-3 py-1 text-[0.6rem] tracking-[0.12em] text-sand/85 uppercase backdrop-blur-sm">
      {stay.label}
    </span>
  )
}

function Render({ im, className = '', sizes, delay = 0, w = 1600, h = 941 }) {
  return (
    <div className="relative">
      <ClipImage delay={delay} className={`rounded-[var(--frame-r)] ${className}`}>
        <img
          src={im.src}
          srcSet={im.srcSet}
          sizes={sizes}
          alt={im.alt}
          width={w}
          height={h}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </ClipImage>
      <Tag />
    </div>
  )
}

export function StayCottages() {
  const [main, second] = stay.cottages
  return (
    <section aria-labelledby="stay-title" className="section-pad bg-white">
      <div className="container-luxe">
        <h2 id="stay-title" className="mt-5 text-[2.4rem] leading-[1.06] text-forest sm:text-6xl">
          <SplitWords as="span" className="block" text={stay.lead} />
          <SplitWords as="span" className="block text-gold-dark" delay={220} text={stay.tail} />
        </h2>
        <div className="mt-12">
          <Render im={main} className="aspect-[4/3] sm:aspect-[16/9]" sizes="(min-width: 1408px) 1328px, 100vw" />
        </div>
        <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-end md:gap-14">
          <Render
            im={second}
            className="aspect-[4/3] md:aspect-[16/10]"
            sizes="(min-width: 768px) 58vw, 100vw"
            delay={120}
            w={1400}
            h={824}
          />
          <Reveal delay={150} className="pb-2">
            <span className="block h-px w-12 bg-gold-dark" aria-hidden="true" />
            <p className="mt-6 max-w-sm text-lg leading-relaxed text-stone">{stay.text}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export function StayInteriors() {
  return (
    <section aria-labelledby="stay-interiors-title" className="section-pad bg-forest-deep text-sand">
      <div className="container-luxe">
        <h2 id="stay-interiors-title" className="mt-5 text-[2.4rem] leading-[1.06] sm:text-6xl">
          <SplitWords as="span" className="block" text={stay.interiorsLead} />
          <SplitWords as="span" className="block text-gold-light" delay={220} text={stay.interiorsTail} />
        </h2>
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          {stay.interiors.map((im, i) => (
            <Render key={im.src} im={im} className="aspect-[16/10]" sizes="(min-width: 1024px) 50vw, 100vw" delay={i * 140} />
          ))}
        </div>
        <p className="mt-6 text-[0.62rem] tracking-[0.2em] text-sand/50 uppercase">{stay.note}</p>
      </div>
    </section>
  )
}
