'use client'

import { useEffect, useRef, useState } from 'react'
import { CallIcon, ChatIcon, MailIcon, PinIcon } from '../components/ui/AnimatedIcons.jsx'
import { Button } from '../components/ui/Button.jsx'
import { ContactCards } from '../components/ui/ContactCards.jsx'
import { PhoneText } from '../components/ui/PhoneText.jsx'
import { Faq } from '../components/sections/home/Faq.jsx'
import { useLeadModal } from '../context/LeadModalContext.jsx'
import { site } from '../data/config.js'
import { directionsUrl, mailUrl, telUrl, whatsappUrl } from '../lib/links.js'

// "18:30" → "6:30 PM"
const clock = (hm) => {
  const [h, m] = hm.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
/** Live office hours in India time: "Open now, until 6:30 PM." / "Opens at 9:30 AM." / "Opens tomorrow at 9:30 AM." */
function openNow({ opens, closes }) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())
  const get = (t) => Number(parts.find((p) => p.type === t)?.value)
  const now = get('hour') * 60 + get('minute')
  const mins = (hm) => hm.split(':').map(Number).reduce((h, m) => h * 60 + m)
  if (now >= mins(opens) && now < mins(closes)) return `Open now, until ${clock(closes)}.`
  return now < mins(opens) ? `Opens at ${clock(opens)}.` : `Opens tomorrow at ${clock(opens)}.`
}

/**
 * CONTACT - the mark, a centred heading and line over a faint grid, four ways to reach the team as
 * small cards (icon, title, one line, one link), the one main action, then the FAQ. White, in the
 * home page's language, with a few quiet flourishes:
 *  • two soft lights drifting behind the grid, and on desktop a faint light that follows the pointer;
 *  • the mark in a floating glass tile; the name in the heading in a soft olive gradient;
 *  • cards lift on hover, a light follows the cursor inside them and the icon fills with olive;
 *  • the Call card shows live office hours (India time).
 * Everything moves with transform / opacity only, pauses off screen, and is still for reduced motion.
 */
export function Contact() {
  const { openLead } = useLeadModal()
  const { contact } = site
  const hours = contact.hours.display.replace(/^Visits daily /, 'Every day, ').replace('AM-', 'AM - ')
  const [callLine, setCallLine] = useState(`${hours}.`) // the static line first (server), live after mount
  const heroRef = useRef(null)
  const spotRef = useRef(null)

  useEffect(() => {
    const update = () => setCallLine(openNow(contact.hours))
    update()
    const t = setInterval(update, 60000)
    return () => clearInterval(t)
  }, [contact.hours])

  // the light that follows the pointer over the grid (desktop, motion allowed) - transform only
  useEffect(() => {
    const hero = heroRef.current
    const spot = spotRef.current
    if (!hero || !spot) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    let raf = 0
    let x = 0
    let y = 0
    const paint = () => {
      raf = 0
      spot.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    const move = (e) => {
      const r = hero.getBoundingClientRect()
      x = e.clientX - r.left
      y = e.clientY - r.top
      hero.setAttribute('data-spot', '')
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const leave = () => hero.removeAttribute('data-spot')
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
    }
  }, [])

  const ways = [
    { Ico: CallIcon, title: 'Call us', text: callLine, action: contact.phoneDisplay, href: telUrl, aria: `Call ${contact.phoneDisplay}` },
    { Ico: ChatIcon, title: 'WhatsApp', text: 'Quick answers on chat.', action: 'Chat on WhatsApp', href: whatsappUrl(), external: true },
    { Ico: MailIcon, title: 'Email us', text: contact.email, action: 'Send an email', href: mailUrl },
    { Ico: PinIcon, title: 'Visit the land', text: `${contact.address.street}.`, action: 'Get directions', href: directionsUrl, external: true },
  ]

  return (
    <div className="ct bg-white">
      {/* the heading, over a faint grid with drifting light */}
      <section ref={heroRef} aria-labelledby="contact-title" className="ct-hero relative isolate overflow-hidden pt-28 pb-8 sm:pt-32 sm:pb-10">
        <span className="ct-glow ct-glow-a" aria-hidden="true" />
        <span className="ct-glow ct-glow-b" aria-hidden="true" />
        <span ref={spotRef} className="ct-spot" aria-hidden="true" />
        <div className="container-luxe text-center">
          <span className="ct-mark" aria-hidden="true">
            <img src={site.logo.mark} alt="" width="56" height="48" />
          </span>
          <h1 id="contact-title" className="duo hq-title mx-auto mt-6 max-w-3xl">
            <span className="duo-main block text-forest">
              Talk to the <span className="ct-brand">Mount Quintaa</span> team
            </span>
          </h1>
          <p className="hq-sub mx-auto mt-4 max-w-xl font-sans text-[0.95rem] leading-7 text-stone">
            <PhoneText short="Plots, prices or a site visit - we're happy to help.">
              Questions about a plot, the price or a site visit - we're happy to help.
            </PhoneText>
          </p>
        </div>
      </section>

      {/* four ways to reach the team */}
      <section aria-label="Ways to contact us" className="pb-4">
        <div className="container-luxe">
          <ContactCards items={ways} level={2} />

          {/* the one main action */}
          <div className="ct-book mt-9 flex flex-col items-center gap-3 text-center">
            <p className="text-[0.95rem] text-stone">Prefer to see the plots first?</p>
            <Button variant="olive" size="sm" arrow={false} onClick={() => openLead('visit')}>
              Book a site visit
            </Button>
          </div>
        </div>
      </section>

      <Faq />
    </div>
  )
}
