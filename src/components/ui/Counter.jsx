import { useEffect, useState } from 'react'
import { useInView } from '../../hooks/useInView.js'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'

/**
 * Count-up number, triggered when scrolled into view.
 *   value: number | [from, to] (renders "32-35") | null (renders `placeholder`, no animation)
 *
 * SEO / no-JS safety: the server-rendered HTML and the first client render both contain the
 * FINAL value. Only after mount (JS running, motion allowed, element not yet seen) is the
 * counter "armed" - briefly hidden - and then counted up from 1 when it enters the viewport.
 * It always lands exactly on the configured value; it never shows or rests on 0.
 */
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
const decimals = (n) => (String(n).split('.')[1] || '').length

const NUM = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })

export function Counter({ value, placeholder = '-', duration = 1800, className = '' }) {
  const targets = value == null ? null : Array.isArray(value) ? value : [value]
  const [ref, inView] = useInView({ threshold: 0.4 })
  const reduced = useReducedMotion()
  const [display, setDisplay] = useState(targets)
  const [armed, setArmed] = useState(false)
  const [done, setDone] = useState(false)

  // Arm on mount only if the animation can actually run.
  useEffect(() => {
    if (targets && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setArmed(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!armed || !inView || reduced || done) return
    let frame
    const t0 = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration)
      // keep the target's decimals (e.g. 62.4) while counting
      setDisplay(targets.map((t) => Math.max(1, Number((t * easeOutCubic(p)).toFixed(decimals(t))))))
      if (p < 1) frame = requestAnimationFrame(tick)
      else {
        setDisplay(targets)
        setDone(true)
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [armed, inView, reduced])

  const text = targets ? (display || targets).map((n) => NUM.format(n)).join('-') : placeholder
  const hidden = armed && !inView && !done

  return (
    <span ref={ref} className={`tabular-nums lining-nums ${className}`}>
      <span aria-hidden="true" className={`transition-opacity duration-500 ${hidden ? 'opacity-0' : 'opacity-100'}`}>
        {text}
      </span>
      <span className="sr-only">{targets ? targets.join(' to ') : placeholder}</span>
    </span>
  )
}
