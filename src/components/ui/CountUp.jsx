import { useEffect, useState } from 'react'

/** Counts up to `value` once on mount (server HTML already shows the final number). */
export function CountUp({ value, decimals = 0, delay = 0, duration = 1300 }) {
  const fmt = new Intl.NumberFormat('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  const [n, setN] = useState(value)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf
    let t0
    setN(0)
    const tick = (t) => {
      t0 ??= t + delay
      const p = Math.min(1, Math.max(0, (t - t0) / duration))
      setN(value * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, delay, duration])
  return fmt.format(n)
}
