import { Icon } from '../../ui/icons.jsx'
import { trustBar } from '../../../data/config.js'

/**
 * Gold credibility ribbon under the hero - a slow marquee that pauses on hover/focus.
 * The first list is the real, crawlable content (RERA/DTCP numbers as text); the repeats that make
 * the loop seamless are aria-hidden. Reduced motion: the ribbon simply stands still.
 */
export function TrustBar() {
  const Row = ({ hidden }) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {trustBar.map((item) => (
        <li
          key={item.label}
          className="flex items-center gap-3 px-7 text-[0.8rem] font-bold uppercase tracking-[0.14em] whitespace-nowrap sm:px-9"
        >
          <Icon name={item.icon} className="size-[1.05rem] shrink-0" />
          {item.label}
          <span className="ml-7 size-1.5 rotate-45 bg-charcoal/45 sm:ml-9" aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
  return (
    <section
      id="trust"
      aria-labelledby="trust-title"
      className="relative overflow-hidden border border-forest/10 bg-ivory text-forest shadow-[0_14px_40px_-30px_rgba(17,18,16,0.6)]"
    >
      <h2 id="trust-title" className="sr-only">
        Approvals and buyer assurances
      </h2>
      <div className="marquee flex w-max py-4 sm:py-5">
        {/* each half = two copies, so the loop never shows a gap on wide screens */}
        <Row />
        <Row hidden />
        <Row hidden />
        <Row hidden />
      </div>
      {/* edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-gold to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-gold to-transparent" aria-hidden="true" />
    </section>
  )
}
