'use client'

import { useEffect, useState } from 'react'
import { CallIcon, ClockIcon, MailIcon, PinIcon } from '../components/ui/AnimatedIcons.jsx'
import { onCardMove } from '../components/ui/ContactCards.jsx'
import { PhoneText } from '../components/ui/PhoneText.jsx'
import { Faq } from '../components/sections/home/Faq.jsx'
import { nearby, site } from '../data/config.js'
import { directionsUrl, mailUrl, telUrl, whatsappUrl } from '../lib/links.js'

// "18:30" → "6:30 PM"
const clock = (hm) => {
  const [h, m] = hm.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
/** Live office hours in India time: { open: true } / { open: false, rest: "opens at 9:30 AM" | "opens tomorrow at 9:30 AM" }. */
function openNow({ opens, closes }) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())
  const get = (t) => Number(parts.find((p) => p.type === t)?.value)
  const now = get('hour') * 60 + get('minute')
  const mins = (hm) => hm.split(':').map(Number).reduce((h, m) => h * 60 + m)
  if (now >= mins(opens) && now < mins(closes)) return { open: true }
  return { open: false, rest: now < mins(opens) ? `opens at ${clock(opens)}` : `opens tomorrow at ${clock(opens)}` }
}

const KRISHNAGIRI = nearby.groups.flatMap((g) => g.items).find((i) => /^Krishnagiri town$/.test(i.name))?.time || '25 min'

/** An email address may break before the @ on a narrow card, never mid-word. */
const breakAt = (s) =>
  s.includes('@') ? (
    <>
      {s.split('@')[0]}
      <wbr />@{s.split('@')[1]}
    </>
  ) : (
    s
  )

/** One line of a card: plain, or a link (tel / WhatsApp / mail / directions). */
function Line({ className, text, href, external, aria }) {
  if (!href) return <p className={className}>{text}</p>
  return (
    <p className={className}>
      <a href={href} aria-label={aria} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {breakAt(text)}
      </a>
    </p>
  )
}

/**
 * CONTACT - one large white panel just below the navbar, centred: a small line ("Talk to the Mount Quintaa
 * team"), the heading, one line, then four equal cards - Call us on, Email us on, Office hours, Visit the land.
 * Each card: its icon beside the title, then a light line and a bold line; the lines with a number, the email or
 * directions are links. The office-hours card shows the live status (India time). Then the FAQ.
 * Cards lift on hover with a light under the cursor, and each icon acts out its meaning in turn - transform /
 * opacity only, still for reduced motion. Styles: landing.css (cx-*; the cards are .ct-card).
 */
export function Contact() {
  const { contact } = site
  const [status, setStatus] = useState(null) // live after mount (the server can't know the time of the visit)

  useEffect(() => {
    const update = () => setStatus(openNow(contact.hours))
    update()
    const t = setInterval(update, 60000)
    return () => clearInterval(t)
  }, [contact.hours])

  const cards = [
    {
      Ico: CallIcon,
      title: 'Call us on',
      light: { text: `Call: ${contact.phoneDisplay}`, href: telUrl, aria: `Call ${contact.phoneDisplay}` },
      bold: { text: `WhatsApp: ${contact.phoneDisplay}`, href: whatsappUrl(), external: true, aria: `WhatsApp ${contact.phoneDisplay}` },
    },
    {
      Ico: MailIcon,
      title: 'Email us on',
      light: { text: 'Email:' },
      bold: { text: contact.email, href: mailUrl, aria: `Email ${contact.email}` },
    },
    {
      Ico: ClockIcon,
      title: 'Office hours',
      light: { text: `Every day: ${clock(contact.hours.opens)} - ${clock(contact.hours.closes)}` },
      bold: { text: !status ? 'Calls and site visits' : status.open ? 'Open now' : `Closed now - ${status.rest}`, open: status?.open },
    },
    {
      Ico: PinIcon,
      title: 'Visit the land',
      light: { text: `Near Veppanapalli, ${KRISHNAGIRI} from Krishnagiri` },
      bold: { text: 'Get directions', href: directionsUrl, external: true, aria: 'Get directions to the estate' },
    },
  ]

  return (
    <div className="ct bg-white">
      <section aria-labelledby="contact-title" className="cx-panel">
        <div className="container-luxe">
          <div className="text-center">
            <p className="cx-eyebrow">Talk to the Mount Quintaa team</p>
            <h1 id="contact-title" className="duo hq-title mx-auto mt-3 max-w-3xl">
              <span className="duo-main block text-forest">
                Have a question about a plot? <span className="cx-line2">We’re one call away.</span>
              </span>
            </h1>
            <p className="hq-sub mx-auto mt-5 max-w-2xl font-sans text-[0.95rem] leading-7 text-stone">
              <PhoneText short="Plots, prices, documents or a visit - no question is too small.">
                Ask about a plot, the price, the documents or a site visit - no question is too small. Our plot advisors
                answer calls and WhatsApp every day.
              </PhoneText>
            </p>
          </div>

          <ul className="cx-cards">
            {cards.map(({ Ico, title, light, bold }, k) => (
              <li key={title} data-rv="up" style={{ '--rv-i': k }}>
                <article className="ct-card cx-card" onPointerMove={onCardMove}>
                  <span className="ct-shine" aria-hidden="true" />
                  <h2 className="cx-title">
                    <Ico className="cx-ico" />
                    {title}
                  </h2>
                  <Line className="cx-light" {...light} />
                  <Line className={`cx-bold${bold.open ? ' cx-open' : ''}`} {...bold} />
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Faq />
    </div>
  )
}
