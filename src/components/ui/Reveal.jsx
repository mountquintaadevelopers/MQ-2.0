import { useInView } from '../../hooks/useInView.js'

/**
 * Scroll-reveal wrapper. CSS lives in index.css (.reveal).
 * variant: 'up' (fade + slide-up, default) | 'fade' | 'pop' (slide-up + scale-in)
 * Reduced-motion users see content immediately (handled in CSS).
 *   <Reveal delay={120}>…</Reveal>      <Reveal variant="pop" as="li">…</Reveal>
 */
const VARIANTS = { up: '', fade: 'reveal-fade', pop: 'reveal-pop' }

export function Reveal({ as: Tag = 'div', delay = 0, variant = 'up', className = '', style, children, ...rest }) {
  const [ref, inView] = useInView()
  return (
    <Tag
      ref={ref}
      className={`reveal ${VARIANTS[variant] || ''} ${inView ? 'is-visible' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
