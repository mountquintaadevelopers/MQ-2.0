import Link from 'next/link'
import { BotMessageSquare, Info, Map as MapIcon } from 'lucide-react'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { useChat } from '../../context/ChatContext.jsx'

/**
 * Phones: a floating action dock at the foot of the screen - three quiet icon tiles on the left (the
 * master plan map; the chat assistant; About) and the one main action on the right, "Book a site
 * visit", as a large olive button (label only). Frosted glass (the page blurs behind it - a small area,
 * so cheap to redraw); it sits clear of the phone's home indicator. Styles: landing.css (mb-*).
 */
export function MobileBottomBar() {
  const { openLead } = useLeadModal()
  const { openChat } = useChat()
  return (
    <nav aria-label="Quick actions" className="mb-dock md:hidden">
      <Link href="/view-plots#plan" className="mb-tile" aria-label="View the map of the plots">
        <MapIcon className="size-5" strokeWidth={1.8} aria-hidden="true" />
        <span>Map</span>
      </Link>
      <button type="button" onClick={openChat} className="mb-tile" aria-label="Chat with Mount Quintaa" aria-haspopup="dialog">
        <BotMessageSquare className="size-5" strokeWidth={1.8} aria-hidden="true" />
        <span>Chat</span>
      </button>
      <Link href="/about" className="mb-tile" aria-label="About Mount Quintaa">
        <Info className="size-5" strokeWidth={1.8} aria-hidden="true" />
        <span>About</span>
      </Link>
      <button type="button" onClick={() => openLead('visit')} className="mb-book">
        Book a site visit
      </button>
    </nav>
  )
}
