import { useEffect, useState } from 'react'

/**
 * Live boolean for a CSS media query, e.g. useMediaQuery('(min-width: 768px)').
 * Starts `false` on the first render so the prerendered HTML and the first client render
 * match (no hydration mismatch); the real value is applied right after mount.
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia?.(query)
    if (!mq) return
    const onChange = () => setMatches(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}
