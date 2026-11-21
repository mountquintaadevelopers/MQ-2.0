import { site } from '../data/config.js'

/** WhatsApp click-to-chat link with a pre-filled message. */
export const whatsappUrl = (message = site.contact.whatsappMessage) =>
  `https://wa.me/${site.contact.whatsappNumber}?text=${encodeURIComponent(message)}`

/** The catalogue's WhatsApp chatbot (a separate automated number), or null if not configured. */
export const whatsappBotUrl = site.contact.whatsappBot?.number ? `https://wa.me/${site.contact.whatsappBot.number}` : null

export const telUrl = `tel:${site.contact.phoneE164}`
export const mailUrl = `mailto:${site.contact.email}`

/** Exact pin when configured, otherwise the address search string. */
export const hasCoords = site.map.lat != null && site.map.lng != null
const mapTarget = hasCoords ? `${site.map.lat},${site.map.lng}` : encodeURIComponent(site.map.query)

/** Google Maps turn-by-turn directions to the site. */
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapTarget}`

/** Key-less Google Maps embed URL centred on the site. */
export const mapEmbedUrl = (zoom = site.map.zoom) => `https://maps.google.com/maps?q=${mapTarget}&z=${zoom}&output=embed`

/** Programmatically download a file (used after lead forms). */
export function triggerDownload({ href, filename }) {
  const a = document.createElement('a')
  a.href = href
  a.download = filename || ''
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
}
