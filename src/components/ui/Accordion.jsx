import { useId, useState } from 'react'
import { Plus } from 'lucide-react'

/**
 * Accessible accordion - one item open at a time (WAI-ARIA disclosure pattern).
 * Every answer is always in the DOM (collapsed panels are `inert`, not removed), so the
 * prerendered HTML contains the full FAQ text for search engines.
 *   <Accordion items={[{ q, a }]} defaultOpen={0} />
 */
export function Accordion({ items, defaultOpen = 0, tone = 'light' }) {
  const dark = tone === 'dark'
  const [open, setOpen] = useState(defaultOpen)
  const baseId = useId()

  return (
    <div className={dark ? 'divide-y divide-sand/15 border-y border-sand/15' : 'divide-y divide-forest/15 border-y border-forest/15'}>
      {items.map((item, i) => {
        const isOpen = open === i
        const btnId = `${baseId}-btn-${i}`
        const panelId = `${baseId}-panel-${i}`
        return (
          <div key={item.q}>
            <h3 className="font-display">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className={`group flex w-full items-center justify-between gap-6 py-5 text-left text-base font-semibold transition-colors sm:py-6 sm:text-lg ${dark ? 'text-sand hover:text-gold-light' : 'text-forest hover:text-gold-dark'}`}
              >
                <span>{item.q}</span>
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-[var(--ease-luxe)] ${
                    isOpen
                      ? 'rotate-45 border-gold bg-gold text-charcoal'
                      : dark
                        ? 'border-sand/30 group-hover:border-gold-light'
                        : 'border-forest/25 group-hover:border-gold'
                  }`}
                  aria-hidden="true"
                >
                  <Plus className="size-4" strokeWidth={1.75} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-luxe)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <p className={`max-w-3xl pb-6 pr-12 leading-relaxed ${dark ? 'text-sand/70' : 'text-stone'}`}>{item.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
