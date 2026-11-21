import { Navigation } from 'lucide-react'
import { SectionHeading } from '../../ui/SectionHeading.jsx'
import { Button } from '../../ui/Button.jsx'
import { Reveal } from '../../ui/Reveal.jsx'
import { Icon } from '../../ui/icons.jsx'
import { MapEmbed } from '../../ui/MapEmbed.jsx'
import { fullAddress, location } from '../../../data/config.js'
import { directionsUrl } from '../../../lib/links.js'

/** Location: click-to-load map (left) + drive times (right) + Get Directions. */
export function Location({ bg = 'bg-white' }) {
  return (
    <section aria-labelledby="location-title" className={`section-pad ${bg}`}>
      <div className="container-luxe">
        <SectionHeading id="location-title" eyebrow={location.eyebrow} title={location.title} intro={location.intro} />

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <Reveal>
            <MapEmbed
              label={location.mapFacadeLabel}
              className="h-[340px] border border-forest/10 shadow-[0_30px_60px_-40px_rgba(29,30,28,0.6)] sm:h-[440px] lg:h-full lg:min-h-[500px]"
            />
          </Reveal>

          <Reveal delay={120} className="flex flex-col">
            <ul className="glass divide-y divide-forest/10 rounded-2xl px-5 sm:px-6">
              {location.driveTimes.map((d) => (
                <li key={d.place} className="group flex items-center gap-4 py-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest text-gold-light transition-transform duration-300 group-hover:scale-105">
                    <Icon name={d.icon} className="size-[1.1rem]" />
                  </span>
                  <span className="flex-1 text-[0.95rem] text-charcoal">{d.place}</span>
                  <span className="display text-2xl text-forest">{d.time}</span>
                </li>
              ))}
            </ul>
            <address className="mt-6 text-sm not-italic leading-relaxed text-stone">{fullAddress()}</address>
            <div className="mt-6">
              <Button href={directionsUrl} variant="outlineDark" icon={Navigation}>
                {location.ctaLabel}
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
