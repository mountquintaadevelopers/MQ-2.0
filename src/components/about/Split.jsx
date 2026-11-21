import { Fragment } from 'react'
import { useInView } from '../../hooks/useInView.js'

/**
 * Same effect as Motion.jsx's SplitWords (reuses its .split/.sw/.sw-in CSS), but the space between
 * words sits OUTSIDE each inline-block word box so it can't collapse ("Somelandyou…").
 */
export function Split({ as: Tag = 'h2', text, className = '', delay = 0, ...rest }) {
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
