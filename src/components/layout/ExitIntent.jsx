import { useEffect, useRef } from 'react'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { hasSubmittedLead } from '../../lib/submitLead.js'
import { site } from '../../data/config.js'

/**
 * The "Take the Brochure" popup, on a timer (desktop and phones), set in config.js → site.exitIntent:
 *   opens `firstDelaySeconds` after the page loads → closed → opens again `againAfterSeconds` later →
 *   … at most `maxPerPageLoad` times. A refresh starts the count over (the count lives in this component,
 *   which stays mounted while the visitor moves between pages, so it's per page load).
 * Never on top of another popup (the timer waits until it's closed), and never again once the visitor has
 * sent any form this visit (hasSubmittedLead - sessionStorage, so that one survives a refresh).
 */
export function ExitIntent() {
  const { openLead, isOpen } = useLeadModal()
  const shownCount = useRef(0)

  useEffect(() => {
    const { enabled, firstDelaySeconds, againAfterSeconds, maxPerPageLoad } = site.exitIntent
    // a popup is open (this one or another form): wait - this runs again when it closes
    if (!enabled || isOpen || shownCount.current >= maxPerPageLoad || hasSubmittedLead()) return
    const delay = shownCount.current === 0 ? firstDelaySeconds : againAfterSeconds
    const timer = setTimeout(() => {
      if (hasSubmittedLead()) return
      shownCount.current += 1
      openLead('exitIntent')
    }, delay * 1000)
    return () => clearTimeout(timer)
  }, [isOpen, openLead])

  return null
}
