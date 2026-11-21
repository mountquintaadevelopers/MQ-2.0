import { useEffect, useRef } from 'react'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { hasSubmittedLead } from '../../lib/submitLead.js'
import { site } from '../../data/config.js'

/**
 * Soft exit-intent prompt - desktop only, at most once per browser session.
 * Fires when the cursor leaves through the top of the window, only if:
 *   the visitor has been on the site for `minSecondsOnPage`, hasn't already submitted a lead,
 *   and no other modal is open.
 */
const KEY = 'mq_exit_intent_shown'

const alreadyShown = () => {
  try {
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return true // storage blocked → don't risk showing it repeatedly
  }
}

export function ExitIntent() {
  const { openLead, isOpen } = useLeadModal()
  const isOpenRef = useRef(isOpen)
  isOpenRef.current = isOpen

  useEffect(() => {
    if (!site.exitIntent.enabled || alreadyShown()) return
    const desktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)')
    if (!desktop.matches) return

    const armedAt = Date.now() + site.exitIntent.minSecondsOnPage * 1000

    const onLeave = (e) => {
      if (e.relatedTarget || e.clientY > 8) return
      if (Date.now() < armedAt || isOpenRef.current || hasSubmittedLead() || alreadyShown()) return
      try {
        sessionStorage.setItem(KEY, '1')
      } catch {
        /* ignore */
      }
      openLead('exitIntent')
      document.removeEventListener('mouseout', onLeave)
    }
    document.addEventListener('mouseout', onLeave)
    return () => document.removeEventListener('mouseout', onLeave)
  }, [openLead])

  return null
}
