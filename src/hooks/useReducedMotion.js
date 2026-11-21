import { useMediaQuery } from './useMediaQuery.js'

/**
 * True when the user has asked the OS to minimise motion. Updates live.
 * (CSS also disables animations for these users; this hook is for JS-driven motion.)
 */
export function useReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}
