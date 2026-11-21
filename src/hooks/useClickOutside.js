import { useEffect, useRef } from 'react'

/**
 * Closes a dropdown on a click outside it or on Escape (the dashboard's bell, user menu, status menu
 * and calendar). The Escape is marked as handled (preventDefault), so the lead panel behind doesn't
 * close on the same key press.
 *
 *   const ref = useRef(null)
 *   useClickOutside(ref, open, () => setOpen(false))
 */
export function useClickOutside(ref, active, onOutside) {
  const callback = useRef(onOutside)
  callback.current = onOutside

  useEffect(() => {
    if (!active) return
    const onPointerDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) callback.current()
    }
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      callback.current()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown, true) // capture: before the lead panel's handler
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [active, ref])
}
