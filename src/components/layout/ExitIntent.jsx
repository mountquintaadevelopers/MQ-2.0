import { useEffect, useRef } from 'react'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { hasSubmittedLead } from '../../lib/submitLead.js'
import { getVisitRequest } from '../../lib/visitRequest.js'
import { site } from '../../data/config.js'

/**
 * The timed "Book a Site Visit" popup (desktop and phones), set in config.js → site.exitIntent:
 *   opens `firstDelaySeconds` after the page loads → closed → opens once more `againAfterSeconds` later →
 *   then no more (`maxPerPageLoad`). A refresh starts the count over (the count lives in this component,
 *   which stays mounted while the visitor moves between pages, so it's per page load).
 * Never on top of another popup (the timer waits until it's closed), never once the visitor has sent any
 * form this visit (hasSubmittedLead), and never after this browser has booked a visit (getVisitRequest -
 * the card would only show its thank-you).
 */
const stopped = () => hasSubmittedLead() || !!getVisitRequest()

export function ExitIntent() {
  const { openLead, isOpen } = useLeadModal()
  const shownCount = useRef(0)

  useEffect(() => {
    const { enabled, firstDelaySeconds, againAfterSeconds, maxPerPageLoad } = site.exitIntent
    // a popup is open (this one or another form): wait - this runs again when it closes
    if (!enabled || isOpen || shownCount.current >= maxPerPageLoad || stopped()) return
    const delay = shownCount.current === 0 ? firstDelaySeconds : againAfterSeconds
    const timer = setTimeout(() => {
      if (stopped()) return
      shownCount.current += 1
      openLead('visit')
    }, delay * 1000)
    return () => clearTimeout(timer)
  }, [isOpen, openLead])

  return null
}
