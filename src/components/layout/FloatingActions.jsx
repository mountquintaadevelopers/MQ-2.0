import { CalendarDays, Phone } from 'lucide-react'
import { WhatsAppIcon } from '../ui/BrandIcons.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { telUrl, whatsappUrl } from '../../lib/links.js'

/**
 * Floating WhatsApp button (tablet/desktop, bottom-right). On phones the sticky bottom bar
 * already contains WhatsApp, so the floating button is hidden there to avoid overlap.
 */
export function FloatingWhatsApp() {
  return (
    <a
      href={whatsappUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-6 right-6 z-40 hidden items-center md:flex"
    >
      <span className="pointer-events-none mr-3 translate-x-2 bg-charcoal px-3 py-2 text-sm font-semibold text-sand opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
        Chat on WhatsApp
      </span>
      <span className="relative grid size-14 place-items-center rounded-full bg-[#25D366] text-white transition-transform duration-300 group-hover:scale-105">
        <WhatsAppIcon className="relative size-7" />
      </span>
    </a>
  )
}

/** Sticky bottom action bar on phones: Call · WhatsApp · Book Visit. */
export function MobileBottomBar() {
  const { openLead } = useLeadModal()
  const item = 'flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-xs font-semibold'
  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-sand/20 bg-forest text-sand md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <a href={telUrl} className={item}>
        <Phone className="size-5" aria-hidden="true" />
        Call
      </a>
      <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={`${item} border-x border-sand/10`}>
        <WhatsAppIcon className="size-5" />
        WhatsApp
      </a>
      <button type="button" onClick={() => openLead('visit')} className={`${item} bg-gold text-charcoal`}>
        <CalendarDays className="size-5" aria-hidden="true" />
        Book Visit
      </button>
    </nav>
  )
}
