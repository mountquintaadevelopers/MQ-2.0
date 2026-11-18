import { Fragment } from 'react'
import { useInView } from '../../hooks/useInView.js'

/**
 * Shared motion toolkit (CSS in src/styles/motion.css). Every effect:
 *  • renders its final state in the prerendered HTML (only `html.js` hides things before reveal),
 *  • is switched off for prefers-reduced-motion,
 *  • never wraps an above-the-fold <h1> (that is the LCP element — keep it static).
 */

/** Heading whose words rise in one after another when scrolled into view.
 *    <SplitWords as="h2" id="x" className="text-5xl" text="Some land you live in." /> */
export function SplitWords({ as: Tag = 'h2', text, className = '', delay = 0, ...rest }) {
  const [ref, inView] = useInView()
  const words = String(text).split(' ')
  return (
    <Tag ref={ref} className={`split ${inView ? 'is-visible' : ''} ${className}`} style={{ '--sd': `${delay}ms` }} {...rest}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="sw">
            <span className="sw-in" style={{ '--i': i }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}

/** Large statement whose words brighten as it scrolls through the viewport (scroll-driven;
 *  browsers without scroll timelines show it fully lit). */
export function ScrollWords({ as: Tag = 'p', text, className = '', ...rest }) {
  const words = String(text).split(' ')
  return (
    <Tag className={`scroll-words ${className}`} style={{ '--n': words.length }} {...rest}>
      {words.map((w, i) => (
        <span key={i} className="scw" style={{ '--i': i }}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}

/** Image that unmasks upward (clip-path) with a slow zoom-out when revealed, plus a gentle
 *  scroll parallax. Pass the <img>/<picture>/<Media> as children; the wrapper sets the shape. */
export function ClipImage({ className = '', delay = 0, parallax = true, children }) {
  const [ref, inView] = useInView({ threshold: 0.2 })
  return (
    <div ref={ref} className={`clip-img ${inView ? 'is-visible' : ''} ${className}`} style={{ '--cd': `${delay}ms` }}>
      <div className={`clip-img-in ${parallax ? 'clip-parallax' : ''}`}>{children}</div>
    </div>
  )
}

/** Giant drifting text band. items: string[]; outline: hollow letters. Decorative (aria-hidden). */
export function Marquee({ items, outline = false, className = '', speed = 40 }) {
  const row = (hidden) => (
    <span className="marquee-row" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span key={i} className={`marquee-item ${outline ? 'is-outline' : ''}`}>
          {t}
          <span className="marquee-dot" aria-hidden="true" />
        </span>
      ))}
    </span>
  )
  return (
    <div className={`marquee-band ${className}`} aria-hidden="true">
      <div className="marquee-track" style={{ '--mq-speed': `${speed}s` }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}

/** A line that fills as its container scrolls through the viewport (scroll-driven; static
 *  full line where unsupported). orientation: 'x' | 'y'. Place inside a position:relative parent. */
export function ScrollLine({ orientation = 'y', className = '' }) {
  return (
    <span className={`scroll-line scroll-line-${orientation} ${className}`} aria-hidden="true">
      <span className="scroll-line-fill" />
    </span>
  )
}
