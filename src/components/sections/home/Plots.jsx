import { Reveal } from '../../ui/Reveal.jsx'
import { SplitWords } from '../../ui/Motion.jsx'
import { PlotsExplorer } from '../../plots/PlotsExplorer.jsx'
import { Label } from './Label.jsx'
import { plotsSection } from '../../../data/config.js'

/** Phase 1 — editorial heading + availability overview, then the master plan / plot list explorer. */
export function Plots() {
  return (
    <section id="plots" aria-labelledby="plots-title" className="section-pad relative overflow-x-clip bg-sand-mid">
      <div className="container-luxe">
        <PlotsExplorer
          heading={
            <div className="max-w-3xl">
              <Label index={2}>{plotsSection.eyebrow}</Label>
              <SplitWords
                as="h2"
                id="plots-title"
                text={plotsSection.title}
                className="mt-5 text-[2.4rem] leading-[1.06] text-forest sm:text-5xl lg:text-[3.6rem]"
              />
              <Reveal delay={200}>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone sm:text-lg">{plotsSection.intro}</p>
              </Reveal>
            </div>
          }
        />
      </div>
    </section>
  )
}
