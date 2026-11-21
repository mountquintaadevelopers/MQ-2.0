import { Reveal } from './Reveal.jsx'

/**
 * Section heading: small eyebrow, the section's single <h2>, optional intro.
 * Keep the eyebrow different from the H2 - no duplicated copy.
 *
 *   <SectionHeading id="amenities-title" eyebrow="Life on the estate" title="Amenities at Mount Quintaa" intro="…" />
 *
 * tone: 'dark' (on cream) | 'light' (on forest/imagery)    align: 'center' | 'left'
 */
export function SectionHeading({ eyebrow, title, intro, id, tone = 'dark', align = 'center', className = '' }) {
  const light = tone === 'light'
  const center = align === 'center'
  return (
    <Reveal className={`max-w-3xl ${center ? 'mx-auto text-center' : ''} ${className}`}>
      <h2 id={id} className={`text-[2.35rem] leading-[1.08] sm:text-5xl lg:text-[3.5rem] ${light ? 'text-sand' : 'text-forest'}`}>
        {title}
      </h2>
      {intro && <p className={`mt-5 text-base leading-relaxed sm:text-lg ${light ? 'text-sand/80' : 'text-stone'}`}>{intro}</p>}
    </Reveal>
  )
}
